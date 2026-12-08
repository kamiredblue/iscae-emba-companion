/**
 * Contrôles de saisie du dossier M1, partagés par la page (aide immédiate sous le
 * champ) et par le serveur (contrôle qui fait foi, y compris pour l’assistant).
 * Chaque règle vient des options de la version du formulaire :
 * - `format` : « telephone » (8 à 15 chiffres) ou « nom » (lettres seulement) ;
 * - `dates` : bornes d’une date, fixes ou relatives à aujourd’hui (« aujourdhui-18a ») ;
 * - `anneeMax` : année maximale relative à l’année en cours (0 = cette année) ;
 * - `coherenceNaissance` : écart minimal avec l’année de naissance ;
 * - `apres` (rubrique répétable) : « Année de fin » pas avant « Année de début » ;
 * - `minLength` : longueur minimale, vérifiée seulement au dépôt.
 * Les seuils retenus pour la campagne fictive restent à valider par l’ISCAE.
 */
import type { GroupField, Question } from "./m1-types.ts";

type Q = Pick<Question, "code" | "libelle" | "type" | "options">;
type Answers = Record<string, unknown>;
type Naissance = NonNullable<Question["options"]["coherenceNaissance"]>;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const filled = (v: unknown) => v !== undefined && v !== null && v !== "";

/** Date du jour au Maroc (AAAA-MM-JJ), la même côté page et côté serveur. */
export function todayIso(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export const currentYear = (today: string) => Number(today.slice(0, 4));

/** « 2008-03-14 » → « 14/03/2008 ». */
export const frenchDate = (iso: string) => iso.split("-").reverse().join("/");

const RELATIVE = /^aujourdhui(?:([+-])(\d{1,3})([ajm]))?$/;
/**
 * Borne de date : une date fixe (AAAA-MM-JJ) ou « aujourdhui », éventuellement
 * décalée en années (a), mois (m) ou jours (j) : « aujourdhui-18a ».
 */
export function resolveDate(spec: string, today: string) {
  if (ISO.test(spec)) return spec;
  const m = RELATIVE.exec(spec);
  if (!m) return null;
  const [y, mo, d] = today.split("-").map(Number);
  const n = m[1] ? (m[1] === "-" ? -1 : 1) * Number(m[2]) : 0;
  const date = new Date(
    Date.UTC(
      y + (m[3] === "a" ? n : 0),
      mo - 1 + (m[3] === "m" ? n : 0),
      d + (m[3] === "j" ? n : 0),
    ),
  );
  return date.toISOString().slice(0, 10);
}

/** Bornes effectives d’un champ date (pour le calendrier et le contrôle). */
export function dateBounds(q: Pick<Q, "options">, today: string) {
  const rule = q.options?.dates;
  return {
    min: rule?.min ? (resolveDate(rule.min, today) ?? undefined) : undefined,
    max: rule?.max ? (resolveDate(rule.max, today) ?? undefined) : undefined,
  };
}
/** Année maximale d’un champ nombre (« anneeMax » relatif, sinon « max »). */
export function yearMax(
  f: { max?: number; anneeMax?: number },
  today: string,
) {
  const relative =
    f.anneeMax === undefined ? undefined : currentYear(today) + f.anneeMax;
  return relative === undefined
    ? f.max
    : f.max === undefined
      ? relative
      : Math.min(relative, f.max);
}

const PHONE = /^\+?[\d\s.\-()]+$/;
export function phoneProblem(value: string) {
  const s = value.trim();
  if (!PHONE.test(s))
    return "écrivez seulement des chiffres, avec « + » au début pour un numéro international. Exemple : 06 12 34 56 78 ou +212 6 12 34 56 78.";
  const digits = s.replace(/\D/g, "").length;
  if (digits < 8 || digits > 15)
    return "un numéro de téléphone compte entre 8 et 15 chiffres. Exemple : 06 12 34 56 78.";
  return null;
}
const NAME = /^[\p{L}\p{M}]+(?:[ '’.-]+[\p{L}\p{M}]+)*\.?$/u;
export function nameProblem(value: string) {
  return NAME.test(value.trim())
    ? null
    : "écrivez seulement des lettres (espaces, tirets et apostrophes acceptés), sans chiffres ni symboles.";
}

const asNumber = (v: unknown) => {
  const n = typeof v === "string" && v.trim() ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};
function dateProblem(q: Pick<Q, "options">, value: string, today: string) {
  const rule = q.options?.dates;
  if (!rule || !ISO.test(value)) return null;
  const { min, max } = dateBounds(q, today);
  if (min && value < min)
    return rule.messageMin ?? "la date doit être au plus tôt le " + frenchDate(min) + ".";
  if (max && value > max)
    return rule.messageMax ?? "la date doit être au plus tard le " + frenchDate(max) + ".";
  return null;
}
function yearProblem(
  f: { max?: number; anneeMax?: number },
  value: unknown,
  today: string,
) {
  const n = asNumber(value);
  const max = yearMax(f, today);
  if (n === null || f.anneeMax === undefined || max === undefined || n <= max)
    return null;
  return f.anneeMax === 0
    ? "l’année ne peut pas être dans le futur (" + max + " au plus tard)."
    : "l’année ne peut pas dépasser " + max + ".";
}

/** Date de naissance enregistrée ou saisie, si elle est complète. */
function birthOf(answers: Answers, rule: Naissance) {
  const v = answers[rule.question];
  return typeof v === "string" && ISO.test(v) ? v : null;
}
const ageAt = (birth: string, today: string) => {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
};
function birthProblem(
  rule: Naissance | undefined,
  value: unknown,
  answers: Answers,
  today: string,
) {
  const n = asNumber(value);
  const birth = rule && birthOf(answers, rule);
  if (!rule || !birth || n === null) return null;
  const born = Number(birth.slice(0, 4));
  if (rule.sens === "duree") {
    const age = ageAt(birth, today);
    return n > age - rule.ecart
      ? n +
          " ans ne sont pas possibles avec votre date de naissance (" +
          frenchDate(birth) +
          ", " +
          age +
          " ans) : vérifiez l’une ou l’autre."
      : null;
  }
  return n < born + rule.ecart
    ? n +
        " n’est pas cohérent avec votre date de naissance (" +
        frenchDate(birth) +
        ") : vérifiez l’une ou l’autre."
    : null;
}

const groupItems = (value: unknown) =>
  Array.isArray(value)
    ? (value.filter((v) => v && typeof v === "object") as Answers[])
    : [];
function itemLabel(q: Q, index: number) {
  return (q.options?.element || "Élément") + " " + (index + 1);
}
function groupFieldProblem(
  f: GroupField,
  item: Answers,
  fields: GroupField[],
  today: string,
) {
  const v = item[f.code];
  if (!filled(v)) return null;
  if (f.type === "nombre") {
    const year = yearProblem(f, v, today);
    if (year) return year;
  }
  if (f.apres) {
    const other = fields.find((x) => x.code === f.apres);
    const a = asNumber(item[f.apres]);
    const b = asNumber(v);
    const da = typeof item[f.apres] === "string" ? item[f.apres] : null;
    const before =
      a !== null && b !== null
        ? b < a
        : f.type === "date" && typeof v === "string" && da
          ? v < (da as string)
          : false;
    if (before)
      return (
        "« " +
        f.libelle +
        " » ne peut pas être avant « " +
        (other?.libelle ?? f.apres) +
        " »."
      );
  }
  return null;
}

/**
 * Problème d’une réponse prise seule (format, bornes, année maximale, ordre dans
 * un élément répétable), ou null. `final` : contrôles du dépôt (longueur minimale).
 */
export function fieldProblem(
  q: Q,
  value: unknown,
  today = todayIso(),
  final = false,
): string | null {
  if (!filled(value)) return null;
  const o = q.options || {};
  if (q.type === "texte" && typeof value === "string") {
    if (o.format === "telephone") return phoneProblem(value);
    if (o.format === "nom") return nameProblem(value);
    if (final && o.minLength && value.trim().length < o.minLength)
      return (
        "écrivez au moins " +
        o.minLength +
        " caractères (actuellement " +
        value.trim().length +
        ")."
      );
  }
  if (q.type === "date" && typeof value === "string")
    return dateProblem(q, value, today);
  if (q.type === "nombre") return yearProblem(o, value, today);
  if (q.type === "groupe" && o.champs?.length) {
    const fields = o.champs;
    const items = groupItems(value);
    for (const [i, item] of items.entries())
      for (const f of fields) {
        const problem = groupFieldProblem(f, item, fields, today);
        if (problem) return itemLabel(q, i) + " : " + problem;
      }
  }
  return null;
}

/** Questions dont la cohérence dépend d’une autre réponse (date de naissance). */
export function coherenceSources(q: Q) {
  const refs = new Set<string>();
  if (q.options?.coherenceNaissance) refs.add(q.options.coherenceNaissance.question);
  for (const f of q.options?.champs ?? [])
    if (f.coherenceNaissance) refs.add(f.coherenceNaissance.question);
  return [...refs];
}

/** Problème de cohérence avec la date de naissance, d’après toutes les réponses. */
export function coherenceProblem(
  q: Q,
  answers: Answers,
  today = todayIso(),
): string | null {
  const value = answers[q.code];
  if (!filled(value)) return null;
  if (q.options?.coherenceNaissance)
    return birthProblem(q.options.coherenceNaissance, value, answers, today);
  if (q.type === "groupe")
    for (const [i, item] of groupItems(value).entries())
      for (const f of q.options?.champs ?? []) {
        const problem = birthProblem(f.coherenceNaissance, item[f.code], answers, today);
        if (problem) return itemLabel(q, i) + ", « " + f.libelle + " » : " + problem;
      }
  return null;
}

/** Problème affiché sous un champ de la page, ou null. */
export function problemOf(
  q: Q,
  value: unknown,
  answers: Answers = {},
  today = todayIso(),
  final = false,
) {
  return (
    fieldProblem(q, value, today, final) ??
    coherenceProblem(q, { ...answers, [q.code]: value }, today)
  );
}

/** Toutes les réponses à corriger avant le dépôt (récapitulatif). */
export function problemsOf(
  questions: Q[],
  answers: Answers,
  today = todayIso(),
) {
  return questions.flatMap((q) => {
    const message = problemOf(q, answers[q.code], answers, today, true);
    return message ? [{ code: q.code, libelle: q.libelle, message }] : [];
  });
}
