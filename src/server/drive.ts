/**
 * Espace « Documents » de la Coordination Concours : un répertoire organisé
 * comme un drive, construit à partir de la base de données.
 *
 *   Session 2026/2027 / Nom Prénom - EMBA-XXXX / Pièces justificatives, Convocations, Courriers
 *
 * Chaque dossier se télécharge en ZIP (un candidat ou toute la session). Les
 * brouillons ne sont pas visibles, comme dans la liste des candidatures.
 */
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { currentRole, traceM2 } from "./m2-access.ts";
import { convocationBuffer, convocationFileName } from "./m2-exports.ts";
import { renderLetter, type LetterSnapshot } from "./admission-letter.ts";
import { safeName, uniqueName, zipResponse, zipStream, type ZipEntry } from "./zip.ts";

const STATUTS: Record<string, string> = {
  soumis: "Déposé",
  en_verification: "En vérification",
  incomplet: "Incomplet",
  recevable: "Recevable",
  non_recevable: "Non recevable",
};

async function campaignFor(c: PoolClient, actor: Actor, campagneId: string) {
  await currentRole(c, actor, "coordination");
  const row = (
    await c.query(
      `SELECT cp.id,cp.code,cp.libelle,cp.annee,cp.ouverte FROM campagne cp
       JOIN perimetre_coord p ON p.campagne_id=cp.id AND p.compte_id=$2 WHERE cp.id=$1`,
      [campagneId, actor.id],
    )
  ).rows[0];
  ensure(row, 404, "SESSION_INTROUVABLE", "Session introuvable ou hors de votre périmètre.");
  return row as { id: string; code: string; libelle: string; annee: string | null; ouverte: boolean };
}
async function candidateFor(c: PoolClient, actor: Actor, id: string) {
  await currentRole(c, actor, "coordination");
  const row = (
    await c.query(
      `SELECT d.id,d.statut,d.campagne_id,d.formulaire_version_id,ca.code_candidat AS code,u.name,cp.annee,cp.libelle AS campagne
       FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN campagne cp ON cp.id=d.campagne_id
       WHERE d.id=$1 AND d.statut<>'brouillon'
         AND EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$2 AND p.campagne_id=d.campagne_id)`,
      [id, actor.id],
    )
  ).rows[0];
  ensure(row, 404, "DOSSIER_INTROUVABLE", "Dossier introuvable ou inaccessible.");
  return row as {
    id: string;
    statut: string;
    campagne_id: string;
    formulaire_version_id: string;
    code: string;
    name: string;
    annee: string | null;
    campagne: string;
  };
}

const sessionFolder = (s: { annee: string | null; libelle: string }) =>
  safeName(s.annee ? "Session " + s.annee.replace("/", "-") : s.libelle);
const candidateFolder = (r: { name: string; code: string }) => safeName(`${r.name} - ${r.code}`);

/** Racine : une ligne par session (année universitaire). */
export async function driveRoot(actor: Actor) {
  return transaction(async (c) => {
    await currentRole(c, actor, "coordination");
    const items = (
      await c.query(
        `SELECT cp.id,cp.annee,COALESCE('Session '||cp.annee,cp.libelle) AS libelle,cp.ouverte,
          (SELECT count(*)::int FROM candidature d WHERE d.campagne_id=cp.id AND d.statut<>'brouillon') AS candidats,
          (SELECT count(*)::int FROM piece p JOIN candidature d ON d.id=p.candidature_id
            WHERE d.campagne_id=cp.id AND d.statut<>'brouillon' AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS fichiers,
          (SELECT COALESCE(sum(p.octets),0)::bigint FROM piece p JOIN candidature d ON d.id=p.candidature_id
            WHERE d.campagne_id=cp.id AND d.statut<>'brouillon' AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS octets
         FROM campagne cp JOIN perimetre_coord pc ON pc.campagne_id=cp.id AND pc.compte_id=$1
         ORDER BY cp.annee DESC NULLS LAST,cp.ouverture DESC`,
        [actor.id],
      )
    ).rows.map((r) => ({ ...r, octets: Number(r.octets) }));
    return { items };
  });
}

/** Dossier d’une session : un sous-dossier par candidat. */
export async function driveSession(actor: Actor, campagneId: string, q = "") {
  return transaction(async (c) => {
    const s = await campaignFor(c, actor, campagneId);
    const items = (
      await c.query(
        `SELECT d.id,d.statut,ca.code_candidat AS code,u.name,d.depose_le,
          (SELECT count(*)::int FROM piece p WHERE p.candidature_id=d.id AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS fichiers,
          (SELECT COALESCE(sum(p.octets),0)::bigint FROM piece p WHERE p.candidature_id=d.id AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS octets,
          (SELECT count(*)::int FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id WHERE a.candidature_id=d.id) AS convocations,
          (SELECT ad.decision FROM admission ad WHERE ad.candidature_id=d.id ORDER BY ad.decide_le DESC LIMIT 1) AS decision
         FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
         WHERE d.campagne_id=$1 AND d.statut<>'brouillon'
           AND ($2='' OR u.name ILIKE '%'||$2||'%' OR ca.code_candidat ILIKE '%'||$2||'%')
         ORDER BY u.name`,
        [campagneId, q],
      )
    ).rows.map((r) => ({ ...r, octets: Number(r.octets), statut_libelle: STATUTS[r.statut] ?? r.statut }));
    return {
      session: { id: s.id, annee: s.annee, libelle: s.annee ? "Session " + s.annee : s.libelle, ouverte: s.ouverte },
      items,
    };
  });
}

/** Contenu du dossier d’un candidat : pièces, convocations et courriers. */
export async function driveCandidate(actor: Actor, id: string) {
  return transaction(async (c) => {
    const d = await candidateFor(c, actor, id);
    const pieces = (
      await c.query(
        `SELECT p.id,p.nom_original,p.mime,p.octets,p.depose_le,p.etat_verification,cv.libelle AS categorie,cv.code AS categorie_code
         FROM piece p JOIN categorie_piece_version cv ON cv.id=p.categorie_version_id
         WHERE p.candidature_id=$1 AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL ORDER BY cv.libelle,p.depose_le`,
        [id],
      )
    ).rows;
    const convocations = (
      await c.query(
        `SELECT cv.id,cv.numero,cv.generee_le,e.libelle AS epreuve,e.type FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id
         JOIN epreuve e ON e.id=a.epreuve_id WHERE a.candidature_id=$1 ORDER BY cv.generee_le`,
        [id],
      )
    ).rows;
    const courriers = (
      await c.query(
        "SELECT id,reference,decision,decide_le FROM admission WHERE candidature_id=$1 ORDER BY decide_le",
        [id],
      )
    ).rows;
    await traceM2(c, actor, "documents_consultes", "candidature", id);
    return {
      candidat: {
        id: d.id,
        name: d.name,
        code: d.code,
        statut: d.statut,
        statut_libelle: STATUTS[d.statut] ?? d.statut,
        session: d.annee ? "Session " + d.annee : d.campagne,
        campagne_id: d.campagne_id,
      },
      dossiers: [
        { code: "pieces", titre: "Pièces justificatives", fichiers: pieces },
        { code: "convocations", titre: "Convocations", fichiers: convocations },
        { code: "courriers", titre: "Courriers de décision", fichiers: courriers },
      ],
    };
  });
}

/* ------------------------------- Archives ZIP ------------------------------- */

const valueText = (v: unknown): string =>
  v === null || v === undefined
    ? ""
    : typeof v === "boolean"
      ? v
        ? "Oui"
        : "Non"
      : Array.isArray(v)
        ? v.map(valueText).join(v.some((x) => x && typeof x === "object") ? " | " : ", ")
        : typeof v === "object"
          ? Object.entries(v as Record<string, unknown>)
              .filter(([, x]) => valueText(x))
              .map(([k, x]) => `${k} : ${valueText(x)}`)
              .join(" ; ")
          : String(v);

/** Fichiers d’un candidat, lus un par un (le contenu des pièces n’est chargé qu’au moment de l’écrire). */
async function* candidateEntries(
  d: { id: string; code: string; name: string; statut: string; formulaire_version_id: string },
  prefix: string,
  demo: boolean,
): AsyncGenerator<ZipEntry> {
  const used = new Set<string>();
  // Fiche récapitulative : réponses au formulaire (texte lisible).
  const answers = await query<{ libelle: string; valeur: unknown; rubrique: string }>(
    `SELECT q.libelle,r.valeur,q.rubrique FROM question_version q
     LEFT JOIN reponse r ON r.question_version_id=q.id AND r.candidature_id=$1
     WHERE q.formulaire_version_id=$2 ORDER BY q.ordre,q.id`,
    [d.id, d.formulaire_version_id],
  );
  const lines = [
    `Dossier de candidature · ${d.name}`,
    `Identifiant candidat : ${d.code}`,
    `Statut : ${STATUTS[d.statut] ?? d.statut}`,
    `Exporté le ${new Date().toLocaleString("fr-FR", { timeZone: "Africa/Casablanca" })}`,
  ];
  let rubrique = "";
  for (const a of answers) {
    if (a.rubrique !== rubrique) {
      rubrique = a.rubrique;
      lines.push("", rubrique.toUpperCase());
    }
    lines.push(`${a.libelle} : ${valueText(a.valeur) || "—"}`);
  }
  lines.push("");
  yield {
    name: prefix + uniqueName(used, "Fiche candidat.txt"),
    data: Buffer.from("﻿" + lines.join("\r\n"), "utf8"),
  };
  const pieces = await query<{ id: string; nom_original: string; categorie: string; depose_le: Date }>(
    `SELECT p.id,p.nom_original,cv.libelle AS categorie,p.depose_le FROM piece p
     JOIN categorie_piece_version cv ON cv.id=p.categorie_version_id
     WHERE p.candidature_id=$1 AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL ORDER BY cv.libelle,p.depose_le`,
    [d.id],
  );
  for (const p of pieces) {
    const [file] = await query<{ contenu: Buffer }>("SELECT contenu FROM piece WHERE id=$1", [p.id]);
    yield {
      name:
        prefix +
        "Pièces justificatives/" +
        uniqueName(used, safeName(`${p.categorie.split("(")[0].trim()} - ${p.nom_original}`)),
      data: file.contenu,
      date: new Date(p.depose_le),
    };
  }
  const convocations = await query<{ numero: number; generee_le: Date; contenu_fige: unknown }>(
    `SELECT cv.numero,cv.generee_le,cv.contenu_fige FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id
     WHERE a.candidature_id=$1 ORDER BY cv.generee_le`,
    [d.id],
  );
  for (const cv of convocations)
    yield {
      name: prefix + "Convocations/" + uniqueName(used, convocationFileName(cv)),
      data: await convocationBuffer(cv, demo),
      date: new Date(cv.generee_le),
    };
  const letters = await query<{ decision: "admis" | "non_admis"; contenu_fige: LetterSnapshot; decide_le: Date }>(
    "SELECT decision,contenu_fige,decide_le FROM admission WHERE candidature_id=$1 ORDER BY decide_le",
    [d.id],
  );
  for (const l of letters)
    yield {
      name:
        prefix +
        "Courriers/" +
        uniqueName(used, (l.decision === "admis" ? "lettre-acceptation-" : "reponse-candidature-") + d.code + ".pdf"),
      data: await renderLetter({ ...l.contenu_fige, decision: l.decision }, demo),
      date: new Date(l.decide_le),
    };
}

/** Tous les documents d’un candidat dans une archive ZIP. */
export async function candidateZip(actor: Actor, id: string, demo: boolean) {
  const d = await transaction(async (c) => {
    const d = await candidateFor(c, actor, id);
    await traceM2(c, actor, "documents_telecharges", "candidature", id);
    return d;
  });
  const folder = candidateFolder(d) + "/";
  return zipResponse(zipStream(candidateEntries(d, folder, demo)), `${candidateFolder(d)}.zip`);
}

/** Documents de tous les candidats d’une session (un dossier par candidat). */
export async function sessionZip(actor: Actor, campagneId: string, demo: boolean, statut = "") {
  const s = await transaction(async (c) => {
    const s = await campaignFor(c, actor, campagneId);
    await traceM2(c, actor, "documents_session_telecharges", "campagne", campagneId, null, {
      statut: statut || null,
    });
    return s;
  });
  const root = sessionFolder(s) + "/";
  const people = await query<{
    id: string;
    code: string;
    name: string;
    statut: string;
    formulaire_version_id: string;
  }>(
    `SELECT d.id,ca.code_candidat AS code,u.name,d.statut,d.formulaire_version_id FROM candidature d
     JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
     WHERE d.campagne_id=$1 AND d.statut<>'brouillon' AND ($2='' OR d.statut=$2) ORDER BY u.name`,
    [campagneId, statut],
  );
  async function* all() {
    const folders = new Set<string>();
    for (const p of people)
      yield* candidateEntries(p, root + uniqueName(folders, candidateFolder(p)) + "/", demo);
  }
  return zipResponse(
    zipStream(all()),
    `Documents ${sessionFolder(s)}${statut ? " - " + (STATUTS[statut] ?? statut) : ""}.zip`,
  );
}
