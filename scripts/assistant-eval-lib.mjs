/** Outils communs aux bancs d’essai de l’assistant (comparaison tolérante des valeurs). */
export const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’'‘]/g, " ")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
const words = (s) =>
  norm(s)
    .split(" ")
    .filter((t) => t.length >= 2);
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return d[a.length][b.length];
}
/** Deux mots se valent : identiques, abréviation l’un de l’autre, ou une faute de frappe d’écart. */
const close = (x, list) =>
  list.some(
    (y) =>
      y === x ||
      (x.length >= 3 &&
        y.length >= 3 &&
        (y.startsWith(x) || x.startsWith(y))) ||
      (x.length >= 5 &&
        y.length >= 5 &&
        distance(x, y) <= (x.length >= 9 ? 2 : 1)),
  );
function sameOne(expected, got) {
  if (got === undefined || got === null || got === "") return false;
  if (typeof expected === "number") return Number(got) === expected;
  if (/^\d{4}-\d{2}-\d{2}$/.test(expected)) return String(got) === expected;
  const a = norm(expected),
    b = norm(got);
  if (a === b || a.replace(/ /g, "") === b.replace(/ /g, "")) return true;
  const ta = words(expected),
    tb = words(got);
  return (
    ta.filter((t) => close(t, tb)).length / (ta.length || 1) >= 0.75 &&
    tb.filter((t) => close(t, ta)).length / (tb.length || 1) >= 0.6
  );
}
/** La valeur attendue peut être une liste de formes acceptées. */
export const same = (expected, got) =>
  [expected].flat().some((e) => sameOne(e, got));
export const show = (v) =>
  Array.isArray(v)
    ? v.map((x) => "« " + x + " »").join(" ou ")
    : "« " + v + " »";
export const present = (v) => v !== undefined && v !== null && v !== "";
export const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
export const p95 = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] : 0;
};
/** Une réponse est-elle rédigée en français ou en anglais ? */
export function answerLanguage(text) {
  const t = " " + norm(text) + " ";
  const count = (list) => list.filter((w) => t.includes(" " + w + " ")).length;
  const fr = count([
    "le",
    "la",
    "les",
    "des",
    "est",
    "sont",
    "vous",
    "votre",
    "pour",
    "dans",
    "et",
    "du",
    "un",
    "une",
  ]);
  const en = count([
    "the",
    "is",
    "are",
    "you",
    "your",
    "for",
    "in",
    "of",
    "and",
    "a",
    "to",
    "be",
  ]);
  return fr >= en ? "fr" : "en";
}
