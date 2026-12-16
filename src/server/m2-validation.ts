import { z } from "zod";
import { ensure } from "./errors.ts";
const id = z.uuid();
const revision = z.number().int().min(0);
const label = z.string().trim().min(1).max(200);
const instant = z.iso.datetime({ offset: true });
export const criterionSchema = z
  .object({
    code: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/),
    libelle: label,
    // Grille en points : chaque critère va de 0 à son maximum, sans coefficient.
    noteMin: z.number().finite().min(0).max(1000).default(0),
    noteMax: z.number().finite().min(0).max(1000),
    coefficient: z.number().finite().positive().max(1000).default(1),
    commentaireRequis: z.boolean().default(false),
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
export const updateSessionSchema = z
  .object({
    revision,
    libelle: label,
    etat: z.enum(["preparation", "ouverte", "cloturee"]),
  })
  .strict();
/** Horaire de l’écrit : salle, début, fin et évaluateur de l’épreuve écrite. */
export const writtenSlotSchema = z
  .object({
    revision: revision.optional(),
    correcteurId: id,
    lieu: label,
    debut: instant,
    fin: instant,
  })
  .strict()
  .refine(
    (v) => new Date(v.fin) > new Date(v.debut),
    "L’heure de fin doit être après l’heure de début.",
  );
export const enrollSchema = z
  .object({ creneauId: id, candidatureIds: z.array(id).min(1).max(3000) })
  .strict();
export const commissionSchema = z
  .object({
    libelle: label,
    presidentId: id,
    // Autres membres du jury (le président est ajouté automatiquement).
    evaluateurIds: z.array(id).max(30).default([]),
  })
  .strict();
export const updateCommissionSchema = commissionSchema.extend({ revision });
export const repartitionSchema = z
  .object({ nombre: z.number().int().min(1).max(26) })
  .strict();
export const moveSchema = z
  .object({ candidatureId: id, commissionId: id })
  .strict();
/** Oral d’un jury : début, salle et durée de passage de chaque candidat (minutes). */
/** Pause facultative (déjeuner…) : aucun entretien ne la chevauche. */
export const oralPlanSchema = z
  .object({
    lieu: label,
    debut: instant,
    duree: z.number().int().min(5).max(240),
    pauseDebut: instant.optional(),
    pauseFin: instant.optional(),
  })
  .strict()
  .refine((x) => !x.pauseDebut === !x.pauseFin, {
    message: "Indiquez le début et la fin de la pause, ou aucun des deux.",
    path: ["pauseFin"],
  })
  .refine(
    (x) =>
      !x.pauseDebut ||
      !x.pauseFin ||
      (Date.parse(x.pauseFin) > Date.parse(x.pauseDebut) &&
        Date.parse(x.pauseFin) - Date.parse(x.pauseDebut) <= 4 * 3600000),
    { message: "La pause doit finir après son début, et durer 4 heures au plus.", path: ["pauseFin"] },
  );
export const updateAssignmentSchema = z
  .object({ revision, creneauId: id })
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
    coefficients: z.record(id, z.number().finite().positive().max(1000)),
    decimales: z.number().int().min(0).max(4),
    /** Note finale à partir de laquelle un candidat est proposé à l’admission. */
    seuil: z.number().finite().min(0).max(20).nullable(),
  })
  .strict();
/** Règle par défaut d’une session : écrit × 1, oral × 1, deux décimales, sans seuil. */
export const DEFAULT_RULE = { decimales: 2, seuil: null as number | null };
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
      // « Commentaire conseillé » (commentaire_requis) n’empêche plus la validation :
      // tous les commentaires sont facultatifs.
    }
}
/**
 * Note d’une évaluation sur 20 : somme des points obtenus, ramenée sur 20 si le
 * barème total n’est pas 20 (anciennes grilles). Avec une grille de l’oral dont
 * les points font 20 (ex. 5 + 6 + 9), la note est exactement la somme.
 */
export function weightedGrade(
  criteria: Criterion[],
  notes: { critere_id: string; valeur: number | string | null }[],
) {
  let points = 0,
    scale = 0;
  for (const c of criteria) {
    const note = notes.find((n) => n.critere_id === c.id);
    if (!note || note.valeur === null) return null;
    points += Number(note.valeur) - Number(c.note_min);
    scale += Number(c.note_max) - Number(c.note_min);
  }
  return scale > 0 ? (points / scale) * 20 : null;
}
