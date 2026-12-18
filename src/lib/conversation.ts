/**
 * Conversation du mode « assistant » du dossier M1 : formulation des questions,
 * enchaînement, et lecture déterministe des réponses courtes (oui/non, nombre,
 * date, choix, texte court). Partagé par la page et le serveur.
 *
 * Une réponse lue ici est validée par le serveur avec les règles du formulaire, puis
 * enregistrée sans étape de confirmation (choix de l’ISCAE à valider) : le candidat
 * la voit dans le reçu et peut la corriger dans le récapitulatif.
 */
import type { Question } from "./m1-types.ts";
import { IDENTIFIER, labelFor, normalizeIdentifier } from "./dossier.ts";
import { nationalityOf } from "./nationalite.ts";

export type ConvQuestion = Pick<
  Question,
  "code" | "libelle" | "type" | "obligatoire" | "options"
> & { rubrique?: string; ordre?: number };

/** Minuscules, sans accents ni ponctuation : « D’accord ! » → « d accord ». */
export const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const wordCount = (s: string) => (s ? s.split(" ").length : 0);

const YES =
  /^(oui|ouais|ouai|yes|yep|yeah|ok|okay|oki|okey|dac|d accord|bien sur|bien entendu|absolument|exact|exactement|tout a fait|evidemment|certainement|affirmatif|correct|c est (bon|ca|correct|exact|juste|parfait|ok|tout bon)|parfait|valide|valider|confirme|confirmer|je (le |la )?(certifie|confirme|valide|accepte|souhaite|veux|atteste|declare)|j (accepte|atteste)|vrai|carrement|volontiers|avec plaisir|enregistre|enregistrer|enregistrez|go)\b/;
const NEGATION = /\b(non|pas|jamais|aucun|aucune|ni|refuse|no|not|nope)\b/;
const NO =
  /^(non|no|nope|nan|pas du tout|pas vraiment|pas interesse|jamais|negatif|faux|aucunement|sans facon|je refuse|je ne (souhaite|veux|certifie|confirme|desire) pas|je (souhaite|veux|certifie|confirme) pas)\b/;
const SKIP =
  /^(passe|passer|passez|on passe|suivant|suivante|question suivante|sauter|saute|skip|next|plus tard|pas maintenant|apres|je (ne )?(sais|connais) pas|je prefere (ne pas|pas) (repondre|le dire|le donner)|aucune idee|jsp|chais pas|je verrai)\b/;

/** Réponse affirmative courte : « oui », « ok », « oui, je certifie »… */
export function isYes(text: string) {
  const t = plain(text);
  return wordCount(t) > 0 && wordCount(t) <= 12 && YES.test(t) && !NEGATION.test(t);
}
/** Réponse négative courte : « non », « non merci », « je ne souhaite pas »… */
export function isNo(text: string) {
  const t = plain(text);
  return wordCount(t) > 0 && wordCount(t) <= 12 && NO.test(t);
}
/** Le candidat veut passer la question : « passer », « plus tard », « je ne sais pas »… */
export function isSkip(text: string) {
  const t = plain(text);
  return wordCount(t) > 0 && wordCount(t) <= 10 && SKIP.test(t);
}
/** Le message pose une question d’information plutôt que de répondre. */
export const looksLikeQuestion = (text: string) =>
  /\?/.test(text) ||
  /^(quel|quelle|quels|quelles|comment|combien|pourquoi|quand|ou|est ce|puis je|dois je|faut il|y a t il|what|how|when|where|can i|do i)\b/.test(
    plain(text),
  );

const SMALL_NUMBERS: Record<string, number> = {
  zero: 0,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  treize: 13,
  quatorze: 14,
  quinze: 15,
  seize: 16,
  vingt: 20,
  trente: 30,
};
const MONTHS = [
  "jan",
  "fev",
  "mar",
  "avr",
  "mai",
  "juin",
  "juil",
  "aou",
  "sep",
  "oct",
  "nov",
  "dec",
];
function monthOf(word: string) {
  const w = word.toLowerCase();
  if (w.startsWith("juin") || w === "jun" || w === "june") return 6;
  if (w.startsWith("juil") || w === "jul" || w === "july") return 7;
  const i = MONTHS.findIndex((m) => m.length === 3 && w.startsWith(m));
  return i >= 0 ? i + 1 : 0;
}
function isoDate(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  )
    return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
/** « 14/03/1988 », « 1988-03-14 », « 14 mars 1988 », « 1er mars 1988 ». */
export function parseDate(text: string) {
  const t = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  let m = t.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) return isoDate(Number(m[1]), Number(m[2]), Number(m[3]));
  m = t.match(/\b(\d{1,2})\s*[/.\- ]\s*(\d{1,2})\s*[/.\- ]\s*(\d{4})\b/);
  if (m) return isoDate(Number(m[3]), Number(m[2]), Number(m[1]));
  m = t.match(/\b(1er|\d{1,2})\s+([a-z]{3,9})\.?\s+(\d{4})\b/);
  if (m && monthOf(m[2]))
    return isoDate(
      Number(m[3]),
      monthOf(m[2]),
      m[1] === "1er" ? 1 : Number(m[1]),
    );
  return null;
}

/** Autres façons courantes de nommer une réponse de liste (pièce d’identité…). */
const CHOICE_ALIASES: Record<string, string[]> = {
  cin: ["carte d identite", "carte nationale", "cnie", "carte d identite nationale"],
  passeport: ["passport"],
  "carte de sejour": [
    "titre de sejour",
    "sejour",
    "carte de residence",
    "carte de resident",
    "residence",
    "resident",
    "residanat",
    "residant",
  ],
};
const isPhone = (q: ConvQuestion) =>
  /telephone|portable|mobile|gsm|\btel\b/.test(plain(q.code + " " + q.libelle));
/** « Aucune », « rien d’autre », « pas d’autre formation » : liste vide. */
const NONE =
  /^(aucun|aucune|rien|neant|pas d autres?|je n ai (pas|rien|aucun|aucune)|non aucun|c est tout|that s all|none|nothing)\b/;
/** Formules d’introduction retirées d’une réponse courte : « c’est … », « mon nom est … ». */
const LEAD =
  /^\s*(?:c['’]?\s?est|ce sera|il s['’]agit d[eu]|mon (?:nom(?: de famille)?|pr[ée]nom|num[ée]ro(?: de t[ée]l[ée]phone)?|t[ée]l[ée]phone|t[ée]l|adresse|cin|poste|employeur|dipl[ôo]me|[ée]cole|[ée]tablissement)(?:\s+(?:est|c['’]?\s?est|:))?|ma nationalit[ée](?:\s+(?:est|c['’]?\s?est|:))?|je suis(?: de nationalit[ée])?|j['’]habite(?:\s+(?:à|au|en))?|je travaille (?:chez|à|au|pour|comme|en tant que)|:)\s*/i;
/** Après la formule, un nouveau « je … » ou « mon … » signale une phrase à analyser autrement. */
const STATEMENT = /^(je|j|mon|ma|mes|nous|il|elle)\b/;

/**
 * Lecture d’une réponse courte à la question posée. Renvoie la valeur proposée,
 * ou null si le message doit être analysé autrement (modèle, règles).
 */
export function directAnswer(
  q: ConvQuestion,
  message: string,
): { value: unknown } | null {
  const raw = message.trim();
  if (!raw || raw.includes("?")) return null;
  const t = plain(raw);
  const count = wordCount(t);
  switch (q.type) {
    case "booleen":
      if (isYes(raw)) return { value: true };
      if (isNo(raw)) return { value: false };
      return null;
    case "nombre": {
      if (count > 10 || /dizaine|quinzaine|vingtaine|environ|plus de|moins de|entre/.test(t))
        return null;
      const digits = [
        ...new Set(
          (raw.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) =>
            Number(n.replace(",", ".")),
          ),
        ),
      ];
      const spelled = t
        .split(" ")
        .filter((w) => w in SMALL_NUMBERS)
        .map((w) => SMALL_NUMBERS[w]);
      let n: number | undefined;
      if (digits.length === 1 && !spelled.length) n = digits[0];
      else if (!digits.length && spelled.length === 1) n = spelled[0];
      else if (!digits.length && /^(aucune?|zero|pas encore|pas d experience|debutant)/.test(t))
        n = 0;
      if (n === undefined) return null;
      if (q.options.min !== undefined && n < q.options.min) return null;
      if (q.options.max !== undefined && n > q.options.max) return null;
      return { value: n };
    }
    case "date": {
      const iso = parseDate(raw);
      return iso ? { value: iso } : null;
    }
    case "choix": {
      const options = q.options.choix ?? [];
      const exact = options.filter((o) => plain(o) === t);
      if (exact.length === 1) return { value: exact[0] };
      const near = options.filter((o) => {
        const p = plain(o);
        return (
          (p.length >= 3 && (t.includes(p) || (t.length >= 3 && p.includes(t)))) ||
          (CHOICE_ALIASES[p] ?? []).some((a) => (" " + t + " ").includes(" " + a + " "))
        );
      });
      return near.length === 1 ? { value: near[0] } : null;
    }
    case "groupe":
      // « Non », « aucune », « rien d’autre » : la rubrique est répondue, sans élément.
      return isNo(raw) || NONE.test(t) ? { value: [] } : null;
    case "texte": {
      const max = q.options.maxLength ?? 2000;
      // Numéro de pièce d’identité : « mon passeport c’est le XY 123 4567 ».
      if (q.options.format === "identifiant") {
        const ids = [
          ...new Set(
            [
              ...raw.matchAll(
                /\b([A-Za-z]{0,3}[\s-]?\d[\d\s-]{2,18}\d|[A-Za-z0-9]*\d[A-Za-z0-9]{3,19})\b/g,
              ),
            ]
              .map((m) => normalizeIdentifier(m[1]))
              .filter((v) => IDENTIFIER.test(v)),
          ),
        ];
        return ids.length === 1 ? { value: ids[0] } : null;
      }
      // Rubrique de texte long déclarée (motivation…) : le message entier, à partir de quelques mots.
      if ((q.options.maxLength ?? 0) >= 1000)
        return count >= 3 ? { value: raw.slice(0, max) } : null;
      if (isYes(raw) || isNo(raw) || isSkip(raw)) return null;
      // « je suis marocain », « j’ai la nationalité marocaine » → « Marocaine ».
      if (/nationalit/.test(plain(q.code + " " + q.libelle)) && !NONE.test(t)) {
        const nationality = nationalityOf(raw);
        if (nationality) return { value: nationality };
      }
      const value = raw
        .replace(LEAD, "")
        .replace(/[\s.!…]+$/u, "")
        .trim();
      const v = plain(value);
      if (!v || STATEMENT.test(v) || wordCount(v) > 12) return null;
      // « ingénieur chez OCP » : plusieurs rubriques à la fois, laissées à l’analyse complète.
      if (/\bchez\b/.test(v) && wordCount(v) > 2) return null;
      if (isPhone(q)) {
        const digitsOnly = value.replace(/[^\d]/g, "");
        if (digitsOnly.length < 8 || !/^[+\d\s().-]+$/.test(value)) return null;
      }
      return { value: value.slice(0, max) };
    }
    default:
      return null;
  }
}

/* ---------- Formulation des questions ---------- */

const PHRASES: [RegExp, string][] = [
  [
    /^autres diplomes/,
    "Avez-vous d’autres diplômes ou formations que votre dernier diplôme (licence, master, certificat, formation continue) ? Si oui, citez-les tous avec l’établissement et l’année.",
  ],
  [
    /^autres formations/,
    "Avez-vous suivi d’autres formations après ce diplôme (autre diplôme, certificat, formation continue) ? Si oui, citez-les toutes avec l’établissement et l’année.",
  ],
  [
    /^autres experiences/,
    "Avant votre poste actuel, quelles autres expériences professionnelles avez-vous eues ? Citez-les toutes avec l’employeur et les années.",
  ],
  [/^nom( de famille)?$/, "Quel est votre nom de famille ?"],
  [/^prenom/, "Et votre prénom ?"],
  [/telephone|portable|gsm|mobile/, "À quel numéro de téléphone peut-on vous joindre ?"],
  [/^adresse/, "Quelle est votre adresse postale ?"],
  [/nationalite/, "Quelle est votre nationalité ?"],
  [
    /^piece d identite$/,
    "Quelle pièce d’identité avez-vous : une CIN, un passeport ou une carte de séjour ?",
  ],
  [/validite/, "Jusqu’à quelle date votre pièce d’identité est-elle valable ?"],
  [/^cin\b|carte d identite/, "Quel est le numéro de votre carte d’identité nationale (CIN) ?"],
  [/naissance/, "Quelle est votre date de naissance ?"],
  [/annee d obtention/, "En quelle année l’avez-vous obtenu ?"],
  [/diplome/, "Quel est le dernier diplôme que vous avez obtenu ?"],
  [/etablissement|ecole|universite/, "Dans quel établissement l’avez-vous obtenu ?"],
  [/annees? d experience|experience professionnelle/, "Combien d’années d’expérience professionnelle avez-vous ?"],
  [/^poste/, "Quel poste occupez-vous aujourd’hui ?"],
  [/employeur|entreprise|societe/, "Et dans quelle entreprise ?"],
  [
    /motivation|projet professionnel/,
    "Parlez-moi de votre projet : pourquoi l’Executive MBA, et qu’en attendez-vous pour la suite de votre carrière ?",
  ],
  [/^je certifie/, "Pouvez-vous certifier que les informations de votre dossier sont exactes ?"],
  [/communication/, "Souhaitez-vous recevoir les actualités et communications du programme ?"],
];

/** Pièce choisie → façon de la nommer dans la question du numéro. */
const DOCUMENT_NAMES: Record<string, string> = {
  CIN: "votre CIN",
  Passeport: "votre passeport",
  "Carte de séjour": "votre carte de séjour",
};

/** La question posée au candidat, en langage courant. */
export function naturalQuestion(
  q: ConvQuestion,
  answers: Record<string, unknown> = {},
) {
  // Numéro de pièce d’identité : la question suit la pièce choisie juste avant.
  const rule = q.options.libelleSelon;
  if (rule) {
    const chosen = answers[rule.question];
    if (typeof chosen === "string" && DOCUMENT_NAMES[chosen])
      return `Quel est le numéro de ${DOCUMENT_NAMES[chosen]} ?`;
    if (q.options.format === "identifiant")
      return "Quel est le numéro de votre pièce d’identité ?";
  }
  const label = plain(labelFor(q, answers));
  const found = PHRASES.find(([re]) => re.test(label));
  if (found) return found[1];
  switch (q.type) {
    case "booleen":
      return `Pouvez-vous me confirmer ceci : « ${q.libelle} » ?`;
    case "date":
      return `Quelle date dois-je indiquer pour « ${q.libelle} » ?`;
    case "nombre":
      return `Quel nombre dois-je indiquer pour « ${q.libelle} » ?`;
    case "choix":
      return `Pour « ${q.libelle} », quelle réponse vous correspond ?`;
    default:
      return `Que dois-je indiquer pour « ${q.libelle} » ?`;
  }
}

/** Petite aide sous la question, quand elle évite une erreur de format. */
export function answerHint(q: ConvQuestion) {
  if (q.type === "date")
    return /validit/.test(q.code)
      ? "Par exemple : 30/06/" + (new Date().getFullYear() + 4) + ". Une pièce expirée n’est pas acceptée."
      : "Par exemple : 14/03/1988.";
  if (q.type === "texte" && isPhone(q)) return "Par exemple : 06 12 34 56 78.";
  if (q.type === "texte" && q.options.format === "identifiant")
    return "Recopiez le numéro inscrit sur la pièce, par exemple AB123456. Il ne peut servir qu’à une seule candidature par campagne.";
  if (q.type === "texte" && (q.options.maxLength ?? 0) >= 1000)
    return (
      "Quelques phrases suffisent" +
      (q.options.minLength ? ` (au moins ${q.options.minLength} caractères)` : "") +
      "." +
      (q.options.ouPiece
        ? " Vous préférez joindre votre lettre de motivation ? Cliquez sur « Je joins plutôt ma lettre » : l’un ou l’autre suffit."
        : "")
    );
  if (q.type === "groupe")
    return (
      "Écrivez tout en un seul message, par exemple : « " +
      (q.options.champs?.some((f) => f.code === "poste")
        ? "Chef de projet chez Lydec de 2012 à 2016, puis contrôleur de gestion chez Marjane de 2016 à 2019"
        : "Certificat PMP au PMI en 2019, et un DU en finance à l’Université Hassan II en 2021") +
      " ». Répondez « non » si vous n’en avez pas."
    );
  if (q.type === "booleen" && q.obligatoire)
    return "Répondez « oui » pour confirmer : c’est obligatoire pour déposer le dossier.";
  if (q.type === "choix") return "Choisissez une réponse ci-dessous ou écrivez-la.";
  if (!q.obligatoire) return "Facultatif : vous pouvez passer cette question.";
  return "";
}

/** Libellé du bouton « oui » adapté à la déclaration (« Oui, je certifie »). */
export function yesLabel(q: ConvQuestion) {
  const m = q.libelle.match(/^je (certifie|confirme|déclare|atteste|souhaite|accepte)/i);
  return m ? "Oui, je " + m[1].toLowerCase() : "Oui";
}

const ACKS = [
  "Impeccable !",
  "Parfait, c’est noté.",
  "Merci !",
  "Très bien.",
  "Super, c’est enregistré.",
  "Noté !",
  "Excellent.",
];
export const acknowledge = (n: number) => ACKS[n % ACKS.length];

const LEADS = ["Maintenant, ", "Ensuite, ", "", "Question suivante : "];
function withLead(phrase: string, n: number) {
  if (/^(Et |Pour |Pouvez|Parlez)/.test(phrase)) return phrase;
  const lead = LEADS[n % LEADS.length];
  return lead ? lead + phrase[0].toLowerCase() + phrase.slice(1) : phrase;
}

const SECTIONS: [RegExp, string][] = [
  [/identite/, "Commençons par votre identité."],
  [/etude|formation/, "Passons à vos études."],
  [/experience|parcours/, "Parlons maintenant de votre parcours professionnel."],
  [/projet|motivation/, "On arrive à la partie la plus personnelle : votre projet."],
  [/declaration/, "Presque fini, il ne reste que les déclarations."],
];
function sectionIntro(rubrique?: string) {
  if (!rubrique) return "";
  const r = plain(rubrique);
  return SECTIONS.find(([re]) => re.test(r))?.[1] ?? `Passons à la rubrique « ${rubrique} ».`;
}

/**
 * Message qui enchaîne sur la question suivante :
 * « Impeccable ! Maintenant, **à quel numéro de téléphone peut-on vous joindre ?** »
 */
export function composeTurn({
  opening = "",
  previous,
  next,
  n,
  lead,
  answers,
}: {
  opening?: string;
  previous?: ConvQuestion | null;
  next: ConvQuestion;
  n: number;
  lead?: string;
  /** Réponses déjà connues, pour adapter la formulation (pièce d’identité…). */
  answers?: Record<string, unknown>;
}) {
  const phrase = naturalQuestion(next, answers);
  const section =
    previous && previous.rubrique !== next.rubrique ? sectionIntro(next.rubrique) : "";
  const hint = answerHint(next);
  const parts: string[] = [];
  if (section) {
    parts.push([opening, section].filter(Boolean).join(" "));
    parts.push("**" + phrase + "**");
  } else {
    const asked =
      lead === undefined
        ? withLead(phrase, n)
        : lead && !/^(Et |Pour |Pouvez|Parlez)/.test(phrase)
          ? lead + phrase[0].toLowerCase() + phrase.slice(1)
          : phrase;
    parts.push([opening, "**" + asked + "**"].filter(Boolean).join(" "));
  }
  if (hint) parts.push(hint);
  return parts.join("\n\n");
}

/* ---------- Enchaînement ---------- */

/**
 * Rubriques que la conversation ne pose pas : elles sont déduites des autres
 * réponses (sexe d’après le prénom, secteur d’après le poste et l’employeur), puis
 * enregistrées et affichées dans le reçu. Règle proposée, à valider par l’ISCAE.
 */
export const AUTOMATIQUES = ["sexe", "secteur"];

/** Questions que la conversation pose, dans l’ordre du formulaire. */
export const askable = <T extends ConvQuestion>(questions: T[]) =>
  questions
    .filter((q) => !AUTOMATIQUES.includes(q.code))
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));

/**
 * Question « écrite ou jointe » (motivation) : obligatoire tant que la pièce
 * associée (lettre de motivation) n’est pas jointe.
 */
export const isRequired = (q: ConvQuestion) => q.obligatoire || !!q.options?.ouPiece;

export function isAnswered(q: ConvQuestion, v: unknown) {
  if (v === undefined || v === null || v === "") return false;
  if (q.type === "booleen") return q.obligatoire ? v === true : typeof v === "boolean";
  // Rubrique répétable : une liste vide enregistrée signifie « aucune ».
  if (Array.isArray(v)) return q.type === "groupe" || v.length > 0;
  return true;
}

/** Bouton « non » d’une rubrique répétable : « Non, aucune autre formation ». */
export function noneLabel(q: ConvQuestion) {
  const element = (q.options.element || "élément").toLowerCase();
  return "Non, aucune autre " + element;
}

export function nextQuestion<T extends ConvQuestion>(
  questions: T[],
  answers: Record<string, unknown>,
  skipped: Iterable<string> = [],
) {
  const skip = new Set(skipped);
  return (
    askable(questions).find((q) => !skip.has(q.code) && !isAnswered(q, answers[q.code])) ??
    null
  );
}

/** `covered` : questions déjà couvertes autrement (lettre de motivation jointe). */
export function progressOf(
  questions: ConvQuestion[],
  answers: Record<string, unknown>,
  covered: Iterable<string> = [],
) {
  const list = askable(questions);
  const done = new Set(covered);
  return {
    done: list.filter((q) => done.has(q.code) || isAnswered(q, answers[q.code])).length,
    total: list.length,
  };
}
