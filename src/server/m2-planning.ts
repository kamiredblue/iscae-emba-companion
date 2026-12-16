/**
 * Organisation du concours d’une session annuelle :
 * 1. présélection (voir preselection.ts) ;
 * 2. épreuve écrite, sans jury, corrigée par l’évaluateur de l’épreuve écrite ;
 * 3. jurys de l’oral (équipes d’évaluateurs avec un président) et répartition
 *    équilibrée des candidats ;
 * 4. entretien oral : un horaire par jury, une heure de passage par candidat ;
 *    le président du jury saisit la note.
 */
import type { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import {
  role,
  sessionFor,
  assignmentFor,
  sameRevision,
  traceM2,
} from "./m2-access.ts";
import type * as v from "./m2-validation.ts";
import { ensureExams, WRITTEN_GRID_CODE } from "./sessions.ts";
import { distribute, juryName, profileOf } from "../lib/repartition.ts";
import { passageTimes } from "../lib/passages.ts";

/** Réponses du dossier utiles à l’organisation (profil, regroupement, répartition). */
const PROFILE_CODES = [
  "prenom",
  "nom",
  "sexe",
  "naissance",
  "degree",
  "school",
  "experience",
  "position",
  "company",
  "secteur",
];
const profileSql = `(SELECT json_object_agg(q.code,r.valeur) FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code = ANY('{${PROFILE_CODES.join(",")}}'::text[]))`;

export async function planningOptions(actor: Actor) {
  role(actor, "coordination");
  const accounts = (r: string) =>
    query(
      `SELECT c.id,u.name,u.email FROM compte c JOIN compte_role r ON r.compte_id=c.id JOIN "user" u ON u.id=c.id WHERE c.actif AND r.role='${r}' ORDER BY u.name LIMIT 1000`,
    );
  const [campagnes, evaluateurs, correcteurs, grilles] = await Promise.all([
    query(
      "SELECT c.id,c.code,c.libelle,c.annee FROM campagne c JOIN perimetre_coord p ON p.campagne_id=c.id WHERE p.compte_id=$1 ORDER BY c.annee DESC NULLS LAST,c.libelle",
      [actor.id],
    ),
    accounts("evaluateur"),
    accounts("correcteur_ecrit"),
    query(
      "SELECT id,code,numero,libelle FROM grille_version WHERE etat='publie' AND code<>$1 ORDER BY code",
      [WRITTEN_GRID_CODE],
    ),
  ]);
  return { campagnes, evaluateurs, correcteurs, grilles };
}

export async function listSessions(actor: Actor, q = "") {
  ensure(
    actor.roles.includes("coordination") ||
      actor.roles.includes("admin_fonctionnel"),
    403,
    "ROLE_REQUIS",
    "Cet espace est réservé à la Coordination Concours.",
  );
  return query(
    `SELECT s.*,c.libelle AS campagne,c.annee,c.ouverte,
      (SELECT count(*)::int FROM candidature d WHERE d.campagne_id=c.id AND d.statut<>'brouillon') AS candidats,
      (SELECT count(*)::int FROM candidature d WHERE d.campagne_id=c.id AND d.statut='recevable') AS recevables
     FROM session_concours s JOIN campagne c ON c.id=s.campagne_id
     WHERE ($2 OR EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$1 AND p.campagne_id=s.campagne_id))
       AND (s.libelle ILIKE '%'||$3||'%' OR c.annee ILIKE '%'||$3||'%')
     ORDER BY c.annee DESC NULLS LAST,s.debute_le DESC,s.id LIMIT 200`,
    [actor.id, actor.roles.includes("admin_fonctionnel"), q],
  );
}

export async function updateSession(
  actor: Actor,
  id: string,
  input: z.infer<typeof v.updateSessionSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, id, true);
    sameRevision(s, input.revision);
    if (input.etat === "cloturee")
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM evaluation e JOIN affectation a ON a.id=e.affectation_id WHERE a.session_id=$1 AND e.actif AND e.etat<>'validee' LIMIT 1",
            [id],
          )
        ).rows[0],
        409,
        "EVALUATIONS_EN_ATTENTE",
        "Impossible de terminer le concours : des notes ne sont pas encore validées.",
      );
    const next = (
      await c.query(
        "UPDATE session_concours SET libelle=$2,etat=$3,revision=revision+1 WHERE id=$1 RETURNING *",
        [id, input.libelle, input.etat],
      )
    ).rows[0];
    await traceM2(c, actor, "session_modifiee", "session_concours", id, s, next);
    return next;
  });
}

export async function readSession(actor: Actor, id: string) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, id);
    if (s.etat !== "cloturee") await ensureExams(c, id, actor.id);
    const campagne = (
      await c.query("SELECT annee,ouverte FROM campagne WHERE id=$1", [s.campagne_id])
    ).rows[0];
    const epreuves = (
      await c.query(
        "SELECT e.*,g.code AS grille_code,g.numero AS grille_numero,g.libelle AS grille_libelle,g.etat AS grille_etat FROM epreuve e LEFT JOIN grille_version g ON g.id=e.grille_version_id WHERE session_id=$1 ORDER BY CASE e.type WHEN 'ecrit' THEN 0 ELSE 1 END,e.libelle",
        [id],
      )
    ).rows;
    const commissions = (
      await c.query(
        `SELECT c.*,pu.name AS president,
          COALESCE((SELECT jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) ORDER BY u.name) FROM membre_commission m JOIN "user" u ON u.id=m.evaluateur_id WHERE m.commission_id=c.id),'[]') AS membres,
          (SELECT count(*)::int FROM repartition r WHERE r.commission_id=c.id) AS candidats
         FROM commission c LEFT JOIN "user" pu ON pu.id=c.president_id WHERE session_id=$1 ORDER BY length(libelle),libelle`,
        [id],
      )
    ).rows;
    const creneaux = (
      await c.query(
        `SELECT cr.*,e.libelle AS epreuve,e.type,c.libelle AS commission,cu.name AS correcteur
         FROM creneau cr JOIN epreuve e ON e.id=cr.epreuve_id LEFT JOIN commission c ON c.id=cr.commission_id LEFT JOIN "user" cu ON cu.id=cr.correcteur_id
         WHERE cr.session_id=$1 ORDER BY debut`,
        [id],
      )
    ).rows;
    const affectations = (
      await c.query(
        `SELECT a.*,ca.code_candidat AS candidat_code,u.name AS candidat,e.libelle AS epreuve,e.type,COALESCE(a.passage_debut,cr.debut) AS debut,COALESCE(a.passage_fin,cr.fin) AS fin,cr.lieu,cr.commission_id,co.libelle AS commission,p.statut AS presence,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',ev.id,'evaluateur_id',ev.evaluateur_id,'name',eu.name,'etat',ev.etat) ORDER BY eu.name) FROM evaluation ev JOIN "user" eu ON eu.id=ev.evaluateur_id WHERE ev.affectation_id=a.id AND ev.actif),'[]') AS evaluations,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',cv.id,'numero',cv.numero,'generee_le',cv.generee_le,'envoi',ms.etat,'erreur',ms.erreur) ORDER BY cv.numero DESC) FROM convocation cv LEFT JOIN message_sortant ms ON ms.convocation_id=cv.id WHERE cv.affectation_id=a.id),'[]') AS convocations,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.id,'description',i.description,'date_action',i.date_action,'auteur',iu.name) ORDER BY i.date_action DESC) FROM incident i JOIN "user" iu ON iu.id=i.auteur_id WHERE i.affectation_id=a.id),'[]') AS incidents
   FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id LEFT JOIN commission co ON co.id=cr.commission_id LEFT JOIN presence p ON p.affectation_id=a.id
   WHERE a.session_id=$1 ORDER BY COALESCE(a.passage_debut,cr.debut),u.name LIMIT 3000`,
        [id],
      )
    ).rows;
    const candidats = (
      await c.query(
        `SELECT d.id,ca.code_candidat AS code,u.name,u.email,${profileSql} AS profil,
          r.commission_id,
          (SELECT jsonb_build_object('etat',m.etat,'erreur',m.erreur,'date',m.derniere_tentative) FROM message_sortant m WHERE m.candidature_id=d.id AND m.type='preselection' ORDER BY m.cree_le DESC LIMIT 1) AS preselection
         FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
         LEFT JOIN repartition r ON r.session_id=$2 AND r.candidature_id=d.id
         WHERE d.campagne_id=$1 AND d.statut='recevable' ORDER BY u.name LIMIT 3000`,
        [s.campagne_id, id],
      )
    ).rows;
    return { ...s, ...campagne, epreuves, commissions, creneaux, affectations, candidats };
  });
}

/* ---------------------------------- Comptes ---------------------------------- */

async function activeAccounts(c: PoolClient, ids: string[], roleName: string, message: string) {
  const r = await c.query(
    "SELECT c.id FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.id=ANY($1::uuid[]) AND c.actif AND r.role=$2 FOR SHARE OF c",
    [ids, roleName],
  );
  ensure(r.rows.length === new Set(ids).size, 422, "COMPTE_INVALIDE", message);
}
async function examOf(c: PoolClient, sessionId: string, type: "ecrit" | "oral") {
  const e = (
    await c.query("SELECT * FROM epreuve WHERE session_id=$1 AND type=$2 ORDER BY id LIMIT 1", [
      sessionId,
      type,
    ])
  ).rows[0];
  ensure(e, 422, "EPREUVE_INTROUVABLE", "Épreuve introuvable : rechargez la page.");
  return e;
}
/** Une inscription est figée dès qu’une convocation existe ou qu’une note est validée. */
async function lockedAssignment(c: PoolClient, id: string) {
  return !!(
    await c.query(
      "SELECT 1 FROM convocation WHERE affectation_id=$1 UNION ALL SELECT 1 FROM evaluation WHERE affectation_id=$1 AND etat='validee' LIMIT 1",
      [id],
    )
  ).rows[0];
}
/** Retire une inscription encore libre (pas de convocation, de note, de présence ni d’incident). */
async function dropAssignment(c: PoolClient, id: string) {
  const busy = (
    await c.query(
      `SELECT 1 FROM convocation WHERE affectation_id=$1
       UNION ALL SELECT 1 FROM presence WHERE affectation_id=$1
       UNION ALL SELECT 1 FROM incident WHERE affectation_id=$1
       UNION ALL SELECT 1 FROM evaluation e JOIN note_critere n ON n.evaluation_id=e.id WHERE e.affectation_id=$1 AND n.valeur IS NOT NULL
       LIMIT 1`,
      [id],
    )
  ).rows[0];
  ensure(
    !busy,
    409,
    "AFFECTATION_VERROUILLEE",
    "Ce candidat a déjà une convocation, une présence ou une note pour cette épreuve : son inscription ne peut plus être retirée.",
  );
  await c.query(
    "DELETE FROM note_critere WHERE evaluation_id IN (SELECT id FROM evaluation WHERE affectation_id=$1)",
    [id],
  );
  await c.query("DELETE FROM evaluation WHERE affectation_id=$1", [id]);
  await c.query("DELETE FROM affectation WHERE id=$1", [id]);
}
/** Remplace l’évaluateur actif d’inscriptions encore sans note. */
async function reassign(c: PoolClient, assignmentIds: string[], evaluatorId: string, gridId: string) {
  if (!assignmentIds.length) return;
  ensure(
    !(
      await c.query(
        "SELECT 1 FROM evaluation e JOIN note_critere n ON n.evaluation_id=e.id WHERE e.affectation_id=ANY($1::uuid[]) AND e.actif AND e.evaluateur_id<>$2 AND n.valeur IS NOT NULL LIMIT 1",
        [assignmentIds, evaluatorId],
      )
    ).rows[0],
    409,
    "NOTES_EXISTANTES",
    "L’évaluateur actuel a déjà commencé à saisir des notes : il ne peut plus être remplacé.",
  );
  await c.query(
    "UPDATE evaluation SET actif=false WHERE affectation_id=ANY($1::uuid[]) AND evaluateur_id<>$2 AND actif",
    [assignmentIds, evaluatorId],
  );
  for (const id of assignmentIds)
    await c.query(
      "INSERT INTO evaluation(affectation_id,evaluateur_id,grille_version_id) VALUES($1,$2,$3) ON CONFLICT(affectation_id,evaluateur_id) DO UPDATE SET actif=true",
      [id, evaluatorId, gridId],
    );
}

/* -------------------------------- Épreuve écrite ------------------------------- */

/** Horaire de l’écrit : jour, heures, salle et évaluateur de l’épreuve écrite. */
export async function saveWrittenSlot(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.writtenSlotSchema>,
  id?: string,
) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId, true);
    const exam = await examOf(c, sessionId, "ecrit");
    await activeAccounts(
      c,
      [input.correcteurId],
      "correcteur_ecrit",
      "Choisissez un compte « Évaluateur épreuve écrite » actif.",
    );
    let before = null;
    if (id) {
      before = (
        await c.query("SELECT * FROM creneau WHERE id=$1 AND epreuve_id=$2 FOR UPDATE", [id, exam.id])
      ).rows[0];
      ensure(before, 404, "CRENEAU_INTROUVABLE", "Horaire introuvable.");
      sameRevision(before, input.revision ?? -1);
      const assignments = (
        await c.query("SELECT id FROM affectation WHERE creneau_id=$1", [id])
      ).rows.map((r) => r.id as string);
      const moved =
        new Date(before.debut).getTime() !== new Date(input.debut).getTime() ||
        new Date(before.fin).getTime() !== new Date(input.fin).getTime() ||
        before.lieu !== input.lieu;
      if (moved)
        ensure(
          !(
            await c.query(
              "SELECT 1 FROM convocation WHERE affectation_id=ANY($1::uuid[]) LIMIT 1",
              [assignments],
            )
          ).rows[0],
          409,
          "CRENEAU_UTILISE",
          "Des convocations ont déjà été créées pour cet horaire : la date, l’heure et la salle ne peuvent plus changer. Créez un autre horaire si besoin.",
        );
      if (before.correcteur_id !== input.correcteurId)
        await reassign(c, assignments, input.correcteurId, exam.grille_version_id);
    }
    const row = id
      ? (
          await c.query(
            "UPDATE creneau SET correcteur_id=$2,lieu=$3,debut=$4,fin=$5,revision=revision+1 WHERE id=$1 RETURNING *",
            [id, input.correcteurId, input.lieu, input.debut, input.fin],
          )
        ).rows[0]
      : (
          await c.query(
            "INSERT INTO creneau(session_id,epreuve_id,correcteur_id,lieu,debut,fin) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
            [sessionId, exam.id, input.correcteurId, input.lieu, input.debut, input.fin],
          )
        ).rows[0];
    await traceM2(c, actor, "creneau_ecrit_enregistre", "creneau", row.id, before, input);
    return row;
  });
}

/** Inscrit des candidats présélectionnés sur un horaire de l’écrit. */
export async function enrollWritten(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.enrollSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, sessionId, true);
    const exam = await examOf(c, sessionId, "ecrit");
    const slot = (
      await c.query("SELECT * FROM creneau WHERE id=$1 AND epreuve_id=$2", [input.creneauId, exam.id])
    ).rows[0];
    ensure(slot?.correcteur_id, 422, "CRENEAU_INCOHERENT", "Choisissez un horaire de l’épreuve écrite.");
    const ok = (
      await c.query(
        "SELECT id FROM candidature WHERE id=ANY($1::uuid[]) AND campagne_id=$2 AND statut='recevable' FOR SHARE",
        [input.candidatureIds, s.campagne_id],
      )
    ).rows.map((r) => r.id as string);
    ensure(
      ok.length === new Set(input.candidatureIds).size,
      422,
      "DOSSIER_NON_RECEVABLE",
      "Seuls les candidats présélectionnés (dossier recevable) de cette session peuvent être inscrits.",
    );
    let created = 0;
    for (const candidatureId of ok) {
      const exists = (
        await c.query("SELECT 1 FROM affectation WHERE candidature_id=$1 AND epreuve_id=$2", [candidatureId, exam.id])
      ).rows[0];
      if (exists) continue;
      const a = (
        await c.query(
          "INSERT INTO affectation(candidature_id,campagne_id,session_id,epreuve_id,creneau_id) VALUES($1,$2,$3,$4,$5) RETURNING id",
          [candidatureId, s.campagne_id, sessionId, exam.id, slot.id],
        )
      ).rows[0];
      await c.query(
        "INSERT INTO evaluation(affectation_id,evaluateur_id,grille_version_id) VALUES($1,$2,$3)",
        [a.id, slot.correcteur_id, exam.grille_version_id],
      );
      created++;
    }
    await traceM2(c, actor, "ecrit_inscriptions", "creneau", slot.id, null, {
      candidats: ok.length,
      inscrits: created,
    });
    return { inscrits: created };
  });
}

/* ------------------------------------ Jurys ------------------------------------ */

async function juryOf(c: PoolClient, sessionId: string, id: string, lock = false) {
  const j = (
    await c.query(
      "SELECT * FROM commission WHERE id=$1 AND session_id=$2" + (lock ? " FOR UPDATE" : ""),
      [id, sessionId],
    )
  ).rows[0];
  ensure(j, 404, "COMMISSION_INTROUVABLE", "Jury introuvable.");
  return j;
}
/** Inscriptions à l’oral des candidats d’un jury. */
async function oralAssignments(c: PoolClient, juryId: string) {
  return (
    await c.query(
      "SELECT a.* FROM affectation a JOIN creneau cr ON cr.id=a.creneau_id WHERE cr.commission_id=$1 ORDER BY a.passage_debut NULLS LAST",
      [juryId],
    )
  ).rows;
}

/** Crée ou modifie un jury : son nom, son président et ses autres membres. */
export async function saveCommission(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.commissionSchema> & { revision?: number },
  id?: string,
) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId, true);
    await c.query("SELECT pg_advisory_xact_lock(861307)");
    const members = [...new Set([input.presidentId, ...input.evaluateurIds])];
    await activeAccounts(
      c,
      members,
      "evaluateur",
      "Chaque membre du jury doit avoir un compte « Jury Oral » actif.",
    );
    ensure(
      !(
        await c.query(
          "SELECT 1 FROM commission WHERE session_id=$1 AND libelle=$2 AND ($3::uuid IS NULL OR id<>$3)",
          [sessionId, input.libelle, id || null],
        )
      ).rows[0],
      409,
      "COMMISSION_DOUBLE",
      "Un jury porte déjà ce nom dans cette session.",
    );
    // Une personne ne siège que dans un seul jury par session (règle à valider par l’ISCAE).
    const elsewhere = (
      await c.query(
        `SELECT u.name,co.libelle FROM membre_commission m JOIN commission co ON co.id=m.commission_id JOIN "user" u ON u.id=m.evaluateur_id
         WHERE co.session_id=$1 AND ($2::uuid IS NULL OR co.id<>$2) AND m.evaluateur_id=ANY($3::uuid[]) ORDER BY u.name LIMIT 1`,
        [sessionId, id || null, members],
      )
    ).rows[0];
    ensure(
      !elsewhere,
      422,
      "MEMBRE_AUTRE_JURY",
      elsewhere
        ? `${elsewhere.name} fait déjà partie de « ${elsewhere.libelle} » : une personne ne siège que dans un seul jury. Retirez-la d’abord de ce jury.`
        : "",
    );
    let before = null;
    if (id) {
      before = await juryOf(c, sessionId, id, true);
      sameRevision(before, input.revision!);
      // Un membre ne peut pas siéger dans un autre jury au même moment.
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM creneau a JOIN creneau b ON b.commission_id<>a.commission_id AND a.debut<b.fin AND b.debut<a.fin JOIN membre_commission m ON m.commission_id=b.commission_id WHERE a.commission_id=$1 AND m.evaluateur_id=ANY($2::uuid[]) LIMIT 1",
            [id, members],
          )
        ).rows[0],
        422,
        "CHEVAUCHEMENT_EVALUATEUR",
        "Un membre de ce jury siège déjà dans un autre jury au même moment.",
      );
      if (before.president_id !== input.presidentId) {
        const oral = await oralAssignments(c, id);
        const exam = await examOf(c, sessionId, "oral");
        ensure(
          !oral.length ||
            !(
              await c.query(
                "SELECT 1 FROM evaluation WHERE affectation_id=ANY($1::uuid[]) AND etat='validee' LIMIT 1",
                [oral.map((a) => a.id)],
              )
            ).rows[0],
          409,
          "NOTES_VALIDEES",
          "Le président de ce jury a déjà validé des notes : il ne peut plus être remplacé.",
        );
        await reassign(c, oral.map((a) => a.id), input.presidentId, exam.grille_version_id);
      }
    }
    const row = id
      ? (
          await c.query(
            "UPDATE commission SET libelle=$2,president_id=$3,revision=revision+1 WHERE id=$1 RETURNING *",
            [id, input.libelle, input.presidentId],
          )
        ).rows[0]
      : (
          await c.query(
            "INSERT INTO commission(session_id,libelle,president_id) VALUES($1,$2,$3) RETURNING *",
            [sessionId, input.libelle, input.presidentId],
          )
        ).rows[0];
    await c.query("DELETE FROM membre_commission WHERE commission_id=$1", [row.id]);
    for (const evaluatorId of members)
      await c.query("INSERT INTO membre_commission VALUES($1,$2)", [row.id, evaluatorId]);
    await traceM2(c, actor, "commission_enregistree", "commission", row.id, before, input);
    return row;
  });
}

/** Supprime un jury dont l’oral n’est pas encore planifié ; ses candidats sont à répartir. */
export async function deleteCommission(actor: Actor, sessionId: string, id: string) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId, true);
    const jury = await juryOf(c, sessionId, id, true);
    ensure(
      !(await c.query("SELECT 1 FROM creneau WHERE commission_id=$1 LIMIT 1", [id])).rows[0],
      409,
      "JURY_PLANIFIE",
      "L’oral de ce jury est déjà planifié : il ne peut plus être supprimé.",
    );
    await c.query("DELETE FROM repartition WHERE commission_id=$1", [id]);
    await c.query("DELETE FROM membre_commission WHERE commission_id=$1", [id]);
    await c.query("DELETE FROM commission WHERE id=$1", [id]);
    await traceM2(c, actor, "commission_supprimee", "commission", id, jury, null);
    return { id };
  });
}

/** Président proposé : le compte Jury Oral dont le nom contient « Jury A », « Jury B »… */
function presidentFor(name: string, accounts: { id: string; name: string }[]) {
  const letter = name.replace(/^Jury\s+/i, "");
  const re = new RegExp("\\bjury\\s*" + letter + "\\b", "i");
  return accounts.find((a) => re.test(a.name))?.id ?? null;
}

/**
 * Crée le nombre de jurys demandé (« Jury A », « Jury B »…) et y répartit les
 * candidats présélectionnés de façon équilibrée.
 */
export async function generateRepartition(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.repartitionSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, sessionId, true);
    await c.query("SELECT pg_advisory_xact_lock(861307)");
    ensure(
      !(
        await c.query(
          "SELECT 1 FROM creneau cr JOIN commission co ON co.id=cr.commission_id WHERE co.session_id=$1 LIMIT 1",
          [sessionId],
        )
      ).rows[0],
      409,
      "ORAL_PLANIFIE",
      "L’oral est déjà planifié pour au moins un jury : la répartition automatique n’est plus possible. Déplacez les candidats un par un.",
    );
    const people = (
      await c.query(
        `SELECT d.id,${profileSql} AS profil FROM candidature d WHERE d.campagne_id=$1 AND d.statut='recevable' ORDER BY d.id`,
        [s.campagne_id],
      )
    ).rows;
    ensure(
      people.length > 0,
      422,
      "AUCUN_CANDIDAT",
      "Aucun candidat présélectionné (dossier recevable) dans cette session.",
    );
    ensure(
      input.nombre <= people.length,
      422,
      "TROP_DE_JURYS",
      "Il y a plus de jurys que de candidats présélectionnés (" + people.length + ").",
    );
    const accounts = (
      await c.query(
        `SELECT c.id,u.name FROM compte c JOIN compte_role r ON r.compte_id=c.id JOIN "user" u ON u.id=c.id WHERE c.actif AND r.role='evaluateur' ORDER BY u.name`,
      )
    ).rows;
    const existing = (
      await c.query("SELECT * FROM commission WHERE session_id=$1 ORDER BY length(libelle),libelle", [sessionId])
    ).rows;
    const juries: { id: string; libelle: string }[] = [];
    const kept = existing.filter((j) =>
      Array.from({ length: input.nombre }, (_, i) => juryName(i)).includes(j.libelle),
    );
    // Membres des jurys conservés : ils ne peuvent pas présider un nouveau jury.
    const used = new Set(
      (
        await c.query("SELECT evaluateur_id FROM membre_commission WHERE commission_id=ANY($1::uuid[])", [
          kept.map((j) => j.id),
        ])
      ).rows.map((r) => r.evaluateur_id as string),
    );
    for (let i = 0; i < input.nombre; i++) {
      const name = juryName(i);
      let jury = existing.find((j) => j.libelle === name);
      if (!jury) {
        const candidate = presidentFor(name, accounts);
        const president = candidate && !used.has(candidate) ? candidate : null;
        if (president) used.add(president);
        jury = (
          await c.query(
            "INSERT INTO commission(session_id,libelle,president_id) VALUES($1,$2,$3) RETURNING *",
            [sessionId, name, president],
          )
        ).rows[0];
        if (president)
          await c.query("INSERT INTO membre_commission VALUES($1,$2) ON CONFLICT DO NOTHING", [jury.id, president]);
      }
      juries.push(jury);
    }
    // Les jurys en trop (sans oral planifié) sont supprimés.
    for (const j of existing.filter((j) => !juries.some((k) => k.id === j.id))) {
      await c.query("DELETE FROM repartition WHERE commission_id=$1", [j.id]);
      await c.query("DELETE FROM membre_commission WHERE commission_id=$1", [j.id]);
      await c.query("DELETE FROM commission WHERE id=$1", [j.id]);
    }
    const plan = distribute(
      people.map((p) => profileOf(p.id, p.profil)),
      input.nombre,
    );
    await c.query("DELETE FROM repartition WHERE session_id=$1", [sessionId]);
    for (const [i, ids] of plan.entries())
      for (const candidatureId of ids)
        await c.query(
          "INSERT INTO repartition(session_id,candidature_id,commission_id) VALUES($1,$2,$3)",
          [sessionId, candidatureId, juries[i].id],
        );
    await traceM2(c, actor, "repartition_generee", "session_concours", sessionId, null, {
      jurys: input.nombre,
      candidats: people.length,
    });
    return {
      jurys: input.nombre,
      candidats: people.length,
      repartition: juries.map((j, i) => ({ libelle: j.libelle, candidats: plan[i]?.length ?? 0 })),
    };
  });
}

/** Change le jury d’un candidat (avant sa convocation à l’oral). */
export async function moveCandidate(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.moveSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, sessionId, true);
    await juryOf(c, sessionId, input.commissionId);
    ensure(
      (
        await c.query(
          "SELECT 1 FROM candidature WHERE id=$1 AND campagne_id=$2 AND statut='recevable'",
          [input.candidatureId, s.campagne_id],
        )
      ).rows[0],
      422,
      "DOSSIER_NON_RECEVABLE",
      "Ce candidat n’est pas présélectionné dans cette session.",
    );
    const oral = (
      await c.query(
        "SELECT a.id,cr.commission_id FROM affectation a JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id WHERE a.candidature_id=$1 AND a.session_id=$2 AND e.type='oral'",
        [input.candidatureId, sessionId],
      )
    ).rows[0];
    if (oral && oral.commission_id !== input.commissionId) await dropAssignment(c, oral.id);
    await c.query(
      `INSERT INTO repartition(session_id,candidature_id,commission_id) VALUES($1,$2,$3)
       ON CONFLICT(session_id,candidature_id) DO UPDATE SET commission_id=EXCLUDED.commission_id,modifie_le=now()`,
      [sessionId, input.candidatureId, input.commissionId],
    );
    await traceM2(c, actor, "candidat_deplace", "candidature", input.candidatureId, null, input);
    return { ok: true, replanifier: !!oral && oral.commission_id !== input.commissionId };
  });
}

/* --------------------------------- Entretien oral -------------------------------- */

/**
 * Planifie l’oral d’un jury : un horaire (jour, heure de début, salle) et une
 * heure de passage pour chaque candidat du jury, les uns après les autres.
 * Les candidats déjà convoqués gardent leur heure ; les nouveaux passent après.
 */
export async function planOral(
  actor: Actor,
  sessionId: string,
  juryId: string,
  input: z.infer<typeof v.oralPlanSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, sessionId, true);
    await c.query("SELECT pg_advisory_xact_lock(861307)");
    const exam = await examOf(c, sessionId, "oral");
    ensure(
      exam.grille_version_id,
      422,
      "GRILLE_REQUISE",
      "Aucune grille de l’oral n’est publiée. Le responsable pédagogique doit d’abord la publier (menu « Grille et règles »).",
    );
    const jury = await juryOf(c, sessionId, juryId, true);
    ensure(
      jury.president_id,
      422,
      "PRESIDENT_REQUIS",
      "Choisissez d’abord le président de « " + jury.libelle + " » : c’est lui qui saisit les notes.",
    );
    const people = (
      await c.query(
        `SELECT r.candidature_id FROM repartition r JOIN candidature d ON d.id=r.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
         WHERE r.commission_id=$1 AND d.statut='recevable' ORDER BY u.name`,
        [juryId],
      )
    ).rows.map((r) => r.candidature_id as string);
    ensure(people.length, 422, "JURY_VIDE", "Aucun candidat n’est réparti dans ce jury.");
    const duration = input.duree * 60000;
    const start = new Date(input.debut).getTime();
    let slot = (
      await c.query("SELECT * FROM creneau WHERE commission_id=$1 AND epreuve_id=$2 ORDER BY debut LIMIT 1", [
        juryId,
        exam.id,
      ])
    ).rows[0];
    const current = await oralAssignments(c, juryId);
    const kept: typeof current = [];
    for (const a of current)
      if (await lockedAssignment(c, a.id)) kept.push(a);
      else await dropAssignment(c, a.id);
    const keptIds = new Set(kept.map((a) => a.candidature_id));
    const toPlan = people.filter((p) => !keptIds.has(p));
    // Les nouveaux passent après le dernier candidat déjà convoqué, en sautant la pause.
    const from = kept.length
      ? Math.max(...kept.map((a) => new Date(a.passage_fin ?? slot.fin).getTime()))
      : start;
    const pause =
      input.pauseDebut && input.pauseFin
        ? { debut: Date.parse(input.pauseDebut), fin: Date.parse(input.pauseFin) }
        : null;
    const times = passageTimes(from, toPlan.length, duration, pause);
    const end = times.length ? times[times.length - 1].fin : from;
    const first = kept.length && slot ? new Date(slot.debut).getTime() : start;
    // Un membre du jury ne peut pas siéger ailleurs au même moment.
    ensure(
      !(
        await c.query(
          `SELECT 1 FROM creneau cr JOIN membre_commission m ON m.commission_id=cr.commission_id
           WHERE cr.commission_id<>$1 AND cr.debut<$3 AND $2<cr.fin
             AND m.evaluateur_id IN (SELECT evaluateur_id FROM membre_commission WHERE commission_id=$1) LIMIT 1`,
          [juryId, new Date(first).toISOString(), new Date(end).toISOString()],
        )
      ).rows[0],
      422,
      "CHEVAUCHEMENT_COMMISSION",
      "Un membre de ce jury siège dans un autre jury au même moment. Choisissez une autre heure.",
    );
    if (slot && kept.length) {
      // Horaire déjà utilisé par des convocations : seule sa fin peut s’allonger.
      slot = (
        await c.query("UPDATE creneau SET fin=GREATEST(fin,$2),revision=revision+1 WHERE id=$1 RETURNING *", [
          slot.id,
          new Date(end).toISOString(),
        ])
      ).rows[0];
    } else if (slot) {
      slot = (
        await c.query(
          "UPDATE creneau SET lieu=$2,debut=$3,fin=$4,revision=revision+1 WHERE id=$1 RETURNING *",
          [slot.id, input.lieu, new Date(start).toISOString(), new Date(end).toISOString()],
        )
      ).rows[0];
    } else {
      slot = (
        await c.query(
          "INSERT INTO creneau(session_id,epreuve_id,commission_id,lieu,debut,fin) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
          [sessionId, exam.id, juryId, input.lieu, new Date(start).toISOString(), new Date(end).toISOString()],
        )
      ).rows[0];
    }
    for (const [i, candidatureId] of toPlan.entries()) {
      const { debut: next, fin: until } = times[i];
      // Le candidat ne doit pas passer une autre épreuve au même moment.
      ensure(
        !(
          await c.query(
            `SELECT 1 FROM affectation a JOIN creneau cr ON cr.id=a.creneau_id WHERE a.candidature_id=$1 AND a.epreuve_id<>$2
             AND COALESCE(a.passage_debut,cr.debut)<$4 AND $3<COALESCE(a.passage_fin,cr.fin) LIMIT 1`,
            [candidatureId, exam.id, new Date(next).toISOString(), new Date(until).toISOString()],
          )
        ).rows[0],
        422,
        "CHEVAUCHEMENT_CANDIDAT",
        "Un candidat de ce jury passe une autre épreuve au même moment. Choisissez un autre jour ou une autre heure.",
      );
      const a = (
        await c.query(
          "INSERT INTO affectation(candidature_id,campagne_id,session_id,epreuve_id,creneau_id,passage_debut,passage_fin) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
          [
            candidatureId,
            s.campagne_id,
            sessionId,
            exam.id,
            slot.id,
            new Date(next).toISOString(),
            new Date(until).toISOString(),
          ],
        )
      ).rows[0];
      await c.query(
        "INSERT INTO evaluation(affectation_id,evaluateur_id,grille_version_id) VALUES($1,$2,$3)",
        [a.id, jury.president_id, exam.grille_version_id],
      );
    }
    await traceM2(c, actor, "oral_planifie", "commission", juryId, null, {
      ...input,
      candidats: people.length,
      nouveaux: toPlan.length,
    });
    return { planifies: toPlan.length, conserves: kept.length };
  });
}

/** Retire une inscription encore libre (erreur d’inscription). */
export async function removeAssignment(actor: Actor, id: string) {
  return transaction(async (c) => {
    const a = await assignmentFor(c, actor, id, true);
    await dropAssignment(c, id);
    await traceM2(c, actor, "affectation_retiree", "affectation", id, { candidature_id: a.candidature_id }, null);
    return { id };
  });
}

/** Déplace un candidat sur un autre horaire de l’écrit. */
export async function updateAssignment(
  actor: Actor,
  id: string,
  input: z.infer<typeof v.updateAssignmentSchema>,
) {
  return transaction(async (c) => {
    const a = await assignmentFor(c, actor, id, true);
    sameRevision(a, input.revision);
    ensure(
      !(await lockedAssignment(c, id)),
      409,
      "AFFECTATION_VERROUILLEE",
      "Cette inscription ne peut plus changer : une convocation a déjà été créée ou une note validée.",
    );
    const slot = (
      await c.query(
        "SELECT cr.*,e.grille_version_id FROM creneau cr JOIN epreuve e ON e.id=cr.epreuve_id WHERE cr.id=$1 AND cr.epreuve_id=$2",
        [input.creneauId, a.epreuve_id],
      )
    ).rows[0];
    ensure(slot?.correcteur_id, 422, "CRENEAU_INCOHERENT", "Choisissez un autre horaire de la même épreuve écrite.");
    await reassign(c, [id], slot.correcteur_id, slot.grille_version_id);
    const next = (
      await c.query("UPDATE affectation SET creneau_id=$2,revision=revision+1 WHERE id=$1 RETURNING *", [
        id,
        input.creneauId,
      ])
    ).rows[0];
    await traceM2(c, actor, "affectation_modifiee", "affectation", id, { creneauId: a.creneau_id }, input);
    return next;
  });
}
