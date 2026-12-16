import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { assignmentFor, role, traceM2 } from "./m2-access.ts";
import { convocationReference } from "./convocation-content.ts";
import { templateFor } from "./modeles.ts";
import { fillContent } from "../lib/modeles.ts";
import { hour, longDay } from "./mail-templates.ts";

/**
 * Crée la convocation d’une inscription à partir du modèle courant (écrit ou
 * oral). Le jury n’y figure jamais : seuls la date, l’heure (de passage pour
 * l’oral) et le lieu sont indiqués. Le texte et la mise en page sont figés.
 */
export async function generateConvocation(actor: Actor, assignmentId: string) {
  return transaction(async (c) => {
    const a = await assignmentFor(c, actor, assignmentId, true);
    // Une seule convocation par version du planning : pas de doublon si l’on clique deux fois.
    const existing = (
      await c.query(
        "SELECT * FROM convocation WHERE affectation_id=$1 AND revision_plan=$2 ORDER BY numero DESC LIMIT 1",
        [a.id, a.revision],
      )
    ).rows[0];
    if (existing) return existing;
    const info = (
      await c.query(
        `SELECT a.candidature_id,u.name,ca.code_candidat AS candidat_code,s.libelle AS session,cp.libelle AS campagne,cp.annee,
          e.libelle AS epreuve,e.type,COALESCE(a.passage_debut,cr.debut) AS debut,COALESCE(a.passage_fin,cr.fin) AS fin,cr.lieu,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='prenom') AS prenom,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='nom') AS nom
  FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN session_concours s ON s.id=a.session_id JOIN campagne cp ON cp.id=a.campagne_id JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id WHERE a.id=$1`,
        [a.id],
      )
    ).rows[0];
    const template = await templateFor(
      c,
      info.type === "oral" ? "convocation_oral" : "convocation_ecrit",
    );
    const numero = Number(
      (
        await c.query(
          "SELECT COALESCE(max(numero),0)+1 AS n FROM convocation WHERE affectation_id=$1",
          [a.id],
        )
      ).rows[0].n,
    );
    const full = [info.prenom, info.nom].filter(Boolean).join(" ").trim() || info.name;
    const prenom = (info.prenom || String(full).split(" ")[0] || "").trim();
    const modele = fillContent(template.contenu, {
      prenom,
      nom: full,
      annee: info.annee || "",
      session: info.session,
      code: info.candidat_code,
      date: longDay(info.debut).toLowerCase(),
      heure: hour(info.debut),
      lieu: info.lieu,
    });
    const snapshot = {
      candidature_id: info.candidature_id,
      candidat: full,
      prenom,
      candidat_code: info.candidat_code,
      session: info.session,
      campagne: info.campagne,
      annee: info.annee,
      epreuve: info.epreuve,
      type: info.type,
      debut: info.debut,
      fin: info.fin,
      lieu: info.lieu,
      objet: modele.mailObjet,
      corps: modele.introduction,
      modele_version: template.version,
      // Figés avec la convocation : un modèle modifié plus tard ne change pas un document émis.
      modele,
      reference: convocationReference(info.candidat_code, info.debut, numero),
      accueil_minutes: modele.accueilMinutes,
      documents: modele.documents,
      consignes: modele.consignes,
    };
    const row = (
      await c.query(
        "INSERT INTO convocation(affectation_id,modele_id,numero,revision_plan,contenu_fige) VALUES($1,$2,$3,$4,$5::jsonb) RETURNING *",
        [a.id, template.id, numero, a.revision, JSON.stringify(snapshot)],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "convocation_generee",
      "convocation",
      row.id,
      null,
      { affectation_id: a.id, numero },
    );
    return row;
  });
}
export async function readConvocation(actor: Actor, id: string) {
  return transaction(async (c) => {
    const cv = (
      await c.query(
        "SELECT cv.*,a.session_id,ca.compte_id FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id WHERE cv.id=$1",
        [id],
      )
    ).rows[0];
    ensure(cv, 404, "CONVOCATION_INTROUVABLE", "Convocation introuvable.");
    if (!(actor.roles.includes("candidat") && cv.compte_id === actor.id)) {
      ensure(
        actor.roles.includes("coordination"),
        404,
        "CONVOCATION_INTROUVABLE",
        "Convocation introuvable.",
      );
      await assignmentFor(c, actor, cv.affectation_id);
    }
    await traceM2(c, actor, "convocation_consultee", "convocation", id);
    return cv;
  });
}
export async function ownConvocations(actor: Actor) {
  role(actor, "candidat");
  return query(
    "SELECT cv.id,cv.numero,cv.generee_le,cv.contenu_fige FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id WHERE ca.compte_id=$1 ORDER BY cv.generee_le DESC LIMIT 1000",
    [actor.id],
  );
}
export async function queueConvocation(actor: Actor, id: string) {
  return transaction(async (c) => {
    const cv = (await c.query("SELECT * FROM convocation WHERE id=$1", [id]))
      .rows[0];
    ensure(cv, 404, "CONVOCATION_INTROUVABLE", "Convocation introuvable.");
    await assignmentFor(c, actor, cv.affectation_id, true);
    const recipient = (
      await c.query(
        "SELECT ca.compte_id FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id WHERE a.id=$1",
        [cv.affectation_id],
      )
    ).rows[0];
    const row = (
      await c.query(
        "INSERT INTO message_sortant(destinataire_id,type,dedup_cle,convocation_id) VALUES($1,'convocation',$2,$3) ON CONFLICT(dedup_cle) DO NOTHING RETURNING *",
        [recipient.compte_id, "convocation:" + id, id],
      )
    ).rows[0];
    if (row)
      await traceM2(
        c,
        actor,
        "convocation_mise_en_file",
        "convocation",
        id,
        null,
        { message_id: row.id },
      );
    return (
      row ||
      (
        await c.query("SELECT * FROM message_sortant WHERE dedup_cle=$1", [
          "convocation:" + id,
        ])
      ).rows[0]
    );
  });
}
export async function savePresence(
  actor: Actor,
  id: string,
  statut: "present" | "absent",
  motif: string,
) {
  return transaction(async (c) => {
    await assignmentFor(c, actor, id, true);
    const before = (
      await c.query(
        "SELECT * FROM presence WHERE affectation_id=$1 FOR UPDATE",
        [id],
      )
    ).rows[0];
    if (before?.statut === statut) return before;
    // La raison d’une correction est facultative ; elle est gardée si elle est donnée.
    const row = (
      await c.query(
        "INSERT INTO presence(affectation_id,statut,releve_par) VALUES($1,$2,$3) ON CONFLICT(affectation_id) DO UPDATE SET statut=EXCLUDED.statut,releve_par=EXCLUDED.releve_par,releve_le=now() RETURNING *",
        [id, statut, actor.id],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "presence_relevee",
      "affectation",
      id,
      before || null,
      row,
      motif || null,
    );
    return row;
  });
}
export async function addIncident(
  actor: Actor,
  id: string,
  description: string,
) {
  return transaction(async (c) => {
    await assignmentFor(c, actor, id, true);
    const row = (
      await c.query(
        "INSERT INTO incident(affectation_id,auteur_id,description) VALUES($1,$2,$3) RETURNING *",
        [id, actor.id, description],
      )
    ).rows[0];
    await traceM2(c, actor, "incident_signale", "affectation", id, null, {
      incident_id: row.id,
    });
    return row;
  });
}
