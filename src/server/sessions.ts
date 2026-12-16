/**
 * Sessions annuelles : une session = une année universitaire (« 2026/2027 »), avec
 * sa campagne de candidature (ouverte ou fermée d’un clic) et son concours
 * (épreuve écrite sans jury, puis entretien oral devant un jury).
 * Organisation proposée pour la démonstration, à valider par l’ISCAE.
 */
import { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { currentRole, scope, traceM2 } from "./m2-access.ts";

/** Grille interne de l’écrit : une seule note sur 20, jamais affichée comme grille. */
export const WRITTEN_GRID_CODE = "SYS-ECRIT-20";
export const EXAM_LABELS = {
  ecrit: "Épreuve écrite",
  oral: "Entretien oral",
} as const;

export const yearSchema = z
  .object({
    annee: z
      .string()
      .trim()
      .regex(/^\d{4}\s*[/-]\s*\d{4}$/, "Écrivez l’année universitaire, par exemple 2027/2028.")
      .transform((v) => v.replace(/\s/g, "").replace("-", "/"))
      .refine((v) => {
        const [a, b] = v.split("/").map(Number);
        return b === a + 1 && a >= 2000 && a <= 2100;
      }, "Les deux années doivent se suivre, par exemple 2027/2028."),
    ouverte: z.boolean().default(false),
  })
  .strict();

/** Identifiant de la grille de l’écrit (créée à la première utilisation). */
export async function writtenGrid(c: PoolClient, authorId: string) {
  const found = (
    await c.query(
      "SELECT id FROM grille_version WHERE code=$1 AND etat='publie'",
      [WRITTEN_GRID_CODE],
    )
  ).rows[0];
  if (found) return found.id as string;
  await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["grid:" + WRITTEN_GRID_CODE]);
  const again = (
    await c.query("SELECT id FROM grille_version WHERE code=$1 AND etat='publie'", [WRITTEN_GRID_CODE])
  ).rows[0];
  if (again) return again.id as string;
  const g = (
    await c.query(
      "INSERT INTO grille_version(code,numero,libelle,auteur_id) VALUES($1,(SELECT COALESCE(max(numero),0)+1 FROM grille_version WHERE code=$1),'Note de l’épreuve écrite',$2) RETURNING id",
      [WRITTEN_GRID_CODE, authorId],
    )
  ).rows[0];
  await c.query(
    "INSERT INTO critere(grille_version_id,code,libelle,note_min,note_max,coefficient,ordre,commentaire_requis) VALUES($1,'note','Note de l’épreuve écrite',0,20,1,0,false)",
    [g.id],
  );
  await c.query(
    "UPDATE grille_version SET etat='publie',publie_le=now(),revision=1 WHERE id=$1",
    [g.id],
  );
  return g.id as string;
}

/** Grille de l’oral publiée la plus récente (préparée par le responsable pédagogique). */
export async function latestOralGrid(c: PoolClient) {
  return (
    (
      await c.query(
        "SELECT id FROM grille_version WHERE etat='publie' AND code<>$1 ORDER BY publie_le DESC NULLS LAST LIMIT 1",
        [WRITTEN_GRID_CODE],
      )
    ).rows[0]?.id ?? null
  ) as string | null;
}

/**
 * Chaque session a exactement deux épreuves : l’écrit (note sur 20) et l’oral
 * (grille). Elles sont créées si besoin ; la grille de l’oral est complétée dès
 * qu’une grille est publiée.
 */
export async function ensureExams(c: PoolClient, sessionId: string, authorId: string) {
  const exams = (
    await c.query("SELECT id,type,grille_version_id FROM epreuve WHERE session_id=$1", [sessionId])
  ).rows;
  if (!exams.some((e) => e.type === "ecrit"))
    await c.query(
      "INSERT INTO epreuve(session_id,libelle,type,grille_version_id) VALUES($1,$2,'ecrit',$3)",
      [sessionId, EXAM_LABELS.ecrit, await writtenGrid(c, authorId)],
    );
  const oral = exams.find((e) => e.type === "oral");
  if (!oral)
    await c.query(
      "INSERT INTO epreuve(session_id,libelle,type,grille_version_id) VALUES($1,$2,'oral',$3)",
      [sessionId, EXAM_LABELS.oral, await latestOralGrid(c)],
    );
  else {
    // Tant que personne n’est inscrit à l’oral, il suit la dernière grille publiée.
    const grid = await latestOralGrid(c);
    if (grid && grid !== oral.grille_version_id)
      await c.query(
        "UPDATE epreuve SET grille_version_id=$2,revision=revision+1 WHERE id=$1 AND NOT EXISTS(SELECT 1 FROM affectation WHERE epreuve_id=$1)",
        [oral.id, grid],
      );
  }
}

/** Copie le formulaire publié le plus récent (questions et pièces) vers une nouvelle campagne. */
async function copyForm(c: PoolClient, campaignId: string, authorId: string) {
  const source = (
    await c.query(
      `SELECT f.id,f.campagne_id FROM formulaire_version f JOIN campagne c ON c.id=f.campagne_id
       WHERE f.etat='publie' AND c.id<>$1 ORDER BY c.annee DESC NULLS LAST,f.publie_le DESC LIMIT 1`,
      [campaignId],
    )
  ).rows[0];
  ensure(
    source,
    422,
    "FORMULAIRE_INTROUVABLE",
    "Aucun formulaire publié à reprendre pour cette nouvelle session.",
  );
  const form = (
    await c.query(
      "INSERT INTO formulaire_version(campagne_id,numero,etat,auteur_id) VALUES($1,1,'brouillon',$2) RETURNING id",
      [campaignId, authorId],
    )
  ).rows[0];
  await c.query(
    `INSERT INTO question_version(formulaire_version_id,code,libelle,rubrique,type,obligatoire,ordre,options)
     SELECT $1,code,libelle,rubrique,type,obligatoire,ordre,options FROM question_version WHERE formulaire_version_id=$2`,
    [form.id, source.id],
  );
  await c.query(
    `INSERT INTO categorie_piece_version(formulaire_version_id,code,libelle,obligatoire,formats,max_octets)
     SELECT $1,code,libelle,obligatoire,formats,max_octets FROM categorie_piece_version WHERE formulaire_version_id=$2`,
    [form.id, source.id],
  );
  await c.query("UPDATE formulaire_version SET etat='publie',publie_le=now() WHERE id=$1", [form.id]);
  // Les sources officielles de l’assistant suivent la nouvelle session.
  await c.query(
    `INSERT INTO source_assistant(campagne_id,titre,reference,version,contenu,approuve,publie_le)
     SELECT $1,titre,reference,version,contenu,approuve,publie_le FROM source_assistant WHERE campagne_id=$2 AND approuve
     ON CONFLICT(campagne_id,reference) DO NOTHING`,
    [campaignId, source.campagne_id],
  );
}

/**
 * Crée une session annuelle : campagne de candidature, formulaire, concours et ses
 * deux épreuves. Tous les comptes de la Coordination Concours y ont accès.
 */
export async function createYear(actor: Actor, input: z.infer<typeof yearSchema>) {
  return transaction(async (c) => {
    await currentRole(c, actor, "coordination");
    await c.query("SELECT pg_advisory_xact_lock(861308)");
    ensure(
      !(await c.query("SELECT 1 FROM campagne WHERE annee=$1", [input.annee])).rows[0],
      409,
      "SESSION_EXISTANTE",
      "La session " + input.annee + " existe déjà.",
    );
    const [first, second] = input.annee.split("/");
    const campaign = (
      await c.query(
        `INSERT INTO campagne(code,libelle,annee,ouverte,ouverture,cloture)
         VALUES($1,$2,$3,$4,now(),GREATEST(now()+interval '1 day',($5::text||'-08-31T23:59:00+01:00')::timestamptz)) RETURNING *`,
        [input.annee.replace("/", "-"), "Session " + input.annee, input.annee, input.ouverte, second],
      )
    ).rows[0];
    await copyForm(c, campaign.id, actor.id);
    await c.query(
      `INSERT INTO perimetre_coord(compte_id,campagne_id)
       SELECT DISTINCT c.id,$2::uuid FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE (c.actif AND r.role='coordination') OR c.id=$1
       ON CONFLICT DO NOTHING`,
      [actor.id, campaign.id],
    );
    const session = (
      await c.query(
        "INSERT INTO session_concours(campagne_id,libelle,debute_le,finit_le) VALUES($1,$2,$3,$4) RETURNING *",
        [campaign.id, "Concours Executive MBA " + input.annee, first + "-01-01", second + "-12-31"],
      )
    ).rows[0];
    await ensureExams(c, session.id, actor.id);
    await traceM2(c, actor, "session_annuelle_creee", "session_concours", session.id, null, input);
    return session;
  });
}

/** Ouvre ou ferme les candidatures de la session. */
export async function setYearOpen(actor: Actor, sessionId: string, ouverte: boolean) {
  return transaction(async (c) => {
    const s = (
      await c.query(
        "SELECT s.id,s.campagne_id,c.ouverte FROM session_concours s JOIN campagne c ON c.id=s.campagne_id WHERE s.id=$1",
        [sessionId],
      )
    ).rows[0];
    ensure(s, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    await scope(c, actor, s.campagne_id);
    await c.query(
      ouverte
        ? "UPDATE campagne SET ouverte=true,ouverture=LEAST(ouverture,now()),cloture=GREATEST(cloture,now()+interval '6 months') WHERE id=$1"
        : "UPDATE campagne SET ouverte=false WHERE id=$1",
      [s.campagne_id],
    );
    await traceM2(
      c,
      actor,
      ouverte ? "candidatures_ouvertes" : "candidatures_fermees",
      "session_concours",
      sessionId,
      { ouverte: s.ouverte },
      { ouverte },
    );
    return { id: sessionId, ouverte };
  });
}
