import type { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { sameRevision, traceM2, assignmentFor } from "./m2-access.ts";
import { validateNotes, type notesSchema } from "./m2-validation.ts";

const GRADERS = ["evaluateur", "correcteur_ecrit"];
/** Jury Oral (président) ou évaluateur de l’épreuve écrite. */
function grader(actor: Actor) {
  ensure(
    actor.roles.some((r) => GRADERS.includes(r)),
    403,
    "ROLE_REQUIS",
    "Accès réservé aux jurys de l’oral et à l’évaluateur de l’épreuve écrite.",
  );
}
async function currentGrader(c: PoolClient, actor: Actor) {
  grader(actor);
  ensure(
    (
      await c.query(
        "SELECT 1 FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.id=$1 AND c.actif AND r.role=ANY($2::text[])",
        [actor.id, GRADERS],
      )
    ).rows[0],
    403,
    "ROLE_REQUIS",
    "Votre habilitation n’est plus active.",
  );
}
export async function listEvaluations(actor: Actor, q = "", etat = "") {
  grader(actor);
  return query(
    `SELECT ev.id,ev.etat,ev.revision,ev.validee_le,a.candidature_id,ca.code_candidat AS candidat_code,u.name AS candidat,
 s.id AS session_id,s.libelle AS session,e.libelle AS epreuve,e.type,COALESCE(a.passage_debut,cr.debut) AS debut,COALESCE(a.passage_fin,cr.fin) AS fin,cr.lieu,co.libelle AS commission,
 g.code AS grille_code,g.numero AS grille_numero,
 (SELECT sum(n.valeur) FROM note_critere n WHERE n.evaluation_id=ev.id) AS points
 FROM evaluation ev JOIN affectation a ON a.id=ev.affectation_id JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
 JOIN epreuve e ON e.id=a.epreuve_id JOIN session_concours s ON s.id=a.session_id JOIN creneau cr ON cr.id=a.creneau_id LEFT JOIN commission co ON co.id=cr.commission_id JOIN grille_version g ON g.id=ev.grille_version_id
 WHERE ev.evaluateur_id=$1 AND ev.actif AND (u.name ILIKE '%'||$2||'%' OR ca.code_candidat ILIKE '%'||$2||'%' OR s.libelle ILIKE '%'||$2||'%' OR co.libelle ILIKE '%'||$2||'%') AND ($3='' OR ev.etat=$3) ORDER BY COALESCE(a.passage_debut,cr.debut),u.name LIMIT 1000`,
    [actor.id, q, etat],
  );
}
export async function reviewAssignment(actor: Actor, id: string) {
  return transaction(async (c) => {
    await assignmentFor(c, actor, id);
    const evaluations = (
      await c.query(
        `SELECT ev.id,ev.etat,ev.validee_le,u.name AS evaluateur,g.code AS grille_code,g.numero AS grille_numero,
   (SELECT jsonb_agg(jsonb_build_object('id',cr.id,'libelle',cr.libelle,'note_min',cr.note_min,'note_max',cr.note_max,'coefficient',cr.coefficient,'valeur',n.valeur,'commentaire',n.commentaire) ORDER BY cr.ordre) FROM critere cr LEFT JOIN note_critere n ON n.critere_id=cr.id AND n.evaluation_id=ev.id WHERE cr.grille_version_id=ev.grille_version_id) AS criteres,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('id',au.id,'date_action',au.date_action,'action',au.action,'auteur',auteur.name,'avant',au.avant,'apres',au.apres,'motif',au.motif) ORDER BY au.date_action DESC) FROM audit au JOIN "user" auteur ON auteur.id=au.acteur_id WHERE au.cible_type='evaluation' AND au.cible_id=ev.id),'[]') AS historique
   FROM evaluation ev JOIN "user" u ON u.id=ev.evaluateur_id JOIN grille_version g ON g.id=ev.grille_version_id WHERE ev.affectation_id=$1 AND ev.actif ORDER BY u.name`,
        [id],
      )
    ).rows;
    await traceM2(c, actor, "notes_consultees", "affectation", id);
    return { items: evaluations };
  });
}
async function ownEvaluation(
  c: PoolClient,
  actor: Actor,
  id: string,
  write = false,
) {
  await currentGrader(c, actor);
  // The session lock serializes closure and assignment changes with note writes.
  const preliminary = (
    await c.query(
      "SELECT a.session_id FROM evaluation ev JOIN affectation a ON a.id=ev.affectation_id WHERE ev.id=$1 AND ev.evaluateur_id=$2 AND ev.actif",
      [id, actor.id],
    )
  ).rows[0];
  ensure(
    preliminary,
    404,
    "EVALUATION_INTROUVABLE",
    "Évaluation introuvable ou non affectée.",
  );
  const session = (
    await c.query(
      "SELECT etat FROM session_concours WHERE id=$1" +
        (write ? " FOR UPDATE" : ""),
      [preliminary.session_id],
    )
  ).rows[0];
  if (write)
    ensure(
      session.etat !== "cloturee",
      409,
      "SESSION_CLOTUREE",
      "La session est clôturée.",
    );
  const ev = (
    await c.query(
      "SELECT * FROM evaluation WHERE id=$1 AND evaluateur_id=$2 AND actif" +
        (write ? " FOR UPDATE" : ""),
      [id, actor.id],
    )
  ).rows[0];
  ensure(
    ev,
    404,
    "EVALUATION_INTROUVABLE",
    "Évaluation introuvable ou non affectée.",
  );
  return ev;
}
export async function readEvaluation(actor: Actor, id: string) {
  return transaction(async (c) => {
    const ev = await ownEvaluation(c, actor, id);
    const info = (
      await c.query(
        `SELECT a.candidature_id,ca.code_candidat AS candidat_code,u.name AS candidat,s.libelle AS session,e.libelle AS epreuve,e.type,COALESCE(a.passage_debut,cr.debut) AS debut,COALESCE(a.passage_fin,cr.fin) AS fin,cr.lieu,co.libelle AS commission,g.code AS grille_code,g.numero AS grille_numero,g.libelle AS grille
  FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN session_concours s ON s.id=a.session_id JOIN epreuve e ON e.id=a.epreuve_id JOIN creneau cr ON cr.id=a.creneau_id LEFT JOIN commission co ON co.id=cr.commission_id JOIN grille_version g ON g.id=$2 WHERE a.id=$1`,
        [ev.affectation_id, ev.grille_version_id],
      )
    ).rows[0];
    const criteres = (
      await c.query(
        "SELECT * FROM critere WHERE grille_version_id=$1 ORDER BY ordre,id",
        [ev.grille_version_id],
      )
    ).rows;
    const notes = (
      await c.query(
        "SELECT critere_id,valeur,commentaire FROM note_critere WHERE evaluation_id=$1",
        [id],
      )
    ).rows;
    const historique = (
      await c.query(
        "SELECT au.id,au.action,au.date_action,au.avant,au.apres,au.motif,u.name AS auteur FROM audit au JOIN \"user\" u ON u.id=au.acteur_id WHERE au.cible_type='evaluation' AND au.cible_id=$1 ORDER BY au.date_action DESC,au.id LIMIT 500",
        [id],
      )
    ).rows;
    return { ...ev, ...info, criteres, notes, historique };
  });
}
export async function saveNotes(
  actor: Actor,
  id: string,
  input: z.infer<typeof notesSchema>,
) {
  return transaction(async (c) => {
    const ev = await ownEvaluation(c, actor, id, true);
    ensure(
      ev.etat === "brouillon",
      409,
      "EVALUATION_VERROUILLEE",
      "Cette évaluation est validée et verrouillée.",
    );
    sameRevision(ev, input.revision);
    const criteria = (
      await c.query(
        "SELECT * FROM critere WHERE grille_version_id=$1 ORDER BY ordre",
        [ev.grille_version_id],
      )
    ).rows;
    validateNotes(criteria, input.notes);
    const old = (
      await c.query(
        "SELECT critere_id,valeur,commentaire FROM note_critere WHERE evaluation_id=$1",
        [id],
      )
    ).rows;
    let changed = false;
    for (const note of input.notes) {
      const before = old.find((n) => n.critere_id === note.critereId);
      if (
        before &&
        (before.valeur === null ? null : Number(before.valeur)) ===
          note.valeur &&
        before.commentaire === note.commentaire
      )
        continue;
      // La raison d’une modification est facultative ; elle est gardée si elle est donnée.
      await c.query(
        "INSERT INTO note_critere(evaluation_id,critere_id,grille_version_id,valeur,commentaire) VALUES($1,$2,$3,$4,$5) ON CONFLICT(evaluation_id,critere_id) DO UPDATE SET valeur=EXCLUDED.valeur,commentaire=EXCLUDED.commentaire",
        [
          id,
          note.critereId,
          ev.grille_version_id,
          note.valeur,
          note.commentaire,
        ],
      );
      await traceM2(
        c,
        actor,
        "note_enregistree",
        "evaluation",
        id,
        before || null,
        {
          critere_id: note.critereId,
          valeur: note.valeur,
          commentaire: note.commentaire,
        },
        input.motif || null,
      );
      changed = true;
    }
    return changed
      ? (
          await c.query(
            "UPDATE evaluation SET revision=revision+1 WHERE id=$1 RETURNING id,etat,revision",
            [id],
          )
        ).rows[0]
      : { id, etat: ev.etat, revision: ev.revision };
  });
}
export async function validateEvaluation(
  actor: Actor,
  id: string,
  revision: number,
) {
  return transaction(async (c) => {
    const ev = await ownEvaluation(c, actor, id, true);
    if (ev.etat === "validee")
      return {
        id,
        etat: ev.etat,
        revision: ev.revision,
        validee_le: ev.validee_le,
      };
    sameRevision(ev, revision);
    const criteria = (
      await c.query(
        "SELECT * FROM critere WHERE grille_version_id=$1 ORDER BY ordre",
        [ev.grille_version_id],
      )
    ).rows;
    const notes = (
      await c.query(
        "SELECT critere_id,valeur,commentaire FROM note_critere WHERE evaluation_id=$1",
        [id],
      )
    ).rows;
    ensure(
      criteria.length,
      422,
      "GRILLE_VIDE",
      "La grille ne comporte aucun critère.",
    );
    validateNotes(
      criteria,
      notes.map((n) => ({
        critereId: n.critere_id,
        valeur: n.valeur === null ? null : Number(n.valeur),
        commentaire: n.commentaire,
      })),
      true,
    );
    const next = (
      await c.query(
        "UPDATE evaluation SET etat='validee',validee_le=now(),revision=revision+1 WHERE id=$1 RETURNING id,etat,revision,validee_le",
        [id],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "evaluation_validee",
      "evaluation",
      id,
      { etat: ev.etat, revision: ev.revision },
      next,
    );
    return next;
  });
}
