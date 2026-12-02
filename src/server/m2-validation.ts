import { z } from "zod";
import { ensure } from "./errors.ts";
const id = z.uuid();
const revision = z.number().int().min(0);
const label = z.string().trim().min(1).max(200);
const date = z.iso.date();
const instant = z.iso.datetime({ offset: true });
const ids = z
  .array(id)
  .min(1)
  .max(30)
  .refine(
    (v) => new Set(v).size === v.length,
    "Une personne est cochée deux fois.",
  );
export const criterionSchema = z
  .object({
    code: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/),
    libelle: label,
    noteMin: z.number().finite().min(0).max(1000),
    noteMax: z.number().finite().min(0).max(1000),
    coefficient: z.number().finite().positive().max(1000),
    commentaireRequis: z.boolean(),
  })
  .strict()
  .refine(
    (v) => v.noteMax > v.noteMin,
    "La note maximum doit être plus grande que la note minimum.",
  );
const gridFields = {
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z][A-Za-z0-9_-]{0,49}$/),
  libelle: label,
  criteres: z.array(criterionSchema).max(50),
};
const uniqueCriteria = (v: { criteres: { code: string }[] }) =>
  new Set(v.criteres.map((c) => c.code)).size === v.criteres.length;
export const createGridSchema = z
  .object({ ...gridFields, sourceId: id.optional() })
  .strict()
  .refine(uniqueCriteria, "Deux critères portent le même nom.");
export const updateGridSchema = z
  .object({ ...gridFields, revision })
  .strict()
  .refine(uniqueCriteria, "Deux critères portent le même nom.");
export const sessionSchema = z
  .object({ campagneId: id, libelle: label, debuteLe: date, finitLe: date })
  .strict()
  .refine((v) => v.finitLe >= v.debuteLe, "La fin doit être après le début.");
export const updateSessionSchema = z
  .object({
    revision,
    libelle: label,
    debuteLe: date,
    finitLe: date,
    etat: z.enum(["preparation", "ouverte", "cloturee"]),
  })
  .strict()
  .refine((v) => v.finitLe >= v.debuteLe, "La fin doit être après le début.");
export const examSchema = z
  .object({
    libelle: label,
    type: z.enum(["ecrit", "oral"]),
    grilleVersionId: id.nullable(),
  })
  .strict();
export const updateExamSchema = examSchema.extend({ revision });
export const commissionSchema = z
  .object({ libelle: label, evaluateurIds: ids })
  .strict();
export const updateCommissionSchema = commissionSchema.extend({ revision });
export const slotSchema = z
  .object({ commissionId: id, lieu: label, debut: instant, fin: instant })
  .strict()
  .refine(
    (v) => new Date(v.fin) > new Date(v.debut),
    "La fin doit être après le début.",
  );
export const updateSlotSchema = z
  .object({
    revision,
    commissionId: id,
    lieu: label,
    debut: instant,
    fin: instant,
  })
  .strict()
  .refine(
    (v) => new Date(v.fin) > new Date(v.debut),
    "La fin doit être après le début.",
  );
export const assignmentSchema = z
  .object({ candidatureId: id, creneauId: id, evaluateurIds: ids })
  .strict();
export const updateAssignmentSchema = z
  .object({ revision, creneauId: id, evaluateurIds: ids })
  .strict();
export const notesSchema = z
  .object({
    revision,
    motif: z.string().trim().max(2000).default(""),
    notes: z
      .array(
        z
          .object({
            critereId: id,
            valeur: z.number().finite().nullable(),
            commentaire: z.string().max(4000).default(""),
          })
          .strict(),
      )
      .max(50),
  })
  .strict();
export const ruleSchema = z
  .object({
    nature: z.enum(["fictive", "officielle"]),
    reference: z.string().trim().min(5).max(500),
    confirmation: z.literal(true),
    algorithmeCode: z.literal("moyenne_ponderee_sur20"),
    coefficients: z.record(id, z.number().finite().positive().max(1000)),
    decimales: z.number().int().min(0).max(4),
  })
  .strict();
export type Criterion = {
  id: string;
  note_min: string | number;
  note_max: string | number;
  coefficient: string | number;
  commentaire_requis: boolean;
  libelle: string;
};
export function validateNotes(
  criteria: Criterion[],
  notes: { critereId: string; valeur: number | null; commentaire: string }[],
  complete = false,
) {
  ensure(
    new Set(notes.map((n) => n.critereId)).size === notes.length,
    422,
    "CRITERE_DOUBLE",
    "Un critère est présent plusieurs fois.",
  );
  for (const note of notes) {
    const criterion = criteria.find((c) => c.id === note.critereId);
    ensure(
      criterion,
      422,
      "CRITERE_INTERDIT",
      "Critère absent de la version de grille de cette évaluation.",
    );
    ensure(
      note.valeur === null ||
        (Number.isFinite(note.valeur) &&
          note.valeur >= Number(criterion.note_min) &&
          note.valeur <= Number(criterion.note_max)),
      422,
      "NOTE_HORS_BAREME",
      "Note hors barème : " + criterion.libelle,
    );
  }
  if (complete)
    for (const criterion of criteria) {
      const note = notes.find((n) => n.critereId === criterion.id);
      ensure(
        note && note.valeur !== null,
        422,
        "NOTES_INCOMPLETES",
        "Note manquante : " + criterion.libelle,
      );
      ensure(
        !criterion.commentaire_requis || note.commentaire.trim(),
        422,
        "COMMENTAIRE_REQUIS",
        "Commentaire obligatoire : " + criterion.libelle,
      );
    }
}
export function weightedGrade(
  criteria: Criterion[],
  notes: { critere_id: string; valeur: number | string | null }[],
) {
  let total = 0,
    weights = 0;
  for (const c of criteria) {
    const note = notes.find((n) => n.critere_id === c.id);
    if (!note || note.valeur === null) return null;
    total +=
      ((Number(note.valeur) - Number(c.note_min)) /
        (Number(c.note_max) - Number(c.note_min))) *
      20 *
      Number(c.coefficient);
    weights += Number(c.coefficient);
  }
  return weights > 0 ? total / weights : null;
}
