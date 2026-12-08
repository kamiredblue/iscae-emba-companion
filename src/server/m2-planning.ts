import type { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import {
  role,
  scope,
  sessionFor,
  examFor,
  assignmentFor,
  sameRevision,
  traceM2,
} from "./m2-access.ts";
import type * as v from "./m2-validation.ts";

export async function planningOptions(actor: Actor) {
  role(actor, "coordination");
  const [campagnes, evaluateurs, grilles] = await Promise.all([
    query(
      "SELECT c.id,c.code,c.libelle FROM campagne c JOIN perimetre_coord p ON p.campagne_id=c.id WHERE p.compte_id=$1 ORDER BY c.libelle",
      [actor.id],
    ),
    query(
      "SELECT c.id,u.name,u.email FROM compte c JOIN compte_role r ON r.compte_id=c.id JOIN \"user\" u ON u.id=c.id WHERE c.actif AND r.role='evaluateur' ORDER BY u.name LIMIT 1000",
    ),
    query(
      "SELECT id,code,numero,libelle FROM grille_version WHERE etat='publie' ORDER BY code",
    ),
  ]);
  return { campagnes, evaluateurs, grilles };
}
export async function listSessions(actor: Actor, q = "") {
  ensure(
    actor.roles.includes("coordination") ||
      actor.roles.includes("admin_fonctionnel"),
    403,
    "ROLE_REQUIS",
    "Cet espace est réservé à la coordination.",
  );
  return query(
    "SELECT s.*,c.libelle AS campagne FROM session_concours s JOIN campagne c ON c.id=s.campagne_id WHERE ($2 OR EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$1 AND p.campagne_id=s.campagne_id)) AND s.libelle ILIKE '%'||$3||'%' ORDER BY s.debute_le DESC,s.id LIMIT 200",
    [actor.id, actor.roles.includes("admin_fonctionnel"), q],
  );
}
export async function createSession(
  actor: Actor,
  input: z.infer<typeof v.sessionSchema>,
) {
  return transaction(async (c) => {
    await scope(c, actor, input.campagneId);
    const s = (
      await c.query(
        "INSERT INTO session_concours(campagne_id,libelle,debute_le,finit_le) VALUES($1,$2,$3,$4) RETURNING *",
        [input.campagneId, input.libelle, input.debuteLe, input.finitLe],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "session_creee",
      "session_concours",
      s.id,
      null,
      input,
    );
    return s;
  });
}
export async function updateSession(
  actor: Actor,
  id: string,
  input: z.infer<typeof v.updateSessionSchema>,
) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, id, true);
    sameRevision(s, input.revision);
    const outside = (
      await c.query(
        "SELECT 1 FROM creneau WHERE session_id=$1 AND ((debut AT TIME ZONE 'Africa/Casablanca')::date<$2::date OR (fin AT TIME ZONE 'Africa/Casablanca')::date>$3::date) LIMIT 1",
        [id, input.debuteLe, input.finitLe],
      )
    ).rows[0];
    ensure(
      !outside,
      422,
      "CRENEAUX_HORS_SESSION",
      "Un horaire existant tombe en dehors de ces dates. Modifiez d’abord cet horaire.",
    );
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
        "Impossible de terminer la session : des notes ne sont pas encore validées par les évaluateurs.",
      );
    const next = (
      await c.query(
        "UPDATE session_concours SET libelle=$2,debute_le=$3,finit_le=$4,etat=$5,revision=revision+1 WHERE id=$1 RETURNING *",
        [id, input.libelle, input.debuteLe, input.finitLe, input.etat],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "session_modifiee",
      "session_concours",
      id,
      s,
      next,
    );
    return next;
  });
}
export async function readSession(actor: Actor, id: string) {
  return transaction(async (c) => {
    const s = await sessionFor(c, actor, id);
    const epreuves = (
      await c.query(
        "SELECT e.*,g.code AS grille_code,g.numero AS grille_numero,g.etat AS grille_etat FROM epreuve e LEFT JOIN grille_version g ON g.id=e.grille_version_id WHERE session_id=$1 ORDER BY e.libelle",
        [id],
      )
    ).rows;
    const commissions = (
      await c.query(
        "SELECT c.*,COALESCE((SELECT jsonb_agg(jsonb_build_object('id',u.id,'name',u.name) ORDER BY u.name) FROM membre_commission m JOIN \"user\" u ON u.id=m.evaluateur_id WHERE m.commission_id=c.id),'[]') AS membres FROM commission c WHERE session_id=$1 ORDER BY libelle",
        [id],
      )
    ).rows;
    const creneaux = (
      await c.query(
        "SELECT cr.*,e.libelle AS epreuve,c.libelle AS commission FROM creneau cr JOIN epreuve e ON e.id=cr.epreuve_id JOIN commission c ON c.id=cr.commission_id WHERE cr.session_id=$1 ORDER BY debut",
        [id],
      )
    ).rows;
    const affectations = (
      await c.query(
        `SELECT a.*,ca.code_candidat AS candidat_code,u.name AS candidat,e.libelle AS epreuve,cr.debut,cr.fin,cr.lieu,cr.commission_id,co.libelle AS commission,p.statut AS presence,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',ev.id,'evaluateur_id',ev.evaluateur_id,'name',eu.name,'etat',ev.etat) ORDER BY eu.name) FROM evaluation ev JOIN "user" eu ON eu.id=ev.evaluateur_id WHERE ev.affectation_id=a.id AND ev.actif),'[]') AS evaluations,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',cv.id,'numero',cv.numero,'generee_le',cv.generee_le,'envoi',ms.etat,'erreur',ms.erreur) ORDER BY cv.numero DESC) FROM convocation cv LEFT JOIN message_sortant ms ON ms.convocation_id=cv.id WHERE cv.affectation_id=a.id),'[]') AS convocations,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.id,'description',i.description,'date_action',i.date_action,'auteur',iu.name) ORDER BY i.date_action DESC) FROM incident i JOIN "user" iu ON iu.id=i.auteur_id WHERE i.affectation_id=a.id),'[]') AS incidents
   FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id JOIN commission co ON co.id=cr.commission_id LEFT JOIN presence p ON p.affectation_id=a.id WHERE a.session_id=$1 ORDER BY u.name,e.libelle LIMIT 2000`,
        [id],
      )
    ).rows;
    const candidats = (
      await c.query(
        // Quelques réponses du dossier pour regrouper les candidats à l’étape 3.
        "SELECT d.id,ca.code_candidat AS code,u.name,(SELECT json_object_agg(q.code,r.valeur) FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code IN ('experience','degree','school','position','company')) AS profil FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN \"user\" u ON u.id=ca.compte_id WHERE d.campagne_id=$1 AND d.statut='recevable' ORDER BY u.name LIMIT 2000",
        [s.campagne_id],
      )
    ).rows;
    return { ...s, epreuves, commissions, creneaux, affectations, candidats };
  });
}
async function publishedGrid(c: PoolClient, id: string | null) {
  if (id)
    ensure(
      (
        await c.query(
          "SELECT 1 FROM grille_version WHERE id=$1 AND etat='publie' FOR SHARE",
          [id],
        )
      ).rows[0],
      422,
      "GRILLE_NON_PUBLIEE",
      "Choisissez une grille de notation publiée.",
    );
}
export async function createExam(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.examSchema>,
) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId, true);
    await publishedGrid(c, input.grilleVersionId);
    const e = (
      await c.query(
        "INSERT INTO epreuve(session_id,libelle,type,grille_version_id) VALUES($1,$2,$3,$4) RETURNING *",
        [sessionId, input.libelle, input.type, input.grilleVersionId],
      )
    ).rows[0];
    await traceM2(c, actor, "epreuve_creee", "epreuve", e.id, null, input);
    return e;
  });
}
export async function updateExam(
  actor: Actor,
  id: string,
  input: z.infer<typeof v.updateExamSchema>,
) {
  return transaction(async (c) => {
    const e = await examFor(c, actor, id, true);
    sameRevision(e, input.revision);
    if (input.grilleVersionId !== e.grille_version_id || input.type !== e.type)
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM affectation WHERE epreuve_id=$1 LIMIT 1",
            [id],
          )
        ).rows[0],
        409,
        "EPREUVE_UTILISEE",
        "Des candidats sont déjà inscrits à cette épreuve : sa grille et son type ne peuvent plus changer. Créez une nouvelle épreuve si besoin.",
      );
    if (input.grilleVersionId !== e.grille_version_id)
      await publishedGrid(c, input.grilleVersionId);
    const next = (
      await c.query(
        "UPDATE epreuve SET libelle=$2,type=$3,grille_version_id=$4,revision=revision+1 WHERE id=$1 RETURNING *",
        [id, input.libelle, input.type, input.grilleVersionId],
      )
    ).rows[0];
    await traceM2(c, actor, "epreuve_modifiee", "epreuve", id, e, next);
    return next;
  });
}
async function evaluators(c: PoolClient, ids: string[]) {
  const r = await c.query(
    "SELECT c.id FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.id=ANY($1::uuid[]) AND c.actif AND r.role='evaluateur' FOR SHARE OF c",
    [ids],
  );
  ensure(
    r.rows.length === ids.length,
    422,
    "EVALUATEUR_INACTIF",
    "Chaque membre du jury doit avoir un compte Évaluateur actif.",
  );
}
export async function saveCommission(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof v.commissionSchema> & { revision?: number },
  id?: string,
) {
  return transaction(async (c) => {
    await sessionFor(c, actor, sessionId, true);
    await c.query("SELECT pg_advisory_xact_lock(861307)");
    await evaluators(c, input.evaluateurIds);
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
    let before = null;
    if (id) {
      before = (
        await c.query(
          "SELECT * FROM commission WHERE id=$1 AND session_id=$2 FOR UPDATE",
          [id, sessionId],
        )
      ).rows[0];
      ensure(before, 404, "COMMISSION_INTROUVABLE", "Commission introuvable.");
      sameRevision(before, input.revision!);
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM evaluation e JOIN affectation a ON a.id=e.affectation_id JOIN creneau cr ON cr.id=a.creneau_id WHERE cr.commission_id=$1 AND e.actif AND NOT(e.evaluateur_id=ANY($2::uuid[])) LIMIT 1",
            [id, input.evaluateurIds],
          )
        ).rows[0],
        409,
        "MEMBRE_AFFECTE",
        "Ce membre doit déjà noter des candidats : il ne peut pas être retiré du jury.",
      );
      // A new member cannot simultaneously belong to another commission on overlapping slots.
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM creneau a JOIN creneau b ON b.commission_id<>a.commission_id AND a.debut<b.fin AND b.debut<a.fin JOIN membre_commission m ON m.commission_id=b.commission_id WHERE a.commission_id=$1 AND m.evaluateur_id=ANY($2::uuid[]) LIMIT 1",
            [id, input.evaluateurIds],
          )
        ).rows[0],
        422,
        "CHEVAUCHEMENT_EVALUATEUR",
        "Un membre de ce jury a déjà un autre horaire au même moment.",
      );
    }
    const row = id
      ? (
          await c.query(
            "UPDATE commission SET libelle=$2,revision=revision+1 WHERE id=$1 RETURNING *",
            [id, input.libelle],
          )
        ).rows[0]
      : (
          await c.query(
            "INSERT INTO commission(session_id,libelle) VALUES($1,$2) RETURNING *",
            [sessionId, input.libelle],
          )
        ).rows[0];
    await c.query("DELETE FROM membre_commission WHERE commission_id=$1", [
      row.id,
    ]);
    for (const evaluatorId of input.evaluateurIds)
      await c.query("INSERT INTO membre_commission VALUES($1,$2)", [
        row.id,
        evaluatorId,
      ]);
    await traceM2(
      c,
      actor,
      "commission_enregistree",
      "commission",
      row.id,
      before,
      input,
    );
    return row;
  });
}
export async function saveSlot(
  actor: Actor,
  examId: string,
  input: z.infer<typeof v.slotSchema> & { revision?: number },
  id?: string,
) {
  return transaction(async (c) => {
    const e = await examFor(c, actor, examId, true);
    ensure(
      (
        await c.query(
          "SELECT 1 FROM commission WHERE id=$1 AND session_id=$2",
          [input.commissionId, e.session_id],
        )
      ).rows[0],
      422,
      "COMMISSION_INCOHERENTE",
      "Ce jury appartient à une autre session.",
    );
    ensure(
      (
        await c.query(
          "SELECT ($1::timestamptz AT TIME ZONE 'Africa/Casablanca')::date>=debute_le AND ($2::timestamptz AT TIME ZONE 'Africa/Casablanca')::date<=finit_le AS ok FROM session_concours WHERE id=$3",
          [input.debut, input.fin, e.session_id],
        )
      ).rows[0]?.ok,
      422,
      "DATES_HORS_SESSION",
      "L’horaire doit être compris entre le premier et le dernier jour de la session (heure de Casablanca).",
    );
    // Serialize planning across campaigns too: a person cannot sit on simultaneous commissions.
    await c.query("SELECT pg_advisory_xact_lock(861307)");
    ensure(
      !(
        await c.query(
          "SELECT 1 FROM creneau cr WHERE ($4::uuid IS NULL OR cr.id<>$4) AND cr.debut<$3::timestamptz AND $2::timestamptz<cr.fin AND (cr.commission_id=$1 OR EXISTS(SELECT 1 FROM membre_commission a JOIN membre_commission b ON a.evaluateur_id=b.evaluateur_id WHERE a.commission_id=$1 AND b.commission_id=cr.commission_id)) LIMIT 1",
          [input.commissionId, input.debut, input.fin, id || null],
        )
      ).rows[0],
      422,
      "CHEVAUCHEMENT_COMMISSION",
      "Ce jury (ou l’un de ses membres) a déjà un horaire au même moment.",
    );
    let before = null;
    if (id) {
      before = (
        await c.query(
          "SELECT * FROM creneau WHERE id=$1 AND epreuve_id=$2 FOR UPDATE",
          [id, examId],
        )
      ).rows[0];
      ensure(before, 404, "CRENEAU_INTROUVABLE", "Créneau introuvable.");
      sameRevision(before, input.revision!);
      ensure(
        !(
          await c.query(
            "SELECT 1 FROM affectation WHERE creneau_id=$1 LIMIT 1",
            [id],
          )
        ).rows[0],
        409,
        "CRENEAU_UTILISE",
        "Des candidats sont déjà inscrits sur cet horaire : il ne peut plus être déplacé. Créez un nouvel horaire, puis changez l’horaire des candidats concernés.",
      );
    }
    const row = id
      ? (
          await c.query(
            "UPDATE creneau SET commission_id=$2,lieu=$3,debut=$4,fin=$5,revision=revision+1 WHERE id=$1 RETURNING *",
            [id, input.commissionId, input.lieu, input.debut, input.fin],
          )
        ).rows[0]
      : (
          await c.query(
            "INSERT INTO creneau(session_id,epreuve_id,commission_id,lieu,debut,fin) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
            [
              e.session_id,
              examId,
              input.commissionId,
              input.lieu,
              input.debut,
              input.fin,
            ],
          )
        ).rows[0];
    await traceM2(
      c,
      actor,
      "creneau_enregistre",
      "creneau",
      row.id,
      before,
      input,
    );
    return row;
  });
}
async function checkAssignment(
  c: PoolClient,
  e: { id: string; session_id: string; session: { campagne_id: string } },
  candidatureId: string,
  slotId: string,
  evaluatorIds: string[],
  ignoreId: string | null,
) {
  const dossier = (
    await c.query(
      "SELECT statut,campagne_id FROM candidature WHERE id=$1 FOR UPDATE",
      [candidatureId],
    )
  ).rows[0];
  ensure(
    dossier?.statut === "recevable" &&
      dossier.campagne_id === e.session.campagne_id,
    422,
    "DOSSIER_NON_RECEVABLE",
    "Seuls les dossiers acceptés (recevables) de cette campagne peuvent être inscrits.",
  );
  const slot = (
    await c.query(
      "SELECT * FROM creneau WHERE id=$1 AND epreuve_id=$2 AND session_id=$3",
      [slotId, e.id, e.session_id],
    )
  ).rows[0];
  ensure(
    slot,
    422,
    "CRENEAU_INCOHERENT",
    "Cet horaire ne correspond pas à cette épreuve.",
  );
  await evaluators(c, evaluatorIds);
  ensure(
    (
      await c.query(
        "SELECT 1 FROM membre_commission WHERE commission_id=$1 AND evaluateur_id=ANY($2::uuid[])",
        [slot.commission_id, evaluatorIds],
      )
    ).rows.length === evaluatorIds.length,
    422,
    "EVALUATEUR_HORS_COMMISSION",
    "Les évaluateurs choisis doivent faire partie du jury de cet horaire.",
  );
  ensure(
    !(
      await c.query(
        "SELECT 1 FROM affectation a JOIN creneau cr ON cr.id=a.creneau_id WHERE a.candidature_id=$1 AND ($4::uuid IS NULL OR a.id<>$4) AND cr.debut<$3 AND $2<cr.fin LIMIT 1",
        [candidatureId, slot.debut, slot.fin, ignoreId],
      )
    ).rows[0],
    422,
    "CHEVAUCHEMENT_CANDIDAT",
    "Ce candidat a déjà une autre épreuve au même moment.",
  );
  return slot;
}
export async function assignCandidate(
  actor: Actor,
  examId: string,
  input: z.infer<typeof v.assignmentSchema>,
) {
  return transaction(async (c) => {
    const e = await examFor(c, actor, examId, true);
    const existing = (
      await c.query(
        "SELECT * FROM affectation WHERE candidature_id=$1 AND epreuve_id=$2",
        [input.candidatureId, examId],
      )
    ).rows[0];
    if (existing) {
      const ids = (
        await c.query(
          "SELECT evaluateur_id FROM evaluation WHERE affectation_id=$1 AND actif ORDER BY evaluateur_id",
          [existing.id],
        )
      ).rows.map((r) => r.evaluateur_id);
      ensure(
        existing.creneau_id === input.creneauId &&
          JSON.stringify(ids) ===
            JSON.stringify([...input.evaluateurIds].sort()),
        409,
        "AFFECTATION_DOUBLE",
        "Ce candidat est déjà inscrit à cette épreuve.",
      );
      return existing;
    }
    await publishedGrid(c, e.grille_version_id);
    ensure(
      e.grille_version_id,
      422,
      "GRILLE_REQUISE",
      "Choisissez d’abord une grille de notation pour cette épreuve (étape 1).",
    );
    await checkAssignment(
      c,
      e,
      input.candidatureId,
      input.creneauId,
      input.evaluateurIds,
      null,
    );
    const a = (
      await c.query(
        "INSERT INTO affectation(candidature_id,campagne_id,session_id,epreuve_id,creneau_id) VALUES($1,$2,$3,$4,$5) RETURNING *",
        [
          input.candidatureId,
          e.session.campagne_id,
          e.session_id,
          examId,
          input.creneauId,
        ],
      )
    ).rows[0];
    for (const id of input.evaluateurIds)
      await c.query(
        "INSERT INTO evaluation(affectation_id,evaluateur_id,grille_version_id) VALUES($1,$2,$3)",
        [a.id, id, e.grille_version_id],
      );
    await traceM2(
      c,
      actor,
      "candidat_affecte",
      "affectation",
      a.id,
      null,
      input,
    );
    return a;
  });
}
export async function updateAssignment(
  actor: Actor,
  id: string,
  input: z.infer<typeof v.updateAssignmentSchema>,
) {
  return transaction(async (c) => {
    const a = await assignmentFor(c, actor, id, true);
    sameRevision(a, input.revision);
    ensure(
      !(
        await c.query(
          "SELECT 1 FROM convocation WHERE affectation_id=$1 UNION ALL SELECT 1 FROM evaluation WHERE affectation_id=$1 AND etat='validee' LIMIT 1",
          [id],
        )
      ).rows[0],
      409,
      "AFFECTATION_VERROUILLEE",
      "Cette inscription ne peut plus changer : une convocation a déjà été créée ou une note validée. La procédure de changement après convocation reste à définir avec l’ISCAE.",
    );
    const e = await examFor(c, actor, a.epreuve_id);
    await checkAssignment(
      c,
      e,
      a.candidature_id,
      input.creneauId,
      input.evaluateurIds,
      id,
    );
    ensure(
      !(
        await c.query(
          "SELECT 1 FROM evaluation e JOIN note_critere n ON n.evaluation_id=e.id WHERE e.affectation_id=$1 AND NOT(e.evaluateur_id=ANY($2::uuid[])) LIMIT 1",
          [id, input.evaluateurIds],
        )
      ).rows[0],
      409,
      "NOTES_EXISTANTES",
      "Cet évaluateur a déjà commencé à noter : il ne peut pas être retiré.",
    );
    await c.query(
      "UPDATE evaluation SET actif=false WHERE affectation_id=$1 AND NOT(evaluateur_id=ANY($2::uuid[]))",
      [id, input.evaluateurIds],
    );
    for (const evaluatorId of input.evaluateurIds)
      await c.query(
        "INSERT INTO evaluation(affectation_id,evaluateur_id,grille_version_id) VALUES($1,$2,$3) ON CONFLICT(affectation_id,evaluateur_id) DO UPDATE SET actif=true",
        [id, evaluatorId, e.grille_version_id],
      );
    const next = (
      await c.query(
        "UPDATE affectation SET creneau_id=$2,revision=revision+1 WHERE id=$1 RETURNING *",
        [id, input.creneauId],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "affectation_modifiee",
      "affectation",
      id,
      { creneauId: a.creneau_id },
      input,
    );
    return next;
  });
}
