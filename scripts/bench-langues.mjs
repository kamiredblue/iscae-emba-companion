/**
 * Test bilingue de l’assistant (français, anglais) : fautes, style SMS, abréviations,
 * diminutifs. Relève chaque erreur du modèle et distingue ce que le candidat verrait
 * réellement (après les garde-fous du serveur).
 * Lancer : npm.cmd run bench:langues [-- modele]   Rapport : docs/TEST_LANGUES.md
 */
import { readFile, writeFile } from "node:fs/promises";
import {
  extractableFields,
  modelAnswer,
  modelExtractRaw,
  ollamaModel,
  relevantPassages,
  sanitizeExtraction,
} from "../src/server/assistant-model.ts";
import {
  answerLanguage,
  median,
  norm,
  p95,
  present,
  same,
  show,
} from "./assistant-eval-lib.mjs";

if (process.argv[2]) process.env.OLLAMA_MODEL = process.argv[2];
const model = ollamaModel();
const data = JSON.parse(
  await readFile(
    new URL("../tests/fixtures/assistant-eval-langues.json", import.meta.url),
    "utf8",
  ),
);
const usable = extractableFields(data.fields);
const field = (code) => data.fields.find((f) => f.code === code) || null;
const label = (code) => field(code)?.libelle || code;
const langs = { fr: "Français", en: "Anglais" };

console.log("Modèle : " + model);
await modelExtractRaw("Bonjour.", usable, null); // chargement en mémoire
const extraction = [];
for (const c of data.extraction) {
  const pending = c.pending ? field(c.pending) : null;
  const t = Date.now();
  let raw = await modelExtractRaw(c.message, usable, pending);
  const seconds = (Date.now() - t) / 1000;
  if (!raw || typeof raw !== "object") raw = {};
  // Même traitement que le site, appliqué à la même réponse du modèle.
  const final = sanitizeExtraction(
    c.message,
    usable,
    raw,
    pending?.code,
  ).values;
  const rawValues = Object.fromEntries(
    Object.entries(raw).filter(
      ([code, v]) => usable.some((f) => f.code === code) && present(v),
    ),
  );
  const issues = [];
  for (const [code, expected] of Object.entries(c.expected)) {
    const rawOk = same(expected, rawValues[code]),
      finalOk = same(expected, final[code]);
    if (rawOk && finalOk) continue;
    issues.push({
      code,
      kind: rawOk
        ? "garde-fou"
        : finalOk
          ? "rattrapée"
          : present(final[code])
            ? "visible"
            : present(rawValues[code])
              ? "rattrapée-oubli"
              : "oubli",
      text:
        label(code) +
        " : attendu " +
        show(expected) +
        ", modèle " +
        (present(rawValues[code]) ? show(rawValues[code]) : "rien") +
        ", affiché " +
        (present(final[code]) ? show(final[code]) : "rien"),
    });
  }
  for (const code of Object.keys({ ...rawValues, ...final })) {
    if (code in c.expected || (c.optional || []).includes(code)) continue;
    issues.push({
      code,
      kind: present(final[code]) ? "visible" : "rattrapée",
      text:
        label(code) +
        " proposé à tort : modèle " +
        show(rawValues[code] ?? "rien") +
        ", affiché " +
        (present(final[code]) ? show(final[code]) : "rien (écarté)"),
    });
  }
  extraction.push({ ...c, issues, seconds });
  process.stdout.write(
    issues.some((i) => i.kind !== "rattrapée")
      ? "x"
      : issues.length
        ? "r"
        : ".",
  );
}
process.stdout.write("  ");
const questions = [];
for (const q of data.questions) {
  const t = Date.now();
  const a = await modelAnswer(
    q.question,
    relevantPassages(data.sources, q.question),
  );
  const seconds = (Date.now() - t) / 1000;
  let kind = "ok";
  if (q.found) {
    if (!a.found) kind = "refus à tort";
    else if (!a.references.includes(q.reference)) kind = "mauvaise source";
    else if (
      ![q.mustInclude].flat().some((w) => norm(a.answer).includes(norm(w)))
    )
      kind = "réponse incomplète";
  } else if (a.found) kind = "invention";
  const language = a.found ? answerLanguage(a.answer) : null;
  questions.push({ ...q, kind, answer: a, seconds, language });
  process.stdout.write(kind === "ok" ? "." : "x");
}
console.log();

/* ---------- Rapport ---------- */
const by = (list, lang) => list.filter((x) => x.langue === lang);
const visible = (c) =>
  c.issues.some((i) => ["visible", "garde-fou"].includes(i.kind));
const forgotten = (c) =>
  !visible(c) &&
  c.issues.some((i) => ["oubli", "rattrapée-oubli"].includes(i.kind));
const rows = Object.entries(langs).map(([lang, name]) => {
  const ex = by(extraction, lang),
    qs = by(questions, lang);
  const modelPerfect = ex.filter((c) => !c.issues.length).length;
  const shownPerfect = ex.filter((c) => !visible(c) && !forgotten(c)).length;
  const times = [...ex, ...qs].map((x) => x.seconds);
  return (
    "| " +
    name +
    " | " +
    modelPerfect +
    "/" +
    ex.length +
    " | " +
    shownPerfect +
    "/" +
    ex.length +
    " | " +
    ex.filter(visible).length +
    " | " +
    ex.filter(forgotten).length +
    " | " +
    qs.filter((q) => q.kind === "ok").length +
    "/" +
    qs.length +
    " | " +
    qs.filter((q) => q.kind === "invention").length +
    " | " +
    (lang === "en"
      ? qs.filter((q) => q.language === "fr").length + " en français"
      : "—") +
    " | " +
    median(times).toFixed(1) +
    " s / " +
    p95(times).toFixed(1) +
    " s |"
  );
});
const section = (title, items) =>
  items.length ? ["### " + title, "", ...items, ""] : [];
const caseLine = (c, kinds) =>
  "- **" +
  c.id +
  "** (" +
  c.theme +
  ") « " +
  c.message +
  " » — " +
  c.issues
    .filter((i) => kinds.includes(i.kind))
    .map((i) => i.text)
    .join(" ; ");
const pick = (kinds) =>
  extraction.filter((c) => c.issues.some((i) => kinds.includes(i.kind)));
const qLine = (q) =>
  "- **" +
  q.id +
  "** « " +
  q.question +
  " » — " +
  q.kind +
  (q.answer.found
    ? " : « " + q.answer.answer + " » (" + q.answer.references.join(", ") + ")"
    : " (orienté vers la coordination)");
const lines = [
  "# Test bilingue de l’assistant · " + model,
  "",
  "Test du " +
    new Date().toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
    " sur " +
    data.extraction.length +
    " messages à extraire et " +
    data.questions.length +
    " questions, moitié en français, moitié en anglais : fautes d’orthographe, style SMS, abréviations (DAF, DRH, M2, bac+5, CFO, VP, « mgr », « yrs »), diminutifs (Simo, Fati, Kader, Mo, Liz), ambiguïtés et messages piégés. Données fictives. Rejouer : `npm.cmd run bench:langues`.",
  "",
  "| Langue | Extraction parfaite (modèle seul) | Extraction parfaite (affichée au candidat) | Erreurs visibles | Oublis | Questions justes | Inventions | Réponses en français à une question anglaise | Temps médian / p95 |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...rows,
  "",
  "- **Erreur visible** : une valeur fausse, ou proposée à tort, apparaît dans les propositions du candidat (qui doit encore la confirmer).",
  "- **Oubli** : une information présente dans le message n’est pas proposée ; le candidat la saisit dans le formulaire.",
  "- **Rattrapée** : le modèle s’est trompé, mais les garde-fous du serveur ont écarté la valeur.",
  "",
  "## Toutes les erreurs relevées",
  "",
  ...section(
    "Erreurs visibles par le candidat (modèle non rattrapé)",
    pick(["visible"]).map((c) => caseLine(c, ["visible"])),
  ),
  ...section(
    "Erreurs causées par un garde-fou trop strict (le modèle avait juste)",
    pick(["garde-fou"]).map((c) => caseLine(c, ["garde-fou"])),
  ),
  ...section(
    "Oublis du modèle",
    pick(["oubli"]).map((c) => caseLine(c, ["oubli"])),
  ),
  ...section(
    "Erreurs du modèle rattrapées par les garde-fous (invisibles pour le candidat)",
    pick(["rattrapée", "rattrapée-oubli"]).map((c) =>
      caseLine(c, ["rattrapée", "rattrapée-oubli"]),
    ),
  ),
  ...section("Questions", questions.filter((q) => q.kind !== "ok").map(qLine)),
  ...section(
    "Langue des réponses",
    questions
      .filter((q) => q.langue === "en" && q.language === "fr")
      .map(
        (q) =>
          "- **" +
          q.id +
          "** « " +
          q.question +
          " » : réponse en français (« " +
          q.answer.answer +
          " »)",
      ),
  ),
];
await writeFile(
  new URL("../docs/TEST_LANGUES.md", import.meta.url),
  lines.join("\n") + "\n",
);
console.log(rows.join("\n"));
console.log("Rapport écrit : docs/TEST_LANGUES.md");
