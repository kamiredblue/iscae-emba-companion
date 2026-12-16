/**
 * Décisions après le concours : admission ou réponse négative (extension proposée,
 * à valider par l’ISCAE).
 *
 * La coordination coche elle-même les candidats (elle peut s’aider du seuil
 * d’admission fixé par le responsable pédagogique ou d’un fichier Excel
 * complété) : rien n’est décidé sans sa confirmation, et aucun courrier ne
 * mentionne de note. Chaque décision fige un courrier ;
 * l’e-mail renvoie vers l’espace candidat, où le courrier se télécharge après connexion.
 */
import { z } from "zod";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { sessionFor, traceM2 } from "./m2-access.ts";
import { renderLetter, type LetterSnapshot } from "./admission-letter.ts";
import { decisionEmail } from "./mail-templates.ts";
import { mailConfigured } from "./mailer.ts";
import { deliver, siteUrl } from "./outbox.ts";
import { templateFor } from "./modeles.ts";
import { readDecisions } from "./results-export.ts";
import { fillContent } from "../lib/modeles.ts";

export const admissionSchema = z
  .object({
    candidatureIds: z.array(z.uuid()).min(1).max(500),
    decision: z.enum(["admis", "non_admis"]).default("admis"),
    renvoyer: z.boolean().default(false),
  })
  .strict();

type Row = {
  id: string;
  candidature_id: string;
  reference: string;
  decision: "admis" | "non_admis";
  contenu_fige: LetterSnapshot;
  decide_le: string;
  email: string;
  message_id: string | null;
  etat: string | null;
  tentatives: number | null;
  derniere_tentative: string | null;
  erreur: string | null;
};
const LIST = `SELECT a.id,a.candidature_id,a.reference,a.decision,a.contenu_fige,a.decide_le,u.email,
  m.id AS message_id,m.etat,m.tentatives,m.derniere_tentative,m.erreur
  FROM admission a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id
  JOIN "user" u ON u.id=ca.compte_id LEFT JOIN message_sortant m ON m.admission_id=a.id`;

const view = (r: Row) => ({
  id: r.id,
  candidature_id: r.candidature_id,
  reference: r.reference,
  decision: r.decision,
  candidat: r.contenu_fige.candidat,
  candidat_code: r.contenu_fige.candidat_code,
  email: r.email,
  decide_le: r.decide_le,
  envoi: r.etat ?? "a_traiter",
  tentatives: r.tentatives ?? 0,
  envoye_le: r.etat === "envoye" ? r.derniere_tentative : null,
  erreur: r.erreur,
});

export async function listAdmissions(actor: Actor, sessionId: string) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId);
    const rows = (
      await c.query<Row>(LIST + " WHERE a.session_id=$1 ORDER BY a.decide_le, a.reference", [sessionId])
    ).rows;
    return {
      emailConfigure: mailConfigured(),
      items: rows.map(view),
    };
  });
}

/**
 * Enregistre les décisions cochées (une seule par candidat et par session : une
 * décision prise ne change pas) puis envoie les e-mails.
 */
export async function admit(
  actor: Actor,
  sessionId: string,
  body: z.infer<typeof admissionSchema>,
  demo: boolean,
) {
  const ids = [...new Set(body.candidatureIds)];
  await transaction(async (c) => {
    const session = await sessionFor(c, actor, sessionId);
    const people = (
      await c.query(
        `SELECT DISTINCT ON (d.id) d.id,ca.code_candidat,ca.compte_id,u.name,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='prenom') AS prenom,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='nom') AS nom
         FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
         WHERE a.session_id=$1 AND d.id = ANY($2::uuid[])`,
        [sessionId, ids],
      )
    ).rows;
    ensure(
      people.length === ids.length,
      422,
      "CANDIDAT_HORS_SESSION",
      "Un candidat coché n’est pas inscrit à cette session.",
    );
    const year = new Date().getFullYear();
    const refused = body.decision === "non_admis";
    const annee =
      (await c.query("SELECT annee FROM campagne WHERE id=$1", [session.campagne_id])).rows[0]?.annee ?? null;
    // Lettre d’acceptation : modèle courant de la Coordination Concours, figé avec chaque décision.
    const template = refused ? null : await templateFor(c, "lettre_acceptation");
    for (const p of people) {
      const full = [p.prenom, p.nom].filter(Boolean).join(" ").trim() || p.name;
      const epreuves = (
        await c.query(
          `SELECT e.libelle,e.type,cr.debut FROM affectation a JOIN epreuve e ON e.id=a.epreuve_id
           LEFT JOIN creneau cr ON cr.id=a.creneau_id WHERE a.session_id=$1 AND a.candidature_id=$2
           ORDER BY cr.debut NULLS LAST, e.libelle`,
          [sessionId, p.id],
        )
      ).rows.map((e) => ({
        libelle: e.libelle,
        type: e.type,
        debut: e.debut ? new Date(e.debut).toISOString() : null,
      }));
      const snapshot: LetterSnapshot = {
        reference: `EMBA-${refused ? "REP" : "ADM"}-${year}-${String(p.code_candidat).replace(/^EMBA-/, "")}-${sessionId.slice(0, 6).toUpperCase()}`,
        candidat: full,
        prenom: p.prenom || full.split(" ")[0],
        candidat_code: p.code_candidat,
        session: session.libelle,
        campagne: session.campagne,
        decide_le: new Date().toISOString(),
        decision: body.decision,
        epreuves,
        annee,
        ...(template
          ? {
              modele: fillContent(template.contenu, {
                prenom: p.prenom || full.split(" ")[0],
                nom: full,
                annee: annee || session.libelle,
                session: session.libelle,
                code: p.code_candidat,
              }),
            }
          : {}),
      };
      const created = (
        await c.query(
          `INSERT INTO admission(session_id,candidature_id,reference,contenu_fige,decide_par,decision)
           VALUES($1,$2,$3,$4::jsonb,$5,$6) ON CONFLICT(session_id,candidature_id) DO NOTHING RETURNING id`,
          [sessionId, p.id, snapshot.reference, JSON.stringify(snapshot), actor.id, body.decision],
        )
      ).rows[0];
      if (!created) continue;
      await c.query(
        `INSERT INTO message_sortant(destinataire_id,type,dedup_cle,admission_id)
         VALUES($1,$2,$3,$4) ON CONFLICT(dedup_cle) DO NOTHING`,
        [p.compte_id, refused ? "lettre_refus" : "lettre_acceptation", "admission:" + created.id, created.id],
      );
      await traceM2(c, actor, refused ? "refus_decide" : "admission_decidee", "admission", created.id, null, {
        session_id: sessionId,
        candidature_id: p.id,
        reference: snapshot.reference,
      });
    }
  });
  const rows = await query<Row>(
    LIST + " WHERE a.session_id=$1 AND a.candidature_id = ANY($2::uuid[])",
    [sessionId, ids],
  );
  for (const r of rows)
    if (r.message_id)
      await deliver(
        actor,
        { id: r.message_id, etat: r.etat },
        r.email,
        () => decisionEmail({ ...r.contenu_fige, decision: r.decision }, siteUrl()),
        { action: "decision_envoi", cible: "admission", id: r.id },
        demo,
        body.renvoyer,
      );
  return listAdmissions(actor, sessionId);
}

/**
 * Lit l’Excel des résultats complété (colonne « Décision ») et renvoie les
 * candidats à cocher. Rien n’est enregistré : la coordination confirme ensuite.
 */
export async function importDecisions(actor: Actor, sessionId: string, bytes: Buffer) {
  ensure(bytes.length <= 10 * 1024 * 1024, 413, "FICHIER_TROP_LOURD", "Le fichier dépasse 10 Mo.");
  const parsed = await readDecisions(bytes);
  ensure(!("error" in parsed), 422, "FICHIER_ILLISIBLE", "error" in parsed ? parsed.error! : "");
  const { items, unknown } = parsed as Exclude<typeof parsed, { error: string }>;
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId);
    const known = (
      await c.query(
        `SELECT DISTINCT d.id,ca.code_candidat,ad.decision AS deja
         FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id
         LEFT JOIN admission ad ON ad.session_id=a.session_id AND ad.candidature_id=d.id
         WHERE a.session_id=$1 AND ca.code_candidat=ANY($2::text[])`,
        [sessionId, items.map((i) => i.code)],
      )
    ).rows;
    const byCode = new Map(known.map((k) => [k.code_candidat as string, k]));
    const admis: string[] = [],
      non_admis: string[] = [],
      dejaDecides: string[] = [],
      introuvables: string[] = [];
    for (const i of items) {
      const k = byCode.get(i.code);
      if (!k) {
        introuvables.push(i.code);
        continue;
      }
      if (!i.decision) continue;
      if (k.deja) {
        if (k.deja !== i.decision) dejaDecides.push(i.code);
        continue;
      }
      (i.decision === "admis" ? admis : non_admis).push(k.id);
    }
    await traceM2(c, actor, "decisions_importees", "session_concours", sessionId, null, {
      admis: admis.length,
      non_admis: non_admis.length,
    });
    return { admis, non_admis, dejaDecides, introuvables, illisibles: unknown };
  });
}

/** Lettre PDF : le candidat concerné ou la coordination de la campagne. */
export async function admissionLetter(actor: Actor, id: string, demo: boolean) {
  const row = await transaction(async (c) => {
    const r = (
      await c.query(
        `SELECT a.*,d.candidat_id FROM admission a JOIN candidature d ON d.id=a.candidature_id WHERE a.id=$1`,
        [id],
      )
    ).rows[0];
    ensure(r, 404, "LETTRE_INTROUVABLE", "Courrier introuvable.");
    const owner = !!actor.candidateId && r.candidat_id === actor.candidateId;
    if (!owner) await sessionFor(c, actor, r.session_id);
    await traceM2(c, actor, "lettre_acceptation_consultee", "admission", id);
    return r;
  });
  const pdf = await renderLetter({ ...row.contenu_fige, decision: row.decision }, demo);
  const name = row.decision === "non_admis" ? "reponse-candidature" : "lettre-acceptation";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}-${row.contenu_fige.candidat_code}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Lettres du candidat connecté (bandeau de félicitations). */
export async function myAdmissions(actor: Actor) {
  if (!actor.candidateId) return { items: [] };
  const rows = await query<{ id: string; reference: string; decision: string; contenu_fige: LetterSnapshot; decide_le: string; candidature_id: string }>(
    `SELECT a.id,a.reference,a.decision,a.contenu_fige,a.decide_le,a.candidature_id FROM admission a JOIN candidature d ON d.id=a.candidature_id
     WHERE d.candidat_id=$1 ORDER BY a.decide_le DESC`,
    [actor.candidateId],
  );
  return {
    items: rows.map((r) => ({
      id: r.id,
      reference: r.reference,
      decision: r.decision,
      session: r.contenu_fige.session,
      decide_le: r.decide_le,
      candidature_id: r.candidature_id,
    })),
  };
}
