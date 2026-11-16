import { z } from "zod";
import type { Question } from "../lib/m1-types.ts";
import { ensure } from "./errors.ts";
export const uuid = z.uuid();
export const revision = z.number().int().min(0);
export const answersSchema = z
  .object({
    revision,
    answers: z
      .record(z.string().max(80), z.unknown())
      .refine((value) => Object.keys(value).length <= 100),
  })
  .strict();
export function validatedAnswers(
  questions: Question[],
  answers: Record<string, unknown>,
  required = false,
) {
  const result: Record<string, unknown> = {};
  for (const code of Object.keys(answers))
    ensure(
      questions.some((q) => q.code === code),
      422,
      "QUESTION_INTERDITE",
      "Question absente de la version du formulaire : " + code,
    );
  for (const q of questions) {
    if (!(q.code in answers) && !required) continue;
    const value = answers[q.code];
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
    if (q.type === "groupe")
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
    result[q.code] = parsed.data;
  }
  return result;
}
