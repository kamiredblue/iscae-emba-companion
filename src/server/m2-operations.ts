import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { assignmentFor, role, traceM2 } from "./m2-access.ts";
import {
  ACCUEIL_MINUTES,
  consignes,
  convocationReference,
  documentsAPresenter,
} from "./convocation-content.ts";

export async function generateConvocation(actor: Actor, assignmentId: string) {
  return transaction(async (c) => {
    const a = await assignmentFor(c, actor, assignmentId, true);
    const template = (
      await c.query(
        "SELECT * FROM modele_message WHERE code='convocation' AND publie_le IS NOT NULL ORDER BY version DESC LIMIT 1 FOR SHARE",
      )
    ).rows[0];
    ensure(
      template,
      422,
      "MODELE_MANQUANT",
      "Aucun modèle de convocation n’est disponible. Contactez l’administrateur.",
    );
    const existing = (
      await c.query(
        "SELECT * FROM convocation WHERE affectation_id=$1 AND modele_id=$2 AND revision_plan=$3",
        [a.id, template.id, a.revision],
      )
    ).rows[0];
    if (existing) return existing;
    const info = (
      await c.query(
        `SELECT a.candidature_id,u.name AS candidat,ca.code_candidat AS candidat_code,ca.compte_id,s.libelle AS session,cp.libelle AS campagne,e.libelle AS epreuve,e.type,cr.debut,cr.fin,cr.lieu,co.libelle AS commission
  FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN session_concours s ON s.id=a.session_id JOIN campagne cp ON cp.id=a.campagne_id JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id JOIN commission co ON co.id=cr.commission_id WHERE a.id=$1`,
        [a.id],
      )
    ).rows[0];
    const numero = Number(
      (
        await c.query(
          "SELECT COALESCE(max(numero),0)+1 AS n FROM convocation WHERE affectation_id=$1",
          [a.id],
        )
      ).rows[0].n,
    );
    const snapshot = {
      ...info,
      objet: template.objet,
      corps: template.corps,
      modele_version: template.version,
      // Figés avec la convocation : un texte modifié plus tard ne change pas un document émis.
      reference: convocationReference(info.candidat_code, info.debut, numero),
      accueil_minutes: ACCUEIL_MINUTES,
      documents: documentsAPresenter,
      consignes: consignes(info.type),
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
    if (before)
      ensure(
        motif.trim(),
        422,
        "MOTIF_REQUIS",
        "Indiquez pourquoi vous corrigez la présence.",
      );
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
