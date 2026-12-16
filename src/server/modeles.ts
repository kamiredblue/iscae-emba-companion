/**
 * Modèles de courriers modifiables par la Coordination Concours. Chaque
 * enregistrement crée une nouvelle version publiée (modele_message) : une
 * convocation ou une lettre déjà émise garde la version figée dans son contenu.
 */
import { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { role, traceM2 } from "./m2-access.ts";
import {
  MODELE_CODES,
  MODELE_INFOS,
  VARIABLES,
  fillTemplate,
  withDefaults,
  type ModeleCode,
  type ModeleContenu,
} from "../lib/modeles.ts";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1, "Ce texte ne peut pas être vide.");
const items = z.array(required(400)).max(12);
const layout = {
  logo: z.boolean(),
  police: z.enum(["normale", "grande"]),
  alignement: z.enum(["justifie", "gauche"]),
};
/**
 * Seules les parties modifiables sont lues (voir MODIFIABLES) ; les autres clés
 * envoyées (couleur…) sont ignorées.
 */
const convocation = z.object({
  ...layout,
  qr: z.boolean(),
  titre: required(60),
  sousTitre: text(120),
  introduction: required(2500),
  accueilMinutes: z.number().int().min(0, "Minutes d’accueil : 0 au moins.").max(240, "Minutes d’accueil : 240 au plus."),
  documents: items,
  consignes: items,
  contact: text(400),
  mailObjet: required(200),
  mailIntro: required(2500),
});
export const contentSchemas = {
  preselection: z.object({ objet: required(200), message: required(6000) }),
  convocation_ecrit: convocation,
  convocation_oral: convocation,
  lettre_acceptation: z
    .object({
      ...layout,
      titre: required(60),
      objet: text(200),
      corps: required(6000),
      etapesTitre: text(80),
      etapes: items,
      formule: text(400),
      signature: required(120),
      signatureSous: text(120),
    }),
} satisfies Record<ModeleCode, z.ZodType>;
export const codeSchema = z.enum(MODELE_CODES);

/** Valeurs d’exemple utilisées pour l’aperçu. */
export const exampleValues = Object.fromEntries(
  Object.entries(VARIABLES).map(([k, v]) => [k, v.exemple]),
);

/** Version publiée la plus récente d’un modèle (créée avec le texte par défaut si besoin). */
export async function templateFor<C extends ModeleCode>(c: PoolClient, code: C) {
  let row = (
    await c.query(
      "SELECT id,version,contenu FROM modele_message WHERE code=$1 AND publie_le IS NOT NULL ORDER BY version DESC LIMIT 1",
      [code],
    )
  ).rows[0];
  if (!row) {
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["modele:" + code]);
    row = (
      await c.query(
        "SELECT id,version,contenu FROM modele_message WHERE code=$1 AND publie_le IS NOT NULL ORDER BY version DESC LIMIT 1",
        [code],
      )
    ).rows[0];
  }
  if (!row) {
    const contenu = withDefaults(code, null);
    row = (
      await c.query(
        "INSERT INTO modele_message(code,version,objet,corps,contenu,publie_le) VALUES($1,1,$2,$3,$4::jsonb,now()) RETURNING id,version,contenu",
        [code, summary(code, contenu).objet, summary(code, contenu).corps, JSON.stringify(contenu)],
      )
    ).rows[0];
  }
  return {
    id: row.id as string,
    version: Number(row.version),
    contenu: withDefaults(code, row.contenu),
  };
}
/** Objet et corps « texte » gardés dans les colonnes historiques du modèle. */
function summary(code: ModeleCode, contenu: ModeleContenu[ModeleCode]) {
  const c = contenu as unknown as Record<string, string>;
  if (code === "preselection") return { objet: c.objet, corps: c.message };
  if (code === "lettre_acceptation") return { objet: c.titre, corps: c.corps };
  return { objet: c.mailObjet, corps: c.introduction };
}

export async function listTemplates(actor: Actor) {
  role(actor, "coordination");
  return transaction(async (c) => {
    const items = [];
    for (const code of MODELE_CODES) {
      const t = await templateFor(c, code);
      const meta = (
        await c.query(
          `SELECT m.publie_le,u.name AS auteur FROM modele_message m LEFT JOIN "user" u ON u.id=m.auteur_id WHERE m.id=$1`,
          [t.id],
        )
      ).rows[0];
      items.push({
        code,
        ...MODELE_INFOS[code],
        version: t.version,
        contenu: t.contenu,
        defaut: withDefaults(code, null),
        modifie_le: meta.publie_le,
        modifie_par: meta.auteur,
      });
    }
    return { items, variables: VARIABLES };
  });
}

/** Enregistre une nouvelle version d’un modèle (rien n’est enregistré s’il n’a pas changé). */
export async function saveTemplate(actor: Actor, code: ModeleCode, input: unknown) {
  role(actor, "coordination");
  const contenu = contentSchemas[code].parse(input);
  return transaction(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["modele:" + code]);
    const current = await templateFor(c, code);
    if (JSON.stringify(current.contenu) === JSON.stringify(withDefaults(code, contenu)))
      return { code, version: current.version, id: current.id, inchange: true };
    const s = summary(code, contenu as ModeleContenu[ModeleCode]);
    const row = (
      await c.query(
        `INSERT INTO modele_message(code,version,objet,corps,contenu,auteur_id,publie_le)
         VALUES($1,(SELECT COALESCE(max(version),0)+1 FROM modele_message WHERE code=$1),$2,$3,$4::jsonb,$5,now()) RETURNING id,version`,
        [code, s.objet, s.corps, JSON.stringify(contenu), actor.id],
      )
    ).rows[0];
    await traceM2(c, actor, "modele_enregistre", "modele_message", row.id, null, {
      code,
      version: row.version,
    });
    return { code, version: Number(row.version), id: row.id as string, inchange: false };
  });
}

/** Contenu validé (pour l’aperçu d’un modèle non enregistré). */
export function parsedContent<C extends ModeleCode>(code: C, input: unknown) {
  return withDefaults(code, contentSchemas[code].parse(input)) as ModeleContenu[C];
}

/** Modèle courant, hors transaction (lecture seule). */
export async function currentTemplate<C extends ModeleCode>(code: C) {
  const [row] = await query(
    "SELECT id,version,contenu FROM modele_message WHERE code=$1 AND publie_le IS NOT NULL ORDER BY version DESC LIMIT 1",
    [code],
  );
  return row
    ? { id: row.id as string, version: Number(row.version), contenu: withDefaults(code, row.contenu) }
    : null;
}

export function ensureCode(value: string) {
  const parsed = codeSchema.safeParse(value);
  ensure(parsed.success, 404, "MODELE_INTROUVABLE", "Modèle introuvable.");
  return parsed.data as ModeleCode;
}
export { fillTemplate };
