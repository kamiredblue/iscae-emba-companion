import { z } from "zod";
import type { GroupField, Question } from "../lib/m1-types.ts";

const filled = (v: unknown) => v !== undefined && v !== null && v !== "";
/** Schéma d’un champ d’élément répétable ; une case vide devient null. */
function groupFieldSchema(f: GroupField) {
  const base =
    f.type === "nombre"
      ? z
          .number()
          .finite()
          .min(f.min ?? 0)
          .max(f.max ?? 10000)
      : f.type === "date"
        ? z.iso.date()
        : z.string().trim().max(300);
  return z.preprocess((v) => (v === "" ? null : v), base.nullable().optional());
}
import { ensure } from "./errors.ts";
import { IDENTIFIER, normalizeIdentifier } from "../lib/dossier.ts";
import { normalizeNationality } from "../lib/nationalite.ts";
import {
  coherenceProblem,
  coherenceSources,
  fieldProblem,
  todayIso,
} from "../lib/controles.ts";
export const uuid = z.uuid();
/** Question de nationalité, par son code ou son libellé. */
const isNationality = (q: Question) =>
  q.code === "nationalite" || /^nationalit/i.test(q.libelle.normalize("NFD").replace(/[̀-ͯ]/g, ""));
export const revision = z.number().int().min(0);
export const answersSchema = z
  .object({
    revision,
    answers: z
      .record(z.string().max(80), z.unknown())
      .refine((value) => Object.keys(value).length <= 100),
  })
  .strict();
/**
 * Contrôle M1 des réponses : question de la version, type, bornes, formats et
 * cohérence. `required` : contrôle complet du dépôt. `stored` : réponses déjà
 * enregistrées, pour vérifier la cohérence d’une modification partielle (une année
 * de diplôme avec la date de naissance déjà saisie, par exemple).
 */
export function validatedAnswers(
  questions: Question[],
  answers: Record<string, unknown>,
  required = false,
  stored: Record<string, unknown> = {},
) {
  const result: Record<string, unknown> = {};
  const today = todayIso();
  const checked = (q: Question, value: unknown) => {
    const problem = fieldProblem(q, value, today, required);
    ensure(!problem, 422, "REPONSE_INVALIDE", q.libelle + " : " + problem);
  };
  for (const code of Object.keys(answers))
    ensure(
      questions.some((q) => q.code === code),
      422,
      "QUESTION_INTERDITE",
      "Question absente de la version du formulaire : " + code,
    );
  for (const q of questions) {
    if (!(q.code in answers) && !required) continue;
    let value = answers[q.code];
    // Rubrique répétable : les éléments entièrement vides sont ignorés.
    if (q.type === "groupe" && Array.isArray(value))
      value = value.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          Object.values(item as Record<string, unknown>).some(filled),
      );
    const empty = value === undefined || value === null || value === "";
    if (empty) {
      ensure(
        !required || !q.obligatoire,
        422,
        "CHAMP_REQUIS",
        q.libelle + " : réponse obligatoire.",
      );
      if (value !== undefined) result[q.code] = null;
      continue;
    }
    const o = q.options || {};
    let schema: z.ZodType = z.string().max(o.maxLength ?? 2000);
    // Numéro de pièce d’identité : « ab 123 456 » est enregistré « AB123456 ».
    if (q.type === "texte" && o.format === "identifiant") {
      ensure(
        typeof value === "string" &&
          IDENTIFIER.test(normalizeIdentifier(value)),
        422,
        "REPONSE_INVALIDE",
        q.libelle +
          " : écrivez le numéro inscrit sur la pièce (4 à 20 lettres ou chiffres, sans espaces).",
      );
      value = normalizeIdentifier(value as string);
    }
    // Nationalité : « marocain » ou « je suis marocain » est enregistré « Marocaine ».
    if (q.type === "texte" && isNationality(q) && typeof value === "string")
      value = normalizeNationality(value);
    // Téléphone : espaces superflus retirés (« 06  12 34 » → « 06 12 34 »).
    if (o.format === "telephone" && typeof value === "string")
      value = value.trim().replace(/\s+/g, " ");
    if (q.type === "nombre")
      schema = z
        .number()
        .finite()
        .min(o.min ?? 0)
        .max(o.max ?? 10000);
    if (q.type === "booleen") schema = z.boolean();
    if (q.type === "choix")
      schema = z.string().refine((v) => (o.choix ?? []).includes(v));
    if (q.type === "date") schema = z.iso.date();
    if (q.type === "groupe" && o.champs?.length)
      schema = z
        .array(
          z
            .object(
              Object.fromEntries(
                o.champs.map((f) => [f.code, groupFieldSchema(f)]),
              ),
            )
            .strict(),
        )
        .max(o.maxElements ?? 30);
    else if (q.type === "groupe")
      schema = z
        .array(
          z.record(
            z.string().max(80),
            z.union([
              z.string().max(2000),
              z.number().finite(),
              z.boolean(),
              z.null(),
            ]),
          ),
        )
        .max(30);
    const parsed = schema.safeParse(
      typeof value === "string" ? value.trim() : value,
    );
    ensure(
      parsed.success,
      422,
      "REPONSE_INVALIDE",
      q.libelle + " : valeur ou format invalide.",
    );
    ensure(
      !required ||
        !q.obligatoire ||
        (q.type === "booleen" ? parsed.data === true : parsed.data !== ""),
      422,
      "CHAMP_REQUIS",
      q.libelle + " : confirmation obligatoire.",
    );
    if (q.type === "groupe" && o.champs?.length) {
      const items = (parsed.data as Record<string, unknown>[]).map((item) =>
        Object.fromEntries(Object.entries(item).filter(([, v]) => filled(v))),
      );
      ensure(
        !required || !q.obligatoire || items.length > 0,
        422,
        "CHAMP_REQUIS",
        q.libelle + " : au moins un élément est obligatoire.",
      );
      // Au dépôt, chaque élément ajouté doit avoir ses champs obligatoires.
      if (required)
        items.forEach((item, i) => {
          for (const f of o.champs!)
            ensure(
              !f.obligatoire || filled(item[f.code]),
              422,
              "CHAMP_REQUIS",
              q.libelle +
                " (" +
                (o.element || "élément") +
                " " +
                (i + 1) +
                ") : « " +
                f.libelle +
                " » est obligatoire.",
            );
        });
      checked(q, items);
      result[q.code] = items;
      continue;
    }
    checked(q, parsed.data);
    result[q.code] = parsed.data;
  }
  // Cohérence entre réponses : seulement celles que la demande modifie, tout au dépôt.
  const merged = { ...stored, ...result };
  for (const q of questions) {
    const sources = coherenceSources(q);
    if (
      !sources.length ||
      (!required && !(q.code in result) && !sources.some((c) => c in result))
    )
      continue;
    const problem = coherenceProblem(q, merged, today);
    ensure(!problem, 422, "REPONSE_INCOHERENTE", q.libelle + " : " + problem);
  }
  return result;
}
