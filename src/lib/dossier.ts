/**
 * Règles d’affichage du dossier M1 partagées par la page et le serveur : pièce
 * d’identité (libellé selon le type, numéro normalisé, clé d’unicité), alertes
 * (expérience inférieure au minimum), titres du récapitulatif et rangement d’un
 * fichier dans la bonne catégorie de pièce.
 */
import type { Question } from "./m1-types.ts";

type Q = Pick<Question, "code" | "libelle" | "type" | "obligatoire" | "options"> & {
  rubrique?: string;
};

/** « ab-123 456 » → « AB123456 ». */
export const normalizeIdentifier = (value: string) =>
  value
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s.\-_/]/g, "");
/** Numéro de pièce d’identité accepté : 4 à 20 lettres ou chiffres. */
export const IDENTIFIER = /^[A-Z0-9]{4,20}$/;

export const isEmptyAnswer = (v: unknown) =>
  v === undefined ||
  v === null ||
  v === "" ||
  (Array.isArray(v) && v.length === 0);

/** Libellé d’une question selon les autres réponses (« Numéro de passeport »). */
export function labelFor(q: Q, answers: Record<string, unknown> = {}) {
  const rule = q.options?.libelleSelon;
  const v = rule ? answers[rule.question] : undefined;
  return (typeof v === "string" && rule?.valeurs[v]) || q.libelle;
}

/** Avertissement d’une réponse (par exemple moins de 5 ans d’expérience), ou null. */
export function alertFor(q: Q, value: unknown) {
  const rule = q.options?.alerteMin;
  const n = typeof value === "string" && value.trim() ? Number(value) : value;
  if (!rule || typeof n !== "number" || !Number.isFinite(n)) return null;
  return n < rule.valeur ? rule.message : null;
}
export function alertsOf(questions: Q[], answers: Record<string, unknown>) {
  return questions.flatMap((q) => {
    const message = alertFor(q, answers[q.code]);
    return message ? [{ code: q.code, libelle: q.libelle, message }] : [];
  });
}

/**
 * Clé d’unicité de la pièce d’identité. `undefined` : le formulaire n’en a pas ;
 * `null` : type ou numéro pas encore renseigné.
 */
export function identityKey(questions: Q[], answers: Record<string, unknown>) {
  const q = questions.find((x) => x.options?.cleUnique);
  if (!q) return undefined;
  const type = answers[q.options.cleUnique!.type];
  const numero = answers[q.code];
  if (typeof type !== "string" || !type || typeof numero !== "string")
    return null;
  const normalized = normalizeIdentifier(numero);
  return IDENTIFIER.test(normalized) ? { type, numero: normalized } : null;
}

/** Titre lisible de chaque rubrique dans le récapitulatif. */
const SECTION_TITLES: Record<string, string> = {
  Identité: "Informations personnelles",
  Études: "Études et formations",
  Expérience: "Expérience professionnelle",
  Projet: "Motivation et projet",
  Déclarations: "Déclarations",
};
export const sectionTitle = (rubrique: string) =>
  SECTION_TITLES[rubrique] ?? rubrique;

/** Rubriques dans l’ordre du formulaire. */
export function sectionsOf<T extends Q & { rubrique: string }>(questions: T[]) {
  const order: string[] = [];
  for (const q of questions) if (!order.includes(q.rubrique)) order.push(q.rubrique);
  return order.map((rubrique) => ({
    rubrique,
    title: sectionTitle(rubrique),
    questions: questions.filter((q) => q.rubrique === rubrique),
  }));
}

/**
 * Réponses « texte OU pièce » encore manquantes : ni réponse, ni pièce de la
 * catégorie de remplacement (exemple : motivation écrite ou lettre en PDF).
 */
export function alternativesMissing(
  questions: Q[],
  answers: Record<string, unknown>,
  categories: { id: string; code: string; libelle: string }[],
  pieces: { categorie_version_id: string }[],
) {
  return questions.flatMap((q) => {
    const code = q.options?.ouPiece;
    if (!code || !isEmptyAnswer(answers[q.code])) return [];
    const category = categories.find((c) => c.code === code);
    if (!category) return [];
    if (pieces.some((p) => p.categorie_version_id === category.id)) return [];
    return [{ code: q.code, libelle: q.libelle, piece: category.libelle }];
  });
}

/** Une réponse obligatoire est-elle encore à compléter ? */
export function missingRequired(q: Q, v: unknown) {
  if (!q.obligatoire) return false;
  if (q.type === "booleen") return v !== true;
  return isEmptyAnswer(v);
}

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Mots du nom de fichier qui désignent chaque catégorie de pièce (ordre = priorité). */
const FILE_HINTS: [string[], RegExp][] = [
  [["recommandations"], /\b(recommandations?|recommendations?|references?)\b/],
  [["paiement"], /\b(paiement|payment|virement|versement|recu|quittance|frais|receipt)\b/],
  [["motivation"], /\b(motivation|cover|lettre)\b/],
  [["cv"], /\b(cv|curriculum|vitae|resume)\b/],
  [
    ["identite", "cin"],
    /\b(cin|cnie|identite|passeport|passport|sejour|residence|resident|id)\b/,
  ],
  [["langue"], /\b(toefl|gmat|toeic|ielts|gre)\b/],
  [["equivalence"], /\bequivalence\b/],
  [["synthese"], /\b(synthese|summary)\b/],
  [["photo"], /\b(photo|portrait|selfie)\b/],
  [["travail"], /\b(travail|employeur|emploi|work|attestation)\b/],
  [
    ["diplome"],
    /\b(diplome|diploma|degree|master|licence|bachelor|doctorat|mba|ingenieur|releve)\b/,
  ],
];
/** Catégorie probable d’un fichier d’après son nom (« CV_Salma.pdf » → « cv »), ou null. */
export function guessCategory(fileName: string, codes: string[]) {
  const name = plain(fileName.replace(/\.[a-z0-9]{2,5}$/i, ""));
  for (const [candidates, re] of FILE_HINTS)
    if (re.test(name)) {
      const found = candidates.find((c) => codes.includes(c));
      if (found) return found;
    }
  return null;
}
