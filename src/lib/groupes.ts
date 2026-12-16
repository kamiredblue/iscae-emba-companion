/**
 * Rubriques répétables (« autres formations », « autres expériences ») décrites en
 * texte libre dans la conversation. En mode IA, le modèle local lit la liste ; cette
 * lecture par règles sert en mode démonstration et quand le modèle ne répond pas.
 * Dans tous les cas, le serveur valide chaque élément avec les règles du formulaire.
 */
import type { GroupField } from "./m1-types.ts";

export type GroupItem = Record<string, string | number | null>;

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const filled = (v: unknown) => v !== undefined && v !== null && v !== "";

const YEAR = /\b(19[5-9]\d|20\d{2})\b/g;
const PRESENT =
  "aujourd['’ ]?hui|pr[ée]sent|actuellement|en cours|ce jour|maintenant|now|today";
const RANGE = new RegExp(
  `(?:\\b(?:de|du|entre|from)\\s+)?\\b(19[5-9]\\d|20\\d{2})\\s*(?:-|–|—|/|à|a|au|et|jusqu['’]?(?:en|à|a)|to)\\s*(19[5-9]\\d|20\\d{2}|${PRESENT})\\b`,
  "i",
);
const SINCE = /\b(?:depuis|since)\s+(?:[a-zéû]+\s+)?(19[5-9]\d|20\d{2})\b/i;
const ONE_YEAR = /\b(?:en|in|année|annee)?\s*(19[5-9]\d|20\d{2})\b/gi;

/** Débuts de phrase sans contenu : « j’ai aussi fait un », « avant, j’étais »… */
const LEAD =
  /^(?:(?:et|ensuite|puis|avant(?:\s+(?:ça|cela|ca))?|après|apres|aussi|également|egalement|sinon|enfin|oui|alors|bon)\s*,?\s+)*(?:j['’]\s*ai\s+(?:aussi\s+|également\s+|egalement\s+|ensuite\s+|d['’]abord\s+)?(?:fait|suivi|obtenu|eu|passé|passe|décroché|decroche|réussi|reussi|travaillé|travaille|été|ete|occupé|occupe)\s+|j['’]\s*(?:étais|etais)\s+|je\s+(?:suis|fus|travaillais)\s+|j['’]\s*ai\s+)?(?:(?:comme|en tant que|au poste de|le poste de|un poste de|poste de)\s+)?(?:(?:un|une|le|la|l['’]|des|mon|ma)\s+)?/i;

const tidy = (s: string) =>
  s
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:.·*–—-]+|[\s,;:.·*–—-]+$/g, "")
    .trim();
const article = (s: string) => tidy(s.replace(/^(?:l['’]|la\s+|le\s+|les\s+|chez\s+)/i, ""));

/** Découpe le message en éléments : lignes, phrases, « ; », « puis », « et un… ». */
export function chunks(text: string) {
  return text
    .split(
      /\n|;|•|\.(?=\s|$)|\s+puis\s+|,?\s+et\s+(?=(?:un|une|des|j['’]ai|ensuite|avant|après|apres)\b)|,\s*(?=(?:un|une|des|ensuite|avant|après|apres|puis|j['’]ai)\b)/i,
    )
    .map((s) => (s ?? "").trim())
    .filter((s) => s.length >= 3);
}

/** Sépare « intitulé » et « établissement / employeur » : « X chez Y », « X à Y », « X - Y ». */
function split(rest: string) {
  const parts = rest
    .split(
      /\s+(?:chez|at|auprès de|aupres de|au sein de|à|a|au|aux|pour)\s+(?=\p{Lu}|l['’]|la\s|le\s|les\s|\d)|\s+[-–—|@]\s+|,\s+/u,
    )
    .map(tidy)
    .filter(Boolean);
  return { first: parts[0] ?? "", second: parts[1] ? article(parts[1]) : "" };
}

const isYearsOnly = (s: string) => !/\p{L}{2,}/u.test(s);

/** Élément d’une rubrique « formations » : intitulé, établissement, année. */
function formation(chunk: string, fields: GroupField[]): GroupItem | null {
  const years = chunk.match(YEAR) ?? [];
  const rest = tidy(chunk.replace(RANGE, " ").replace(ONE_YEAR, " ")).replace(LEAD, "");
  if (isYearsOnly(rest)) return null;
  const { first, second } = split(rest);
  const intitule = tidy(first.replace(LEAD, ""));
  if (intitule.length < 3) return null;
  const item: GroupItem = {};
  fields
    .filter((f) => f.type !== "nombre")
    .forEach((f, i) => {
      item[f.code] = i === 0 ? intitule.slice(0, 120) : i === 1 && second ? second.slice(0, 120) : null;
    });
  // L’année d’obtention : la dernière citée (« de 2019 à 2021 » → 2021).
  fields
    .filter((f) => f.type === "nombre")
    .forEach((f, i) => {
      item[f.code] = i === 0 && years.length ? Number(years[years.length - 1]) : null;
    });
  return item;
}

/** Élément d’une rubrique « expériences » : poste, employeur, début, fin. */
function experience(chunk: string, fields: GroupField[]): GroupItem | null {
  let debut: number | null = null;
  let fin: number | null = null;
  let rest = chunk;
  const range = chunk.match(RANGE);
  const since = !range && chunk.match(SINCE);
  if (range) {
    debut = Number(range[1]);
    fin = /^\d{4}$/.test(range[2]) ? Number(range[2]) : null;
    rest = chunk.replace(range[0], " ");
  } else if (since) {
    debut = Number(since[1]);
    rest = chunk.replace(since[0], " ");
  } else {
    const years = chunk.match(YEAR) ?? [];
    if (years.length === 1) debut = fin = Number(years[0]);
    rest = chunk.replace(ONE_YEAR, " ");
  }
  rest = tidy(rest.replace(/\b(?:pendant|durant|for)\s+\d+\s+(?:ans?|années?|annees?|mois|years?|months?)\b/gi, " ")).replace(LEAD, "");
  if (isYearsOnly(rest)) return null;
  const { first, second } = split(rest);
  const poste = tidy(first.replace(LEAD, ""));
  if (poste.length < 2) return null;
  const texts = fields.filter((f) => f.type !== "nombre");
  const numbers = fields.filter((f) => f.type === "nombre");
  const item: GroupItem = {};
  texts.forEach((f, i) => {
    item[f.code] = i === 0 ? poste.slice(0, 120) : i === 1 && second ? second.slice(0, 120) : null;
  });
  numbers.forEach((f, i) => {
    item[f.code] = i === 0 ? debut : i === 1 ? fin : null;
  });
  return item;
}

/** Rubrique d’expériences : deux années (début, fin) parmi ses champs. */
export const isJobGroup = (fields: GroupField[]) =>
  fields.filter((f) => f.type === "nombre").length >= 2;

/** Éléments lus dans le message, sans modèle. */
export function groupItems(fields: GroupField[], text: string): GroupItem[] {
  const read = isJobGroup(fields) ? experience : formation;
  return chunks(text)
    .map((c) => read(c, fields))
    .filter((item): item is GroupItem => !!item);
}

/** Résumé d’un élément pour le reçu : « Chef de projet · Lydec · 2012–2016 ». */
export function itemSummary(fields: GroupField[], item: Record<string, unknown>) {
  const texts = fields
    .filter((f) => f.type !== "nombre" && filled(item[f.code]))
    .map((f) => String(item[f.code]));
  const numbers = fields.filter((f) => f.type === "nombre");
  let years = "";
  if (numbers.length >= 2 && filled(item[numbers[0].code])) {
    const end = item[numbers[1].code];
    years =
      String(item[numbers[0].code]) +
      (end === item[numbers[0].code]
        ? ""
        : "–" + (filled(end) ? String(end) : (numbers[1].siVide ?? "…")));
  } else
    years = numbers
      .map((f) => item[f.code])
      .filter(filled)
      .join(" ");
  return [...texts, years].filter(Boolean).join(" · ");
}

/** Même élément déjà présent (comparaison sans accents ni casse des textes). */
export const itemKey = (fields: GroupField[], item: Record<string, unknown>) =>
  plain(
    fields
      .filter((f) => f.type !== "nombre")
      .map((f) => String(item[f.code] ?? ""))
      .join(" "),
  )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
