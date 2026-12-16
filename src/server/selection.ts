/**
 * Assistant de sélection de la coordination (extension proposée, à valider par l’ISCAE).
 *
 * Le modèle ne voit jamais les dossiers : il traduit seulement la demande de la
 * coordination en filtres JSON. Le serveur applique ensuite ces filtres aux dossiers
 * du périmètre de la coordination, avec une recherche tolérante aux fautes, et
 * explique chaque résultat. L’assistant ne change aucun statut : la décision reste
 * humaine. Les critères proposés se limitent au parcours académique et professionnel.
 */
import { z } from "zod";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import {
  assistantProvider,
  modelChat,
  ModelUnavailable,
} from "./assistant-model.ts";

export const FIELD_LABELS = {
  formation: "Formation",
  etablissement: "Établissement",
  annee: "Année du dernier diplôme",
  experience: "Expérience",
  poste: "Poste",
  employeur: "Employeur",
  motivation: "Motivation",
  cv: "CV",
  statut: "Statut du dossier",
  nom: "Nom",
  tout: "Tout le dossier",
} as const;
type Field = keyof typeof FIELD_LABELS;
const FIELDS = Object.keys(FIELD_LABELS) as [Field, ...Field[]];
const NUMERIC = new Set<Field>(["annee", "experience"]);
const SORTS = [
  "pertinence",
  "experience_desc",
  "experience_asc",
  "annee_desc",
  "annee_asc",
  "nom",
] as const;
const STATUS_LABELS: Record<string, string> = {
  soumis: "Déposé",
  en_verification: "En vérification",
  incomplet: "Complément demandé",
  recevable: "Recevable",
  non_recevable: "Non recevable",
};

const conditionSchema = z.object({
  champ: z.enum(FIELDS),
  operateur: z.enum(["contient", "ne_contient_pas", "min", "max"]),
  valeurs: z
    .array(z.union([z.string().trim().min(1).max(80), z.number()]))
    .min(1)
    .max(12),
});
export const filterSchema = z.object({
  conditions: z.array(conditionSchema).max(12),
  tri: z.enum(SORTS).default("pertinence"),
  limite: z.number().int().min(1).max(200).nullable().default(null),
});
export type Filter = z.infer<typeof filterSchema>;
type Condition = Filter["conditions"][number];
export const selectionRequest = z
  .object({
    message: z.string().trim().min(1).max(2000).optional(),
    precedent: filterSchema.nullable().optional(),
    filtre: filterSchema.optional(),
  })
  .strict()
  .refine((b) => b.message || b.filtre, "Écrivez une demande.");

/* ---------------------------- Texte et similarité ---------------------------- */

export const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae");
const STOP = new Set(
  "a au aux de des du d l la le les en et un une in of the and for at".split(" "),
);
const words = (s: string) =>
  norm(s)
    .split(/[^a-z0-9+#]+/)
    .filter((t) => t && !STOP.has(t));

function damerau(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
/** Vrai si le mot cherché `a` correspond au mot du dossier `b` (fautes, pluriels, abréviations). */
export function close(a: string, b: string) {
  if (a === b) return true;
  if (/^\d+$/.test(a) || /^\d+$/.test(b)) return false;
  if (a.length >= 4 && b.startsWith(a)) return true;
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared])
    shared++;
  if (shared >= 6 && shared >= 0.75 * Math.min(a.length, b.length)) return true;
  const max = a.length >= 8 ? 2 : a.length >= 5 ? 1 : 0;
  if (!max || Math.abs(a.length - b.length) > max) return false;
  return damerau(a, b) <= max;
}

type Source = { label: string; text: string };
/** Cherche une valeur (un ou plusieurs mots) dans un texte ; renvoie un extrait. */
function findIn(value: string, source: Source) {
  const wanted = words(value);
  if (!wanted.length) return null;
  const spans = [...source.text.matchAll(/[\p{L}\p{N}+#]+/gu)].map((m) => ({
    word: norm(m[0]),
    start: m.index!,
    end: m.index! + m[0].length,
  }));
  let first = -1;
  for (const w of wanted) {
    const hit = spans.findIndex((s) => close(w, s.word));
    if (hit < 0) return null;
    if (first < 0 || hit < first) first = hit;
  }
  const at = spans[first];
  const from = Math.max(0, at.start - 50);
  const to = Math.min(source.text.length, at.end + 60);
  const excerpt =
    (from > 0 ? "…" : "") +
    source.text.slice(from, to).replace(/\s+/g, " ").trim() +
    (to < source.text.length ? "…" : "");
  return `${source.label} : « ${excerpt} »`;
}

/* --------------------------------- Dossiers --------------------------------- */

type Profile = {
  id: string;
  nom: string;
  code: string;
  statut: string;
  campagne: string;
  experience: number | null;
  annee: number | null;
  formation: string;
  etablissement: string;
  poste: string;
  employeur: string;
  sources: Record<Exclude<Field, "experience" | "annee">, Source[]>;
};
const pdfCache = new Map<string, string>();
async function pieceText(id: string, mime: string) {
  if (mime !== "application/pdf") return "";
  const cached = pdfCache.get(id);
  if (cached !== undefined) return cached;
  let text = "";
  try {
    const [row] = await query<{ contenu: Buffer }>(
      "SELECT contenu FROM piece WHERE id=$1",
      [id],
    );
    if (row?.contenu) {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(row.contenu));
      const pages = Math.min(pdf.numPages, 20);
      const out = await extractText(pdf, { mergePages: true });
      text = String(out.text).slice(0, 60000);
      if (pages < pdf.numPages) text += " …";
    }
  } catch {
    text = ""; // PDF illisible ou scanné : seul le formulaire est utilisé.
  }
  if (pdfCache.size > 800) pdfCache.clear();
  pdfCache.set(id, text);
  return text;
}
const str = (v: unknown) =>
  typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
const items = (v: unknown) =>
  Array.isArray(v) ? (v as Record<string, unknown>[]) : [];

async function profiles(actor: Actor) {
  const rows = await query<{
    id: string;
    statut: string;
    campagne: string;
    code_candidat: string;
    name: string;
    answers: Record<string, unknown> | null;
    pieces: { id: string; code: string; mime: string }[] | null;
  }>(
    `SELECT d.id,d.statut,c.libelle AS campagne,ca.code_candidat,u.name,
      (SELECT json_object_agg(q.code,r.valeur) FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id) AS answers,
      (SELECT json_agg(json_build_object('id',p.id,'code',k.code,'mime',p.mime)) FROM piece p JOIN categorie_piece_version k ON k.id=p.categorie_version_id
        WHERE p.candidature_id=d.id AND k.code IN ('cv','motivation') AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS pieces
    FROM candidature d JOIN campagne c ON c.id=d.campagne_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
    WHERE d.statut<>'brouillon' AND EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$1 AND p.campagne_id=d.campagne_id)
    ORDER BY u.name LIMIT 3000`,
    [actor.id],
  );
  return Promise.all(
    rows.map(async (r): Promise<Profile> => {
      const a = r.answers ?? {};
      const studies = items(a.autres_etudes);
      const jobs = items(a.autres_experiences);
      const cv: Source[] = [];
      const letter: Source[] = [];
      for (const p of r.pieces ?? []) {
        const text = await pieceText(p.id, p.mime);
        if (text.trim())
          (p.code === "cv" ? cv : letter).push({
            label: p.code === "cv" ? "CV" : "Lettre de motivation",
            text,
          });
      }
      const formation: Source[] = [
        { label: "Dernier diplôme", text: str(a.degree) },
        ...studies.map((s) => ({ label: "Autre formation", text: str(s.intitule) })),
      ].filter((s) => s.text);
      const etablissement: Source[] = [
        { label: "Établissement", text: str(a.school) },
        ...studies.map((s) => ({
          label: "Autre établissement",
          text: str(s.etablissement),
        })),
      ].filter((s) => s.text);
      const poste: Source[] = [
        { label: "Poste actuel", text: str(a.position) },
        ...jobs.map((j) => ({ label: "Autre poste", text: str(j.poste) })),
      ].filter((s) => s.text);
      const employeur: Source[] = [
        { label: "Employeur actuel", text: str(a.company) },
        ...jobs.map((j) => ({ label: "Autre employeur", text: str(j.employeur) })),
      ].filter((s) => s.text);
      const motivation: Source[] = [
        { label: "Motivation", text: str(a.motivation) },
        ...letter,
      ].filter((s) => s.text);
      const nom = [str(a.prenom), str(a.nom)].join(" ").trim() || r.name;
      const statut: Source[] = [
        { label: "Statut", text: `${r.statut} ${STATUS_LABELS[r.statut] ?? ""}` },
      ];
      const nomSources: Source[] = [{ label: "Nom", text: `${nom} ${r.name}` }];
      const years = [Number(a.year), ...studies.map((s) => Number(s.annee))].filter(
        (n) => Number.isFinite(n) && n > 1900,
      );
      return {
        id: r.id,
        nom,
        code: r.code_candidat,
        statut: r.statut,
        campagne: r.campagne,
        experience: Number.isFinite(Number(a.experience)) && a.experience !== null && a.experience !== "" ? Number(a.experience) : null,
        annee: Number.isFinite(Number(a.year)) && a.year ? Number(a.year) : years.length ? Math.max(...years) : null,
        formation: [str(a.degree), ...studies.map((s) => str(s.intitule))].filter(Boolean).join(" · "),
        etablissement: str(a.school),
        poste: str(a.position),
        employeur: str(a.company),
        sources: {
          formation,
          etablissement,
          poste,
          employeur,
          motivation,
          cv,
          statut,
          nom: nomSources,
          tout: [...formation, ...etablissement, ...poste, ...employeur, ...motivation, ...cv],
        },
      };
    }),
  );
}

/* ------------------------------ Application ------------------------------ */

function evaluate(p: Profile, c: Condition) {
  if (NUMERIC.has(c.champ)) {
    const value = c.champ === "experience" ? p.experience : p.annee;
    if (value === null) return { ok: false, unknown: true, reasons: [] as string[], score: 0 };
    const n = Number(c.valeurs[0]);
    const ok = c.operateur === "max" ? value <= n : value >= n;
    const label =
      c.champ === "experience" ? `Expérience : ${value} an${value > 1 ? "s" : ""}` : `Diplôme obtenu en ${value}`;
    return { ok, unknown: false, reasons: ok ? [label] : [], score: ok ? 1 : 0 };
  }
  if (c.champ === "statut") {
    const hit = c.valeurs.map(String).includes(p.statut);
    const ok = c.operateur === "ne_contient_pas" ? !hit : hit;
    return { ok, unknown: false, reasons: [] as string[], score: 0 };
  }
  const sources = p.sources[c.champ as Exclude<Field, "experience" | "annee">];
  const reasons: string[] = [];
  for (const v of c.valeurs) {
    for (const s of sources) {
      const hit = findIn(String(v), s);
      if (hit) {
        reasons.push(hit);
        break;
      }
    }
  }
  if (c.operateur === "ne_contient_pas")
    return { ok: reasons.length === 0, unknown: false, reasons: [], score: 0 };
  return { ok: reasons.length > 0, unknown: false, reasons: reasons.slice(0, 2), score: reasons.length };
}

export function describe(filter: Filter) {
  return filter.conditions.map((c) => {
    const label = FIELD_LABELS[c.champ];
    if (c.champ === "experience")
      return `${label} ${c.operateur === "max" ? "≤" : "≥"} ${c.valeurs[0]} an${Number(c.valeurs[0]) > 1 ? "s" : ""}`;
    if (c.champ === "annee")
      return `${label} ${c.operateur === "max" ? "≤" : "≥"} ${c.valeurs[0]}`;
    const values = c.valeurs
      .map((v) =>
        c.champ === "statut" ? (STATUS_LABELS[String(v)] ?? String(v)) : String(v),
      )
      .join(" ou ");
    return `${label} ${c.operateur === "ne_contient_pas" ? "sans" : ":"} ${values}`;
  });
}

const EXPANSIONS: Record<string, string[]> = {
  rh: ["ressources humaines"],
  grh: ["ressources humaines"],
  info: ["informatique"],
  it: ["informatique"],
  si: ["systemes d information"],
  compta: ["comptabilite"],
  ia: ["intelligence artificielle"],
  ai: ["intelligence artificielle"],
  mkt: ["marketing"],
  ing: ["ingenieur"],
  inge: ["ingenieur"],
  ingenieur: ["ingenierie"],
  logistique: ["supply chain"],
  "supply chain": ["logistique"],
  dg: ["directeur general"],
  ceo: ["directeur general"],
  daf: ["directeur administratif et financier"],
  cfo: ["directeur financier"],
  drh: ["directeur des ressources humaines"],
};
function sanitize(filter: Filter): Filter {
  const conditions: Condition[] = [];
  for (const c of filter.conditions) {
    if (NUMERIC.has(c.champ)) {
      const n = Number(String(c.valeurs[0]).replace(",", "."));
      if (!Number.isFinite(n) || (c.operateur !== "min" && c.operateur !== "max")) continue;
      if (c.champ === "experience" && (n < 0 || n > 60)) continue;
      if (c.champ === "annee" && (n < 1950 || n > 2100)) continue;
      conditions.push({ champ: c.champ, operateur: c.operateur, valeurs: [Math.round(n)] });
      continue;
    }
    const op = c.operateur === "ne_contient_pas" ? "ne_contient_pas" : "contient";
    let values = [...new Set(c.valeurs.map((v) => norm(String(v)).replace(/\s+/g, " ").trim()))]
      .filter((v) => words(v).length);
    if (c.champ !== "statut" && c.champ !== "nom")
      values = [...new Set(values.flatMap((v) => [v, ...(EXPANSIONS[v] ?? [])]))];
    values = values.slice(0, 10);
    if (c.champ === "statut")
      values = values.flatMap((v) => {
        const code = statusCode(v);
        return code ? [code] : [];
      });
    if (values.length) conditions.push({ champ: c.champ, operateur: op, valeurs: values });
  }
  return { conditions, tri: filter.tri ?? "pertinence", limite: filter.limite ?? null };
}
function statusCode(v: string) {
  const t = norm(v);
  if (/non.?recev/.test(t)) return "non_recevable";
  if (/recev/.test(t)) return "recevable";
  if (/incomplet|complement/.test(t)) return "incomplet";
  if (/verif/.test(t)) return "en_verification";
  if (/depos|soumis|submit/.test(t)) return "soumis";
  return null;
}

/* --------------------------- Lecture de la demande --------------------------- */

const SYSTEM = `Tu traduis la demande d’un membre de la coordination de l’Executive MBA du Groupe ISCAE en filtres de recherche sur les dossiers de candidature. Tu ne vois aucun dossier : tu produis seulement un objet JSON.

Champs :
- formation : intitulés des diplômes et formations (ex. master en finance, diplôme d’ingénieur, MBA)
- etablissement : école ou université
- annee : année d’obtention du dernier diplôme (nombre)
- experience : années d’expérience professionnelle (nombre)
- poste : poste occupé, actuel ou passé
- employeur : entreprise, actuelle ou passée
- motivation : texte de motivation et lettre de motivation
- cv : contenu du CV
- statut : soumis, en_verification, incomplet, recevable, non_recevable
- nom : nom ou prénom d’un candidat
- tout : n’importe où dans le dossier

Opérateurs : contient (au moins une des valeurs), ne_contient_pas (aucune des valeurs), min (nombre minimum, inclus), max (nombre maximum, inclus).

Règles :
- Toutes les conditions s’appliquent en même temps (ET). Les valeurs d’une même condition sont des alternatives (OU).
- Corrige les fautes d’orthographe et développe les abréviations : compta → comptabilité, info → informatique, RH → ressources humaines, ingé → ingénieur. Ajoute au plus 2 synonymes ou l’équivalent anglais s’ils aident (finance → finance, financier).
- Les valeurs sont des mots-clés courts en minuscules, jamais des phrases.
- « plus de N ans » → min N+1 ; « au moins N ans » ou « N ans ou plus » → min N ; « moins de N ans » → max N-1 ; « entre A et B ans » → min A et max B.
- Si un filtre précédent est fourni et que la demande l’affine (« parmi eux », « et aussi », « seulement ceux »), recopie ses conditions et ajoute les nouvelles. « enlève » ou « sans le critère » retire la condition. Une demande sans lien repart de zéro.
- N’utilise jamais l’âge, le sexe, la nationalité, la religion ou la situation familiale : ce ne sont pas des critères de sélection. Ignore-les.
- tri : pertinence par défaut, experience_desc pour « les plus expérimentés », annee_desc pour « les plus récemment diplômés », nom pour l’ordre alphabétique.
- limite : le nombre demandé (« les 5 premiers »), sinon null.

Exemple : « les ingés avec plus de 5 ans d’xp » →
{"conditions":[{"champ":"formation","operateur":"contient","valeurs":["ingenieur","ingenierie"]},{"champ":"experience","operateur":"min","valeurs":["6"]}],"tri":"pertinence","limite":null}`;

const FORMAT = {
  type: "object",
  properties: {
    conditions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          champ: { type: "string", enum: FIELDS },
          operateur: {
            type: "string",
            enum: ["contient", "ne_contient_pas", "min", "max"],
          },
          valeurs: { type: "array", items: { type: "string" } },
        },
        required: ["champ", "operateur", "valeurs"],
      },
    },
    tri: { type: "string", enum: SORTS },
    limite: { type: ["integer", "null"] },
  },
  required: ["conditions", "tri", "limite"],
};

async function modelFilter(message: string, previous: Filter | null) {
  const raw = await modelChat(
    SYSTEM,
    `Filtre précédent : ${previous ? JSON.stringify(previous) : "aucun"}\nDemande : ${message}`,
    FORMAT,
  );
  const parsed = filterSchema.safeParse(raw);
  if (!parsed.success) throw new ModelUnavailable("Filtre illisible");
  return parsed.data;
}

const ANCHORS: Record<string, Field> = {
  formation: "formation",
  formations: "formation",
  diplome: "formation",
  diplomes: "formation",
  diplomee: "formation",
  diplomees: "formation",
  etudes: "formation",
  cursus: "formation",
  specialite: "formation",
  background: "formation",
  degree: "formation",
  parcours: "formation",
  ecole: "etablissement",
  universite: "etablissement",
  etablissement: "etablissement",
  poste: "poste",
  postes: "poste",
  fonction: "poste",
  metier: "poste",
  role: "poste",
  comme: "poste",
  chez: "employeur",
  entreprise: "employeur",
  employeur: "employeur",
  societe: "employeur",
  motivation: "motivation",
  lettre: "motivation",
  cv: "cv",
};
const DEGREES = new Set(["master", "licence", "doctorat", "mba", "bachelor", "dut", "bts", "phd", "dess", "dea"]);
const FILLER = new Set(
  "en de d du des dans in la le l un une qui parle parlent mentionne mentionnent contient contiennent evoque cite avec sur ont a ayant leur son sa ses".split(" "),
);
const BREAK = new Set(
  "avec qui ayant dont parmi plus moins au minimum maximum entre ans an annees annee depuis et chez sans sauf hors excluant pas aucun aucune tri trie classe les top".split(" "),
);
const COMMAND = new Set(
  "montre montrez affiche affichez trouve trouvez cherche cherchez selectionne selectionnez liste listez donne donnez moi je veux voudrais stp svp please show find select list give me candidats candidat candidates candidate personnes personne dossiers dossier profils profil ceux celles qui ont a avec tous toutes les des une un leur quels quelles lesquels combien y il".split(" "),
);
function anchorOf(word: string): Field | null {
  if (ANCHORS[word]) return ANCHORS[word];
  if (word.length < 5) return null;
  for (const [k, f] of Object.entries(ANCHORS))
    if (k.length >= 5 && damerau(word, k) <= (k.length >= 8 ? 2 : 1)) return f;
  return null;
}

/** Interprétation sans modèle (démonstration ou IA indisponible), tolérante aux fautes. */
export function ruleFilter(message: string, previous: Filter | null): Filter {
  let t = " " + norm(message).replace(/[’']/g, " ").replace(/\s+/g, " ") + " ";
  const refine = /\b(parmi (eux|elles|ceux|ces|celles)|et aussi|en plus|seulement ceux|seulement celles|affine|garde ceux|uniquement ceux)\b/.test(t);
  let conditions: Condition[] = refine && previous ? [...previous.conditions] : [];
  let tri: Filter["tri"] = refine && previous ? previous.tri : "pertinence";
  let limite: number | null = null;
  const removal = t.match(/\b(?:enleve|enlever|retire|retirer|supprime|supprimer|oublie)\b.*?\b(experience|formation|poste|employeur|motivation|cv|annee|statut|etablissement|ecole)\b/);
  if (removal && previous) {
    const field = (removal[1] === "ecole" ? "etablissement" : removal[1]) as Field;
    return {
      conditions: previous.conditions.filter((c) => c.champ !== field),
      tri: previous.tri,
      limite: previous.limite,
    };
  }
  // Un nombre ou un statut remplace le précédent ; un mot-clé s’ajoute (ET).
  const set = (c: Condition) => {
    const single = NUMERIC.has(c.champ) || c.champ === "statut";
    conditions = conditions.filter(
      (x) =>
        !(x.champ === c.champ && x.operateur === c.operateur) ||
        (!single && JSON.stringify(x.valeurs) !== JSON.stringify(c.valeurs)),
    );
    conditions.push(c);
  };
  const cut = (m: RegExpMatchArray) => {
    t = t.replace(m[0], " § ");
  };
  // Âge : jamais utilisé comme critère.
  const age = t.match(/\b(?:age|agee?s?|ans d age)\b[^§]*?\d+\s*ans/);
  if (age) cut(age);
  let m: RegExpMatchArray | null;
  const Y = "(?:ans|an|annees|annee|years|yrs)";
  if ((m = t.match(new RegExp(`entre (\\d+) et (\\d+) ${Y}`)))) {
    set({ champ: "experience", operateur: "min", valeurs: [Number(m[1])] });
    set({ champ: "experience", operateur: "max", valeurs: [Number(m[2])] });
    cut(m);
  } else {
    if ((m = t.match(new RegExp(`\\b(?:au moins|minimum|min|a partir de)\\s*(\\d+)\\s*${Y}`))) ||
        (m = t.match(new RegExp(`(\\d+)\\s*${Y}[^§\\d]{0,25}?(?:ou plus|et plus|minimum|au moins|\\+)`)))) {
      set({ champ: "experience", operateur: "min", valeurs: [Number(m[1])] });
      cut(m);
    } else if ((m = t.match(new RegExp(`(?:plus de|\\+ de|superieure? a|over|more than|>)\\s*(\\d+)\\s*${Y}`)))) {
      set({ champ: "experience", operateur: "min", valeurs: [Number(m[1]) + 1] });
      cut(m);
    }
    if ((m = t.match(new RegExp(`(?:moins de|less than|<)\\s*(\\d+)\\s*${Y}`)))) {
      set({ champ: "experience", operateur: "max", valeurs: [Math.max(0, Number(m[1]) - 1)] });
      cut(m);
    } else if ((m = t.match(new RegExp(`(?:au plus|maximum|max)\\s*(\\d+)\\s*${Y}`)))) {
      set({ champ: "experience", operateur: "max", valeurs: [Number(m[1])] });
      cut(m);
    }
  }
  if (/plus experimente|plus d anciennete|par experience|plus seniors?|most experienced/.test(t)) tri = "experience_desc";
  else if (/plus recemment|plus recents?|plus jeunes diplomes/.test(t)) tri = "annee_desc";
  else if (/ordre alphabetique|par nom/.test(t)) tri = "nom";
  t = t.replace(/\b(?:d )?(?:experiences?|xp|exp)\b(?: professionnelles?| pro)?/g, " ");
  if ((m = t.match(/\b(?:apres|depuis|after|since)\s+((?:19|20)\d{2})\b/))) {
    set({ champ: "annee", operateur: "min", valeurs: [Number(m[1])] });
    cut(m);
  }
  if ((m = t.match(/\b(?:avant|before)\s+((?:19|20)\d{2})\b/))) {
    set({ champ: "annee", operateur: "max", valeurs: [Number(m[1])] });
    cut(m);
  }
  if ((m = t.match(/\b(?:les|top)\s*(\d{1,3})\b(?!\s*(?:ans|an|annees|annee|years))(?:\s+(?:premiers|meilleurs|profils|candidats|dossiers))?/))) {
    limite = Math.min(200, Number(m[1]));
    cut(m);
  }
  t = t.replace(/\bplus (?:experimentee?s?|seniors?|recents?|recemment diplomes?)\b/g, " § ");
  const status = t.match(/\b(non recevables?|recevables?|incomplets?|en verification|deposes?|soumis)\b/);
  if (status) {
    const code = statusCode(status[1]);
    if (code) set({ champ: "statut", operateur: "contient", valeurs: [code] });
    cut(status);
  }
  // Mots-clés introduits par un repère (formation, poste, chez, CV…).
  const tokens = t.split(/\s+/).filter(Boolean);
  const used = new Set<number>();
  const groups = new Map<string, { field: Field; negative: boolean; values: string[] }>();
  const add = (field: Field, negative: boolean, values: string[]) => {
    const key = field + (negative ? "-" : "+");
    const g = groups.get(key) ?? { field, negative, values: [] };
    g.values.push(...values);
    groups.set(key, g);
  };
  const negated = (i: number) =>
    tokens
      .slice(Math.max(0, i - 3), i)
      .some((x) => /^(sans|sauf|hors|excluant|aucun|aucune|pas)$/.test(x));
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i];
    let field = anchorOf(w);
    let prefix = "";
    if (!field && DEGREES.has(w)) {
      field = "formation";
      prefix = w;
    }
    if (!field && /^ing(e|es|enieurs?|enierie|s)?$/.test(w)) {
      add("formation", negated(i), ["ingenieur"]);
      used.add(i);
      continue;
    }
    if (!field) continue;
    used.add(i);
    let j = i + 1;
    while (j < tokens.length && FILLER.has(tokens[j])) used.add(j++);
    const values: string[] = [];
    let current: string[] = [];
    for (; j < tokens.length; j++) {
      const x = tokens[j];
      if (x === "§" || BREAK.has(x) || /^\d+$/.test(x) || anchorOf(x)) break;
      used.add(j);
      if (x === "ou" || x === "or" || x === "/" || x === ",") {
        if (current.length) values.push(current.join(" "));
        current = [];
      } else if (!FILLER.has(x) || current.length) current.push(x);
    }
    if (current.length) values.push(current.join(" "));
    i = j - 1;
    const clean = values.map((v) => v.replace(/\b(?:en|de|des|du|la|le|les)$/, "").trim()).filter(Boolean);
    if (prefix)
      add(field, negated(i), clean.length ? clean.map((v) => `${prefix} ${v}`) : [prefix]);
    else if (clean.length) add(field, negated(i), clean);
  }
  for (const g of groups.values())
    set({
      champ: g.field,
      operateur: g.negative ? "ne_contient_pas" : "contient",
      valeurs: [...new Set(g.values)].slice(0, 8),
    });
  // Repli : sans repère reconnu, les mots restants sont cherchés partout.
  if (!groups.size) {
    const rest = tokens
      .filter((w, i) => !used.has(i) && w !== "§" && !COMMAND.has(w) && !FILLER.has(w) && !BREAK.has(w) && !/^\d+$/.test(w) && w.length > 2)
      .filter((w) => !/^(ou|or|et|and)$/.test(w));
    if (rest.length) set({ champ: "tout", operateur: "contient", valeurs: [...new Set(rest)].slice(0, 8) });
  }
  return { conditions, tri, limite };
}

/* ---------------------------------- Point d’entrée ---------------------------------- */

export async function selectionSearch(
  actor: Actor,
  body: z.infer<typeof selectionRequest>,
  demo: boolean,
) {
  ensure(
    actor.roles.includes("coordination"),
    403,
    "DROIT_INSTRUCTION_REQUIS",
    "Assistant réservé à la coordination.",
  );
  const remarks: string[] = [];
  let provider: "ollama" | "regles" = "regles";
  let filter: Filter;
  if (body.filtre) filter = body.filtre;
  else if (assistantProvider(demo) === "ollama") {
    try {
      filter = await modelFilter(body.message!, body.precedent ?? null);
      provider = "ollama";
      if (!filter.conditions.length) {
        const rules = ruleFilter(body.message!, body.precedent ?? null);
        if (rules.conditions.length) {
          filter = rules;
          provider = "regles";
        }
      }
    } catch (e) {
      if (!(e instanceof ModelUnavailable)) throw e;
      filter = ruleFilter(body.message!, body.precedent ?? null);
      remarks.push("L’IA ne répond pas : j’ai utilisé la lecture simplifiée de votre demande.");
    }
  } else filter = ruleFilter(body.message!, body.precedent ?? null);
  filter = sanitize(filter);
  const all = await profiles(actor);
  const scored: { p: Profile; score: number; reasons: string[] }[] = [];
  let unknown = 0;
  for (const p of all) {
    let ok = true,
      score = 0,
      missing = false;
    const reasons: string[] = [];
    for (const c of filter.conditions) {
      const r = evaluate(p, c);
      if (r.unknown) missing = true;
      if (!r.ok) {
        ok = false;
        break;
      }
      score += r.score;
      reasons.push(...r.reasons);
    }
    if (ok) scored.push({ p, score, reasons: [...new Set(reasons)].slice(0, 4) });
    else if (missing) unknown++;
  }
  const by: Record<Filter["tri"], (a: (typeof scored)[number], b: (typeof scored)[number]) => number> = {
    pertinence: (a, b) => b.score - a.score || (b.p.experience ?? -1) - (a.p.experience ?? -1),
    experience_desc: (a, b) => (b.p.experience ?? -1) - (a.p.experience ?? -1),
    experience_asc: (a, b) => (a.p.experience ?? 999) - (b.p.experience ?? 999),
    annee_desc: (a, b) => (b.p.annee ?? 0) - (a.p.annee ?? 0),
    annee_asc: (a, b) => (a.p.annee ?? 9999) - (b.p.annee ?? 9999),
    nom: (a, b) => a.p.nom.localeCompare(b.p.nom, "fr"),
  };
  scored.sort(by[filter.tri]);
  const total = scored.length;
  const shown = scored.slice(0, Math.min(filter.limite ?? 50, 50));
  if (unknown)
    remarks.push(
      `${unknown} dossier${unknown > 1 ? "s" : ""} écarté${unknown > 1 ? "s" : ""} faute d’information (expérience ou année non renseignée).`,
    );
  if (!filter.conditions.length)
    remarks.push("Je n’ai repéré aucun critère : voici tous les dossiers déposés. Essayez par exemple « formation en finance avec au moins 5 ans d’expérience ».");
  await transaction(async (client) => {
    await client.query(
      "INSERT INTO audit(acteur_id,action,cible_type,cible_id,apres) VALUES($1,'recherche_assistee','compte',$1,$2::jsonb)",
      [actor.id, JSON.stringify({ criteres: filter.conditions.length, resultats: total })],
    );
  });
  return {
    provider,
    filtre: filter,
    etiquettes: describe(filter),
    total,
    analyses: all.length,
    remarques: remarks,
    /** Tous les dossiers retenus (dans la limite demandée), pour cocher une liste ailleurs. */
    ids: scored.slice(0, Math.min(filter.limite ?? 2000, 2000)).map(({ p }) => p.id),
    items: shown.map(({ p, reasons }) => ({
      id: p.id,
      nom: p.nom,
      code: p.code,
      statut: p.statut,
      statutLibelle: STATUS_LABELS[p.statut] ?? p.statut,
      campagne: p.campagne,
      formation: p.formation,
      etablissement: p.etablissement,
      annee: p.annee,
      experience: p.experience,
      poste: p.poste,
      employeur: p.employeur,
      raisons: reasons,
    })),
  };
}
