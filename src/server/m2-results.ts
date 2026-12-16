import { createHash } from "node:crypto";
import type { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { currentRole, role, sessionFor, traceM2 } from "./m2-access.ts";
import { DEFAULT_RULE, weightedGrade, type ruleSchema } from "./m2-validation.ts";

export async function ruleConfiguration(actor: Actor, id: string) {
  role(actor, "admin_fonctionnel");
  return transaction(async (c) => {
    const s = (
      await c.query(
        "SELECT s.id,s.libelle,s.etat,c.libelle AS campagne,c.annee FROM session_concours s JOIN campagne c ON c.id=s.campagne_id WHERE s.id=$1",
        [id],
      )
    ).rows[0];
    ensure(s, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    return {
      ...s,
      epreuves: (
        await c.query(
          "SELECT id,libelle,type FROM epreuve WHERE session_id=$1 ORDER BY CASE type WHEN 'ecrit' THEN 0 ELSE 1 END,libelle,id",
          [id],
        )
      ).rows,
      regles: (
        await c.query(
          "SELECT * FROM regle_calcul_version WHERE session_id=$1 ORDER BY numero DESC",
          [id],
        )
      ).rows,
    };
  });
}
export async function publishRule(
  actor: Actor,
  id: string,
  input: z.infer<typeof ruleSchema>,
) {
  return transaction(async (c) => {
    await currentRole(c, actor, "admin_fonctionnel");
    const s = (
      await c.query("SELECT * FROM session_concours WHERE id=$1 FOR UPDATE", [
        id,
      ])
    ).rows[0];
    ensure(s, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    ensure(
      s.etat !== "cloturee",
      409,
      "SESSION_CLOTUREE",
      "La session est clôturée.",
    );
    const exams = (
      await c.query("SELECT id FROM epreuve WHERE session_id=$1 ORDER BY id", [
        id,
      ])
    ).rows.map((e) => e.id);
    ensure(
      exams.length &&
        JSON.stringify(exams) ===
          JSON.stringify(Object.keys(input.coefficients).sort()),
      422,
      "COEFFICIENTS_INCOMPLETS",
      "Indiquez un poids pour chaque épreuve de la session (rechargez la page si une épreuve vient d’être ajoutée).",
    );
    const numero = Number(
      (
        await c.query(
          "SELECT COALESCE(max(numero),0)+1 AS n FROM regle_calcul_version WHERE session_id=$1",
          [id],
        )
      ).rows[0].n,
    );
    await c.query(
      "UPDATE regle_calcul_version SET etat='retire' WHERE session_id=$1 AND etat='publie'",
      [id],
    );
    const row = (
      await c.query(
        "INSERT INTO regle_calcul_version(session_id,numero,algorithme_code,nature,reference,parametres,auteur_id) VALUES($1,$2,'moyenne_ponderee_sur20','officielle',$3,$4::jsonb,$5) RETURNING *",
        [
          id,
          numero,
          "Fixée par le responsable pédagogique Executive MBA (" + actor.name + ")",
          JSON.stringify({
            coefficients: input.coefficients,
            decimales: input.decimales,
            seuil: input.seuil,
          }),
          actor.id,
        ],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "regle_publiee",
      "regle_calcul_version",
      row.id,
      null,
      {
        session_id: id,
        numero,
        parametres: row.parametres,
      },
    );
    return row;
  });
}
export type ResultFilters = {
  epreuveId?: string;
  candidatureId?: string;
  commissionId?: string;
};
export type ResultRow = {
  candidature_id: string;
  candidat: string;
  candidat_code: string;
  etat: "calcule" | "en_attente";
  note: number | null;
  /** Note finale au moins égale au seuil d’admission (null : pas de seuil ou note en attente). */
  admissible: boolean | null;
  motifs: string[];
  epreuves: {
    id: string;
    libelle: string;
    commission_id: string | null;
    commission: string | null;
    /** Le candidat est inscrit à cette épreuve. */
    inscrit: boolean;
    presence: string | null;
    note: number | null;
    evaluations: {
      id: string;
      revision: number;
      etat: string;
      evaluateur: string;
      grille: string;
      note: number | null;
    }[];
  }[];
  sources: unknown;
  empreinte: string;
  instantane_id: string | null;
  calcule_le: string | null;
};
async function compute(
  c: PoolClient,
  actor: Actor,
  id: string,
  filters: ResultFilters,
) {
  const session = await sessionFor(c, actor, id);
  const exams = (
    await c.query(
      "SELECT id,libelle,type FROM epreuve WHERE session_id=$1 ORDER BY (type<>'ecrit'),id",
      [id],
    )
  ).rows;
  if (filters.epreuveId)
    ensure(
      exams.some((e) => e.id === filters.epreuveId),
      422,
      "FILTRE_INVALIDE",
      "Épreuve étrangère à la session.",
    );
  if (filters.commissionId)
    ensure(
      (
        await c.query(
          "SELECT 1 FROM commission WHERE id=$1 AND session_id=$2",
          [filters.commissionId, id],
        )
      ).rows[0],
      422,
      "FILTRE_INVALIDE",
      "Commission étrangère à la session.",
    );
  const published =
    (
      await c.query(
        "SELECT * FROM regle_calcul_version WHERE session_id=$1 AND etat='publie'",
        [id],
      )
    ).rows[0] || null;
  // Sans règle publiée : écrit × 1 et oral × 1, deux décimales (règle par défaut).
  const coefficient = (examId: string) =>
    Number(published?.parametres?.coefficients?.[examId] ?? 1);
  const rule = {
    id: published?.id ?? null,
    numero: published?.numero ?? null,
    defaut: !published,
    reference: published?.reference ?? "Règle par défaut : écrit × 1, oral × 1",
    parametres: {
      coefficients: Object.fromEntries(exams.map((e) => [e.id, coefficient(e.id)])),
      decimales: Number(published?.parametres?.decimales ?? DEFAULT_RULE.decimales),
      seuil:
        published?.parametres?.seuil === undefined || published?.parametres?.seuil === null
          ? DEFAULT_RULE.seuil
          : Number(published.parametres.seuil),
    },
  };
  const assignments = (
    await c.query(
      `SELECT a.*,ca.code_candidat AS candidat_code,u.name AS candidat,co.id AS commission_id,co.libelle AS commission,p.statut AS presence
 FROM affectation a JOIN candidature d ON d.id=a.candidature_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id JOIN creneau cr ON cr.id=a.creneau_id LEFT JOIN commission co ON co.id=cr.commission_id LEFT JOIN presence p ON p.affectation_id=a.id WHERE a.session_id=$1 ORDER BY a.candidature_id,a.epreuve_id LIMIT 5001`,
      [id],
    )
  ).rows;
  ensure(
    assignments.length <= 5000,
    422,
    "EXPORT_TROP_VOLUMINEUX",
    "Cette session dépasse la limite de 5 000 affectations de cette première version.",
  );
  const evaluations = (
    await c.query(
      `SELECT ev.*,u.name AS evaluateur,g.code||' v'||g.numero::text AS grille,
 COALESCE((SELECT jsonb_agg(jsonb_build_object('critere_id',n.critere_id,'valeur',n.valeur)) FROM note_critere n WHERE n.evaluation_id=ev.id),'[]') AS notes,
 (SELECT jsonb_agg(jsonb_build_object('id',cr.id,'note_min',cr.note_min,'note_max',cr.note_max,'coefficient',cr.coefficient,'commentaire_requis',cr.commentaire_requis,'libelle',cr.libelle) ORDER BY cr.ordre) FROM critere cr WHERE cr.grille_version_id=ev.grille_version_id) AS criteres
 FROM evaluation ev JOIN affectation a ON a.id=ev.affectation_id JOIN "user" u ON u.id=ev.evaluateur_id JOIN grille_version g ON g.id=ev.grille_version_id WHERE a.session_id=$1 AND ev.actif ORDER BY ev.id`,
      [id],
    )
  ).rows;
  const rows: ResultRow[] = [];
  for (const candidateId of [
    ...new Set<string>(assignments.map((a) => a.candidature_id)),
  ]) {
    const own = assignments.filter((a) => a.candidature_id === candidateId);
    if (filters.candidatureId && candidateId !== filters.candidatureId)
      continue;
    if (
      !own.some(
        (a) =>
          (!filters.epreuveId || a.epreuve_id === filters.epreuveId) &&
          (!filters.commissionId || a.commission_id === filters.commissionId),
      )
    )
      continue;
    const motifs: string[] = [];
    const configured = true;
    const details: ResultRow["epreuves"] = [];
    for (const exam of exams) {
      const a = own.find((a) => a.epreuve_id === exam.id);
      const evs = a
        ? evaluations.filter((ev) => ev.affectation_id === a.id)
        : [];
      if (!a) motifs.push(exam.libelle + " : pas encore planifiée.");
      else if (a.presence === "absent")
        motifs.push(
          exam.libelle + " : absent(e) ; aucune note n’est mise automatiquement.",
        );
      else if (!evs.length)
        motifs.push(exam.libelle + " : aucun évaluateur.");
      const grades = evs.map((ev) => {
        if (ev.etat !== "validee")
          motifs.push(
            exam.libelle + " : note pas encore validée (" + ev.evaluateur + ").",
          );
        const note =
          configured && ev.etat === "validee"
            ? weightedGrade(ev.criteres || [], ev.notes)
            : null;
        if (configured && ev.etat === "validee" && note === null)
          motifs.push(exam.libelle + " : notes incomplètes.");
        return {
          id: ev.id,
          revision: ev.revision,
          etat: ev.etat,
          evaluateur: ev.evaluateur,
          grille: ev.grille,
          note,
        };
      });
      const note =
        configured && grades.length && grades.every((g) => g.note !== null)
          ? grades.reduce((n, g) => n + g.note!, 0) / grades.length
          : null;
      details.push({
        id: exam.id,
        libelle: exam.libelle,
        commission_id: a?.commission_id || null,
        commission: a?.commission || null,
        inscrit: !!a,
        presence: a?.presence || null,
        note,
        evaluations: grades,
      });
    }
    let note: number | null = null;
    if (configured && motifs.length === 0) {
      const total = details.reduce(
        (n, d) => n + d.note! * coefficient(d.id),
        0,
      );
      const weights = details.reduce((n, d) => n + coefficient(d.id), 0);
      note = Number((total / weights).toFixed(rule.parametres.decimales));
    }
    const sources = {
      regle_id: rule?.id || null,
      epreuves: details,
      affectations: own.map((a) => ({
        id: a.id,
        revision: a.revision,
        presence: a.presence || null,
      })),
    };
    const empreinte = createHash("sha256")
      .update(JSON.stringify({ sources, motifs, note }))
      .digest("hex");
    const saved = (
      await c.query(
        "SELECT id,calcule_le FROM resultat WHERE session_id=$1 AND candidature_id=$2 AND empreinte=$3",
        [id, candidateId, empreinte],
      )
    ).rows[0];
    rows.push({
      candidature_id: candidateId,
      candidat: own[0].candidat,
      candidat_code: own[0].candidat_code,
      etat: note === null ? "en_attente" : "calcule",
      note,
      admissible:
        note === null || rule.parametres.seuil === null
          ? null
          : note >= rule.parametres.seuil,
      motifs,
      epreuves: details,
      sources,
      empreinte,
      instantane_id: saved?.id || null,
      calcule_le: saved?.calcule_le || null,
    });
  }
  return { session, regle: rule, items: rows };
}
export async function results(
  actor: Actor,
  id: string,
  filters: ResultFilters = {},
  persist = false,
) {
  return transaction(async (c) => {
    // A consistent snapshot prevents mixing drafts and concurrently validated notes.
    await c.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
    if (persist) await sessionFor(c, actor, id, true);
    const result = await compute(c, actor, id, filters);
    if (persist)
      for (const row of result.items) {
        const saved = (
          await c.query(
            "INSERT INTO resultat(session_id,candidature_id,regle_version_id,etat,valeurs,sources,motifs,empreinte) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8) ON CONFLICT(session_id,candidature_id,empreinte) DO NOTHING RETURNING id,calcule_le",
            [
              id,
              row.candidature_id,
              result.regle.id,
              row.etat,
              JSON.stringify({ note: row.note, epreuves: row.epreuves }),
              JSON.stringify(row.sources),
              JSON.stringify(row.motifs),
              row.empreinte,
            ],
          )
        ).rows[0];
        if (saved) {
          row.instantane_id = saved.id;
          row.calcule_le = saved.calcule_le;
          await traceM2(
            c,
            actor,
            "resultat_calcule",
            "resultat",
            saved.id,
            null,
            {
              session_id: id,
              candidature_id: row.candidature_id,
              etat: row.etat,
            },
          );
        }
      }
    return result;
  });
}
