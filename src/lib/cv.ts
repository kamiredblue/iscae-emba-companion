/**
 * Lecture d’un CV pour préremplir le dossier M1 (extension proposée, à valider par
 * l’ISCAE). Le profil vient soit du modèle d’IA local, soit des règles ci-dessous
 * (mode démonstration ou modèle indisponible). Dans les deux cas, chaque valeur
 * doit figurer dans le texte du CV, puis elle est proposée au candidat, qui la
 * vérifie avant tout enregistrement.
 */
import { parseDate } from "./conversation.ts";
import { IDENTIFIER, normalizeIdentifier } from "./dossier.ts";
import { normalizeNationality } from "./nationalite.ts";

export type CvDegree = {
  intitule: string;
  etablissement?: string;
  annee?: number;
};
export type CvJob = {
  poste: string;
  employeur: string;
  debut?: number;
  /** null : poste actuel. */
  fin?: number | null;
};
export type CvProfile = {
  prenom?: string;
  nom?: string;
  telephone?: string;
  adresse?: string;
  nationalite?: string;
  naissance?: string;
  typePiece?: "CIN" | "Passeport" | "Carte de séjour";
  numeroPiece?: string;
  diplomes: CvDegree[];
  experiences: CvJob[];
};

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const clean = (s: string) =>
  s
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:|•·*–—-]+|[\s,;:|•·*–—-]+$/g, "")
    .trim();

/** Mots qui désignent un diplôme (et non un simple certificat). */
const DEGREE =
  /\b(master|mastere|mba|executive|doctorat|phd|licence|bachelor|ingenieur|ingenierie|dut|bts|deug|dea|dess|maitrise|diplome|cycle superieur|grande ecole)\b/;
const CERTIFICATE = /\b(certificat|certification|certified|pmp|toefl|toeic|gmat|ielts|cfa|acca|scrum|itil|prince2|formation)\b/;
const SCHOOL =
  /\b(universite|university|ecole|school|institut|institute|faculte|iscae|encg|ensa|ensam|emi|ehtp|inpt|hec|essec|esca|isg|enset|insea|academie|college|campus|lycee)\b/;
const PRESENT =
  /^(aujourd ?hui|present|actuel(?:lement)?|en cours|ce jour|maintenant|now|today|current|currently)$/;
const YEAR = /\b(19[5-9]\d|20\d{2})\b/g;
const RANGE =
  /\b(19[5-9]\d|20\d{2})\s*(?:[-–—/]|à|a|au|to|jusqu ?(?:a|en))\s*(19[5-9]\d|20\d{2}|aujourd['’ ]?hui|pr[ée]sent|actuel(?:lement)?|en cours|ce jour|maintenant|now|today|current)\b/i;
const SINCE = /\b(?:depuis|since)\s+(?:(?:janv|fevr?|mars|avr|mai|juin|juil|aout|sept?|oct|nov|dec)[a-z.]*\s+)?(19[5-9]\d|20\d{2})\b/i;

/** « Directrice financière chez Banque Atlas (Casablanca) » → poste et employeur. */
function splitJob(text: string): { poste: string; employeur: string } | null {
  const t = clean(text.replace(/\([^)]*\)/g, " "));
  const parts = t.split(/\s+(?:chez|at|@|auprès de|aupres de)\s+|\s+[|–—]\s+|\s+-\s+|,\s+/i);
  if (parts.length < 2) return null;
  const poste = clean(parts[0]);
  const employeur = clean(parts[1]);
  if (!poste || !employeur || poste.length > 90 || employeur.length > 90) return null;
  return { poste, employeur };
}

/**
 * « Master en finance — Université Atlas, 2016 » → diplôme, établissement, année.
 * Sans mot de diplôme, un certificat ou une formation garde son intitulé entier
 * (« Gestion de projet - formation continue »). `studies` : ligne de la rubrique
 * Formation ou Certifications du CV, lue même sans mot-clé (« Lean Six Sigma »).
 */
function splitDegree(text: string, year?: number, studies = false): CvDegree | null {
  const t = clean(text.replace(YEAR, " ").replace(/\([^)]*\)/g, " "));
  const parts = t
    .split(/\s+(?:à|a|at|de l['’]|—|–|\|)\s+|\s+-\s+|,\s+/i)
    .map(clean)
    .filter(Boolean);
  if (!parts.length) return null;
  const degreeIndex = parts.findIndex((p) => DEGREE.test(plain(p)));
  if (degreeIndex < 0) {
    if (!studies && !parts.some((p) => CERTIFICATE.test(plain(p)))) return null;
    const school = parts.findIndex((p) => SCHOOL.test(plain(p)));
    const title = parts.filter((_, i) => i !== school).join(" - ");
    if (!title) return null;
    return {
      intitule: title.slice(0, 120),
      ...(school >= 0 ? { etablissement: parts[school].slice(0, 120) } : {}),
      ...(year ? { annee: year } : {}),
    };
  }
  const schoolPart = parts.find((p, i) => i !== degreeIndex && SCHOOL.test(plain(p)));
  return {
    intitule: parts[degreeIndex].slice(0, 120),
    ...(schoolPart ? { etablissement: schoolPart.slice(0, 120) } : {}),
    ...(year ? { annee: year } : {}),
  };
}

/** Ligne de formation plutôt que de poste (« Ingénieur d’affaires — Lydec » est un poste). */
function degreeLine(p: string) {
  if (/\b(chez|poste|responsable|directeur|directrice|chef|manager|charge|chargee|consultant|consultante|analyste|assistant|assistante)\b/.test(p))
    return false;
  return (
    (DEGREE.test(p) && SCHOOL.test(p)) ||
    /\b(master|mastere|mba|doctorat|phd|licence|bachelor|dut|bts|deug|dea|dess|maitrise)\b/.test(p) ||
    /diplome d.?ingenieur|cycle (d.?)?ingenieur/.test(p)
  );
}

const LABEL = (name: string) =>
  new RegExp(`(?:^|\\n)\\s*${name}\\s*[:：]\\s*([^\\n]+)`, "i");

/** Rubrique du CV ouverte par un titre : formation, expérience ou autre (« LANGUES »). */
type Section = "studies" | "jobs" | "other";
const STUDIES_TITLE = /formation|diplome|etudes|education|cursus|certific|academique/;
const JOBS_TITLE = /experience|parcours professionnel|emplois?\b|carriere/;
function heading(line: string): Section | null {
  if (/\d/.test(line) || line.length > 45) return null;
  const p = plain(line).replace(/['’]/g, " ").replace(/[\s:：.]+$/, "");
  const upper = /\p{Lu}{3}/u.test(line) && line === line.toUpperCase();
  // Titre en capitales (« FORMATION ») ou titre court seul (« Expérience professionnelle : »).
  if (!upper && !/[:：]\s*$/.test(line) && !/^(formations?|dipl[oô]mes?|etudes|education|certifications?|experiences?(?: professionnelles?)?)$/.test(p))
    return null;
  if (JOBS_TITLE.test(p)) return "jobs";
  if (STUDIES_TITLE.test(p)) return "studies";
  return "other";
}
const hasYear = (s: string) => /\b(?:19[5-9]\d|20\d{2})\b/.test(s);
const BULLET = /^[•·*▪●◦–—-]/;

/**
 * Lecture sans modèle d’un CV en texte : en-tête (nom, téléphone, adresse…), lignes
 * datées d’expérience (« 2019 – aujourd’hui : poste chez employeur ») et de diplôme
 * (« 2014 : Master en finance — Université … »).
 */
export function ruleCv(text: string): CvProfile {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const profile: CvProfile = { diplomes: [], experiences: [] };
  const labeled = (name: string) => text.match(LABEL(name))?.[1]?.trim();

  // Identité.
  const prenom = labeled("pr[ée]nom");
  const nom = labeled("nom(?: de famille)?");
  if (prenom) profile.prenom = clean(prenom);
  if (nom) profile.nom = clean(nom);
  if (!prenom && !nom) {
    const head = lines.slice(0, 6).find(
      (l) =>
        /^[\p{Lu}][\p{L}'’-]+(?:\s+[\p{L}'’-]+){1,3}$/u.test(l) &&
        !/\b(curriculum|vitae|cv|profil|resume|contact|experience)\b/.test(plain(l)),
    );
    if (head) {
      const words = head.split(" ");
      const upper = words.filter((w) => w.length > 1 && w === w.toUpperCase());
      if (upper.length && upper.length < words.length) {
        profile.nom = upper.join(" ");
        profile.prenom = words.filter((w) => !upper.includes(w)).join(" ");
      } else {
        profile.prenom = words[0];
        profile.nom = words.slice(1).join(" ");
      }
    }
  }
  const phone = text.match(/(?:\+212|00212|\b0)\s?[5-7](?:[\s.-]?\d){8}\b/);
  if (phone) profile.telephone = phone[0].trim();
  const adresse = labeled("adresse");
  if (adresse) profile.adresse = clean(adresse).slice(0, 200);
  // « Nationalité : marocaine », « Nationalité marocaine » ou « de nationalité marocaine ».
  const nationalite =
    labeled("nationalit[ée]") ??
    text.match(/nationalit[ée]\s+([\p{L}-]{4,30})/iu)?.[1];
  if (nationalite) profile.nationalite = normalizeNationality(clean(nationalite.split(/[,;|·]/)[0]));
  const born = text.match(
    /n[ée]e?\s+le\s+(\d{1,2}[/.-]\d{1,2}[/.-]\d{4}|(?:1er|\d{1,2})\s+[a-zéû]+\.?\s+\d{4})/i,
  );
  const birth = born && parseDate(born[1]);
  if (birth) profile.naissance = birth;
  const cin = text.match(/\b(?:CIN|C\.I\.N\.?|CNIE)\s*(?:n[°o]|num[ée]ro)?\s*[:#]?\s*([A-Z]{1,2}\s?\d{3,7})\b/i);
  const passport = text.match(/\bpasse?port\s*(?:n[°o]|num[ée]ro)?\s*[:#]?\s*([A-Z0-9]{6,12})\b/i);
  const residence = text.match(/\b(?:carte|titre) de s[ée]jour\s*(?:n[°o]|num[ée]ro)?\s*[:#]?\s*([A-Z0-9]{5,15})\b/i);
  const id = cin
    ? (["CIN", cin[1]] as const)
    : passport
      ? (["Passeport", passport[1]] as const)
      : residence
        ? (["Carte de séjour", residence[1]] as const)
        : null;
  if (id && IDENTIFIER.test(normalizeIdentifier(id[1]))) {
    profile.typePiece = id[0];
    profile.numeroPiece = normalizeIdentifier(id[1]);
  }

  // Lignes coupées par la mise en page du PDF : « Lean Six Sigma » puis « (2023) »,
  // « Gestion de projet - formation » puis « continue (2021) ».
  const joined: string[] = [];
  for (const line of lines) {
    const prev = joined[joined.length - 1];
    if (
      prev !== undefined &&
      !hasYear(prev) &&
      !heading(prev) &&
      hasYear(line) &&
      (/^\(?\s*(?:19[5-9]\d|20\d{2})\s*\)?\.?$/.test(line) || /^\p{Ll}/u.test(line))
    )
      joined[joined.length - 1] = prev + " " + line;
    else joined.push(line);
  }

  // Lignes datées : expériences et diplômes, selon la rubrique du CV.
  let section: Section | null = null;
  /** Ligne sans date juste avant : intitulé d’un poste ou d’un diplôme écrit au-dessus. */
  let title: string | null = null;
  for (const line of joined) {
    const h = heading(line);
    if (h) {
      section = h;
      title = null;
      continue;
    }
    const range = line.match(RANGE);
    const since = !range && line.match(SINCE);
    const years = line.match(YEAR);
    if (!range && !since && years?.length !== 1) {
      title = !years && !BULLET.test(line) && line.length <= 90 && line.split(" ").length <= 10 ? line : null;
      continue;
    }
    const dated = range ? range[0] : since ? since[0] : "";
    const rest = clean(dated ? line.replace(dated, " ") : line);
    const restPlain = plain(rest);
    const studies = section === "studies";
    // « Master en finance » puis « Université X | 2016 - 2018 » ; « Responsable des
    // opérations » puis « Société X | 2022 - présent ».
    let text = rest;
    if (title && !/\b(chez|at|aupres de)\b|@/.test(restPlain) && !DEGREE.test(restPlain)) {
      if (studies || DEGREE.test(plain(title))) text = clean(title) + " — " + rest;
      else if (dated && section !== "other" && !splitJob(rest)) text = clean(title) + " — " + rest;
    }
    title = null;
    const p = plain(text);
    if (dated) {
      if (studies || degreeLine(p)) {
        const end = range ? Number(range[2]) || undefined : undefined;
        const degree = splitDegree(text, end, studies);
        if (degree) profile.diplomes.push(degree);
        continue;
      }
      if (section === "other") continue;
      const job = splitJob(text);
      if (!job) continue;
      const debut = Number(range ? range[1] : (since as RegExpMatchArray)[1]);
      const finText = range ? plain(range[2]).replace(/['’]/g, " ").trim() : "";
      const fin = range && !PRESENT.test(finText) ? Number(range[2]) : null;
      profile.experiences.push({ ...job, debut, fin });
      continue;
    }
    if (studies || DEGREE.test(p) || CERTIFICATE.test(p)) {
      const degree = splitDegree(text, Number((years as RegExpMatchArray)[0]), studies);
      if (degree) profile.diplomes.push(degree);
    }
  }
  return profile;
}

/** Niveau d’un diplôme, pour choisir le « dernier diplôme obtenu ». */
const isDegree = (d: CvDegree) =>
  DEGREE.test(plain(d.intitule)) && !CERTIFICATE.test(plain(d.intitule));

type Field = {
  code: string;
  type: string;
  options?: { champs?: { code: string }[]; tousDiplomes?: boolean };
};

/** Nom écrit en capitales dans le CV : « EL AMRANI » → « El Amrani ». */
export const nameCase = (s: string | undefined) =>
  s && s === s.toUpperCase() && /\p{Lu}{2}/u.test(s)
    ? s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_, sep, c) => sep + c.toUpperCase())
    : s;

/**
 * Profil lu par le modèle, complété par la lecture par règles pour les champs
 * simples que le modèle a laissés vides (adresse, nationalité…) et pour les
 * diplômes ou certificats qu’il a oubliés (rubrique « Certifications », par exemple).
 */
export function mergeCv(model: CvProfile, rules: CvProfile): CvProfile {
  const merged = { ...model };
  const key = (d: CvDegree) => plain(d.intitule).replace(/[^a-z0-9]/g, "");
  const known = model.diplomes.map(key);
  const missed = rules.diplomes.filter((d) => {
    const k = key(d);
    return k.length >= 4 && !known.some((m) => m.includes(k) || k.includes(m));
  });
  if (missed.length) merged.diplomes = [...model.diplomes, ...missed];
  for (const k of ["prenom", "nom", "telephone", "adresse", "nationalite", "naissance"] as const)
    if (!merged[k] && rules[k]) merged[k] = rules[k];
  if (!merged.typePiece && rules.typePiece && rules.numeroPiece) {
    merged.typePiece = rules.typePiece;
    merged.numeroPiece = rules.numeroPiece;
  }
  return merged;
}

/**
 * Correspondance entre le profil lu et les champs de la version du formulaire.
 * Seuls les champs présents dans cette version sont proposés.
 */
export function cvAnswers(
  profile: CvProfile,
  questions: Field[],
  year = new Date().getFullYear(),
) {
  const has = (code: string) => questions.some((q) => q.code === code);
  const values: Record<string, unknown> = {};
  const put = (code: string, v: unknown) => {
    if (has(code) && v !== undefined && v !== null && v !== "") values[code] = v;
  };
  put("prenom", nameCase(profile.prenom));
  put("nom", nameCase(profile.nom));
  put("telephone", profile.telephone);
  put("adresse", profile.adresse);
  put("nationalite", profile.nationalite && normalizeNationality(profile.nationalite));
  put("naissance", profile.naissance);
  if (profile.typePiece && profile.numeroPiece && has("type_piece_identite")) {
    put("type_piece_identite", profile.typePiece);
    put("numero_piece_identite", profile.numeroPiece);
  }

  // Dernier diplôme : le plus récent des diplômes (les certificats viennent ensuite).
  const degrees = profile.diplomes.filter(isDegree);
  const main = [...degrees].sort((a, b) => (b.annee ?? 0) - (a.annee ?? 0))[0];
  if (main) {
    put("degree", main.intitule);
    put("school", main.etablissement);
    put("year", main.annee);
  }
  // Autres diplômes et formations. Version 7 (« Autres diplômes et formations ») : tous,
  // sans condition de date. Avant : seulement les certificats et les diplômes obtenus
  // après le dernier diplôme (« Autres formations suivies après ce diplôme »).
  const autres = questions.find((q) => q.code === "autres_etudes");
  const seen = new Set(main ? [plain(main.intitule)] : []);
  const otherDegrees = profile.diplomes.filter((d) => {
    const key = plain(d.intitule);
    if (d === main || seen.has(key)) return false;
    seen.add(key);
    return (
      autres?.options?.tousDiplomes === true ||
      !isDegree(d) ||
      (main?.annee !== undefined && (d.annee ?? 0) > main.annee)
    );
  });
  if (otherDegrees.length && autres)
    values.autres_etudes = otherDegrees.slice(0, 10).map((d) => ({
      intitule: d.intitule,
      etablissement: d.etablissement ?? "",
      annee: d.annee ?? null,
    }));

  // Poste actuel (sans date de fin, sinon le plus récent) et autres expériences.
  const jobs = [...profile.experiences].sort(
    (a, b) => (b.fin === null ? 9999 : (b.fin ?? 0)) - (a.fin === null ? 9999 : (a.fin ?? 0)) || (b.debut ?? 0) - (a.debut ?? 0),
  );
  const current = jobs[0];
  if (current) {
    put("position", current.poste);
    put("company", current.employeur);
  }
  const others = jobs.slice(1);
  if (others.length && has("autres_experiences"))
    values.autres_experiences = others.slice(0, 15).map((j) => ({
      poste: j.poste,
      employeur: j.employeur,
      debut: j.debut ?? null,
      fin: j.fin ?? null,
    }));
  // Années d’expérience : depuis le début du premier poste daté (à vérifier par le candidat).
  const starts = profile.experiences
    .map((j) => j.debut)
    .filter((n): n is number => typeof n === "number" && n >= 1950 && n <= year);
  if (starts.length) put("experience", Math.min(60, year - Math.min(...starts)));
  return values;
}

/** Retire les adresses e-mail et liens avant toute transmission au modèle (minimisation). */
export const minimizeCv = (text: string, max = 4000) =>
  text
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);

/** Vérifie qu’une valeur proposée par le modèle figure bien dans le CV. */
export function inCv(value: string, text: string) {
  const t = plain(text);
  const compact = (x: string) => plain(x).replace(/[^a-z0-9]/g, "");
  const words = plain(value)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  if (words.length && words.filter((w) => t.includes(w)).length / words.length >= 0.6)
    return true;
  const c = compact(value);
  return c.length >= 4 && compact(text).includes(c);
}
