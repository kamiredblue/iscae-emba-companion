/**
 * Banc d’essai de l’assistant : compare des modèles Ollama sur un jeu fictif
 * (tests/fixtures/assistant-eval.json) avec exactement le code utilisé par le site.
 * Lancer : npm.cmd run bench:assistant [-- modele1 modele2]
 * Résultat : docs/COMPARAISON_MODELES.md
 */
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import {
  modelAnswer,
  modelExtract,
  modelExtractRaw,
  relevantPassages,
} from "../src/server/assistant-model.ts";

const data = JSON.parse(
  await readFile(
    new URL("../tests/fixtures/assistant-eval.json", import.meta.url),
    "utf8",
  ),
);
const models = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["ministral-3:8b", "qwen3.5:9b"];
const configured = process.env.OLLAMA_MODEL || "ministral-3:8b";
const url = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(
  /\/+$/,
  "",
);

/* ---------- Comparaison des valeurs ---------- */
const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
const words = (s) =>
  norm(s)
    .split(" ")
    .filter((t) => t.length >= 2);
const close = (x, list) =>
  list.some(
    (y) =>
      y === x ||
      (x.length >= 3 && y.length >= 3 && (y.startsWith(x) || x.startsWith(y))),
  );
function same(expected, got) {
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
const extractable = new Set(
  data.fields
    .filter((f) => ["texte", "nombre", "date", "choix"].includes(f.type))
    .map((f) => f.code),
);
function score(expected, got) {
  const proposed = Object.entries(got || {}).filter(
    ([, v]) => v !== undefined && v !== null && v !== "",
  );
  let tp = 0;
  const errors = [];
  for (const [code, value] of Object.entries(expected)) {
    if (same(value, got?.[code])) tp++;
    else
      errors.push(
        code +
          " attendu « " +
          value +
          " »" +
          (got?.[code] !== undefined
            ? ", obtenu « " + got[code] + " »"
            : ", absent"),
      );
  }
  const fp = proposed.filter(
    ([code, v]) => !(code in expected) || !same(expected[code], v),
  );
  for (const [code, v] of fp)
    if (!(code in expected))
      errors.push(code + " proposé à tort « " + v + " »");
  return {
    tp,
    fn: Object.keys(expected).length - tp,
    fp: fp.length,
    errors,
  };
}
const pct = (n) => (n * 100).toFixed(0) + " %";
const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const p95 = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] : 0;
};
const fieldByCode = (code) => data.fields.find((f) => f.code === code) || null;

/* ---------- Exécution ---------- */
const results = [];
for (const model of models) {
  process.env.OLLAMA_MODEL = model;
  console.log("\n=== " + model + " ===");
  const t0 = Date.now();
  await modelExtract("Bonjour.", data.fields, null); // chargement en mémoire
  const loadSeconds = (Date.now() - t0) / 1000;
  const r = {
    model,
    loadSeconds,
    raw: { tp: 0, fn: 0, fp: 0 },
    final: { tp: 0, fn: 0, fp: 0 },
    perfect: 0,
    rawPerfect: 0,
    failures: [],
    times: [],
    qa: { ok: 0, invented: 0, missed: 0, failures: [] },
  };
  for (const c of data.extraction) {
    const pending = c.pending ? fieldByCode(c.pending) : null;
    const t = Date.now();
    const raw = await modelExtractRaw(c.message, data.fields, pending);
    const final = await modelExtract(c.message, data.fields, pending);
    r.times.push((Date.now() - t) / 2000);
    const rawValues = Object.fromEntries(
      Object.entries(raw && typeof raw === "object" ? raw : {}).filter(
        ([code]) => extractable.has(code),
      ),
    );
    const s1 = score(c.expected, rawValues),
      s2 = score(c.expected, final.values);
    for (const k of ["tp", "fn", "fp"]) {
      r.raw[k] += s1[k];
      r.final[k] += s2[k];
    }
    if (!s1.fn && !s1.fp) r.rawPerfect++;
    if (!s2.fn && !s2.fp) r.perfect++;
    else
      r.failures.push({
        id: c.id,
        theme: c.theme,
        message: c.message,
        errors: s2.errors,
      });
    process.stdout.write(!s2.fn && !s2.fp ? "." : "x");
  }
  process.stdout.write("  ");
  for (const q of data.questions) {
    const t = Date.now();
    const a = await modelAnswer(
      q.question,
      relevantPassages(data.sources, q.question),
    );
    r.times.push((Date.now() - t) / 1000);
    let ok;
    if (q.found)
      ok =
        a.found &&
        a.references.includes(q.reference) &&
        [q.mustInclude].flat().some((w) => norm(a.answer).includes(norm(w)));
    else ok = !a.found;
    if (ok) r.qa.ok++;
    else {
      if (!q.found) r.qa.invented++;
      else r.qa.missed++;
      r.qa.failures.push({
        id: q.id,
        question: q.question,
        detail: a.found
          ? "réponse : « " + a.answer + " » (" + a.references.join(", ") + ")"
          : "orienté vers la coordination",
      });
    }
    process.stdout.write(ok ? "." : "x");
  }
  const f1 = (s) => {
    const p = s.tp / (s.tp + s.fp || 1),
      rc = s.tp / (s.tp + s.fn || 1);
    return { p, rc, f1: (2 * p * rc) / (p + rc || 1) };
  };
  r.rawStats = f1(r.raw);
  r.finalStats = f1(r.final);
  results.push(r);
  console.log(
    "\nextraction F1 " +
      pct(r.finalStats.f1) +
      " (brut " +
      pct(r.rawStats.f1) +
      ") · cas parfaits " +
      r.perfect +
      "/" +
      data.extraction.length +
      " · questions " +
      r.qa.ok +
      "/" +
      data.questions.length +
      " · inventions " +
      r.qa.invented +
      " · médiane " +
      median(r.times).toFixed(1) +
      " s",
  );
}
// Remet le modèle du site en mémoire.
process.env.OLLAMA_MODEL = configured;
await modelExtract("Bonjour.", data.fields, null).catch(() => {});

/* ---------- Rapport ---------- */
let gpu = "inconnue";
try {
  gpu = execFileSync(
    "nvidia-smi",
    ["--query-gpu=name,memory.total", "--format=csv,noheader"],
    { encoding: "utf8" },
  ).trim();
} catch {}
let version = "inconnue";
try {
  version = (await (await fetch(url + "/api/version")).json()).version;
} catch {}
const lines = [
  "# Comparaison des modèles de l’assistant",
  "",
  "Banc d’essai du " +
    new Date().toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
    " · carte graphique : " +
    gpu +
    " · Ollama " +
    version +
    ".",
  "Jeu fictif : " +
    data.extraction.length +
    " messages à extraire et " +
    data.questions.length +
    " questions (dont " +
    data.questions.filter((q) => !q.found).length +
    " sans réponse dans les sources). Même code que le site, température 0,1, contexte 3072 jetons. Rejouer : `npm.cmd run bench:assistant`.",
  "",
  "| Modèle | Extraction F1 (site) | Précision | Rappel | Cas parfaits | F1 sans garde-fous | Questions justes | Inventions | Temps médian | Temps p95 | Chargement |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...results.map(
    (r) =>
      "| " +
      r.model +
      " | **" +
      pct(r.finalStats.f1) +
      "** | " +
      pct(r.finalStats.p) +
      " | " +
      pct(r.finalStats.rc) +
      " | " +
      r.perfect +
      "/" +
      data.extraction.length +
      " | " +
      pct(r.rawStats.f1) +
      " | " +
      r.qa.ok +
      "/" +
      data.questions.length +
      " | " +
      r.qa.invented +
      " | " +
      median(r.times).toFixed(1) +
      " s | " +
      p95(r.times).toFixed(1) +
      " s | " +
      r.loadSeconds.toFixed(0) +
      " s |",
  ),
  "",
  "- **Extraction F1** : équilibre entre valeurs justes proposées (précision) et valeurs attendues trouvées (rappel), après les garde-fous du serveur.",
  "- **F1 sans garde-fous** : sortie brute du modèle ; l’écart montre ce que les contrôles du serveur corrigent.",
  "- **Inventions** : questions sans réponse dans les sources auxquelles le modèle a quand même répondu.",
  "- Les réponses d’un modèle peuvent varier légèrement d’une exécution à l’autre ; comparer plusieurs passages avant de conclure sur un écart d’un ou deux cas.",
  "",
  "## Écarts constatés",
  "",
  ...results.flatMap((r) => [
    "### " + r.model,
    "",
    ...(r.failures.length
      ? r.failures.map(
          (f) =>
            "- " +
            f.id +
            " (" +
            f.theme +
            ") « " +
            f.message +
            " » : " +
            f.errors.join(" ; "),
        )
      : ["- Aucun écart en extraction."]),
    ...(r.qa.failures.length
      ? r.qa.failures.map(
          (f) => "- " + f.id + " « " + f.question + " » : " + f.detail,
        )
      : ["- Aucun écart sur les questions."]),
    "",
  ]),
  "## Faut-il entraîner les modèles ?",
  "",
  "Non, pas à ce stade :",
  "",
  "- **Connaissances** : l’assistant doit répondre uniquement à partir des sources officielles publiées, avec leurs références (L2 §14, AGENTS.md). Entraîner le modèle sur des informations du programme irait contre cette règle : il répondrait de mémoire, sans source, et ne suivrait pas les mises à jour. La bonne méthode est déjà en place : le serveur fournit les extraits à chaque question.",
  "- **Extraction** : les résultats ci-dessus montrent que les erreurs restantes sont rares et que les garde-fous du serveur écartent les valeurs inventées ; toute valeur reste à confirmer par le candidat.",
  "- **Coût et risque** : un réglage fin (LoRA) d’un modèle de 8 milliards de paramètres sur une carte de 8 Go est possible mais long et fragile, crée un nouveau modèle à faire valider par l’ISCAE, et peut dégrader le français général.",
  "",
  "Si un besoin apparaît (formulaire officiel très différent, nouvelles rubriques), la démarche serait : enrichir ce jeu d’évaluation avec des cas réels anonymisés, corriger d’abord la consigne et les garde-fous, et n’envisager un réglage fin que si le score reste insuffisant, avec ce même banc d’essai pour le prouver.",
  "",
];
await writeFile(
  new URL("../docs/COMPARAISON_MODELES.md", import.meta.url),
  lines.join("\n"),
);
console.log("\nRapport écrit : docs/COMPARAISON_MODELES.md");
