/**
 * Répartition des candidats présélectionnés entre les jurys de l’oral.
 *
 * Objectif : des jurys de même taille (à une personne près) et une bonne
 * diversité dans chacun : femmes et hommes, âge moyen, type de diplôme et
 * secteur d’activité. Critères proposés pour la démonstration, à valider par
 * l’ISCAE. Le calcul est déterministe : mêmes candidats, même résultat.
 */

export type ProfilJury = {
  id: string;
  sexe: string | null;
  age: number | null;
  diplome: string;
  secteur: string;
};

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Famille de diplôme d’après l’intitulé libre (« Master en finance » → « Master / Bac+5 »). */
export function diplomaFamily(degree: unknown) {
  const d = typeof degree === "string" ? plain(degree) : "";
  if (!d.trim()) return "Non renseigné";
  if (/doctorat|phd|doctorate|these/.test(d)) return "Doctorat";
  if (/medecin|medecine|pharmac|dentaire|veterinaire/.test(d))
    return "Médecine / Pharmacie";
  if (/ingenieu|engineer/.test(d)) return "Ingénieur";
  if (/\bmba\b|master|mastere|\bdess\b|\bdea\b|\bmsc\b|bac\s*\+\s*5|grande ecole|iscae|encg|\bese\b/.test(d))
    return "Master / Bac+5";
  if (/licence|bachelor|bac\s*\+\s*[34]|\bdut\b|\bbts\b|\bdeug\b/.test(d))
    return "Licence / Bac+3";
  return "Autre diplôme";
}

/** Âge en années révolues à la date donnée, d’après « AAAA-MM-JJ ». */
export function ageOf(birth: unknown, today = new Date()) {
  if (typeof birth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(birth))
    return null;
  const [y, m, d] = birth.split("-").map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d))
    age--;
  return age >= 15 && age <= 100 ? age : null;
}

/** Profil utile à la répartition, à partir des réponses du dossier. */
export function profileOf(
  id: string,
  answers: Record<string, unknown> | null | undefined,
  today = new Date(),
): ProfilJury {
  const a = answers ?? {};
  const sexe = typeof a.sexe === "string" && a.sexe ? a.sexe : null;
  const secteur =
    typeof a.secteur === "string" && a.secteur.trim()
      ? a.secteur.trim()
      : "Non renseigné";
  return {
    id,
    sexe,
    age: ageOf(a.naissance, today),
    diplome: diplomaFamily(a.degree),
    secteur,
  };
}

type Attr = "sexe" | "diplome" | "secteur";
const ATTRS: { key: Attr; weight: number }[] = [
  { key: "sexe", weight: 3 },
  { key: "diplome", weight: 2 },
  { key: "secteur", weight: 2 },
];
const AGE_WEIGHT = 1.5;
const valueOf = (p: ProfilJury, a: Attr) => p[a] ?? "Non renseigné";

/** Petit hachage stable pour départager sans hasard. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Répartit `people` entre `n` jurys. Renvoie, pour chaque jury (0 à n−1), la liste
 * des identifiants. Tailles égales à une personne près.
 */
export function distribute(people: ProfilJury[], n: number): string[][] {
  const juries = Math.max(1, Math.floor(n));
  if (!people.length) return Array.from({ length: juries }, () => []);
  const N = people.length;
  const base = Math.floor(N / juries);
  const extra = N % juries;
  const capacity = Array.from({ length: juries }, (_, j) => base + (j < extra ? 1 : 0));

  // Fréquence globale de chaque valeur : les profils rares sont placés en premier.
  const freq = new Map<string, number>();
  for (const p of people)
    for (const { key } of ATTRS) {
      const k = key + ":" + valueOf(p, key);
      freq.set(k, (freq.get(k) ?? 0) + 1);
    }
  const ages = people.map((p) => p.age).filter((a): a is number => a !== null);
  const meanAge = ages.length ? ages.reduce((s, a) => s + a, 0) / ages.length : 0;
  const ageVar = ages.length
    ? Math.max(1, ages.reduce((s, a) => s + (a - meanAge) ** 2, 0) / ages.length)
    : 1;
  const share = (key: Attr, value: string) => (freq.get(key + ":" + value) ?? 0) / N;

  const order = [...people].sort((x, y) => {
    const rx = ATTRS.reduce((s, a) => s + (freq.get(a.key + ":" + valueOf(x, a.key)) ?? 0), 0);
    const ry = ATTRS.reduce((s, a) => s + (freq.get(a.key + ":" + valueOf(y, a.key)) ?? 0), 0);
    return rx - ry || hash(x.id) - hash(y.id);
  });

  const members: ProfilJury[][] = Array.from({ length: juries }, () => []);
  const counts = Array.from({ length: juries }, () => new Map<string, number>());
  const ageSum = Array(juries).fill(0);
  const ageCount = Array(juries).fill(0);
  const count = (j: number, key: Attr, value: string) =>
    counts[j].get(key + ":" + value) ?? 0;
  const add = (j: number, p: ProfilJury, sign: 1 | -1) => {
    for (const { key } of ATTRS) {
      const k = key + ":" + valueOf(p, key);
      counts[j].set(k, (counts[j].get(k) ?? 0) + sign);
    }
    if (p.age !== null) {
      ageSum[j] += sign * p.age;
      ageCount[j] += sign;
    }
  };

  // 1. Placement glouton : chaque candidat va dans le jury où son profil est le moins représenté.
  for (const p of order) {
    let best = -1,
      bestCost = Infinity;
    for (let j = 0; j < juries; j++) {
      if (members[j].length >= capacity[j]) continue;
      let cost = 0;
      for (const { key, weight } of ATTRS) {
        const v = valueOf(p, key);
        const expected = share(key, v) * capacity[j];
        cost += weight * ((count(j, key, v) + 1 - expected) ** 2 - (count(j, key, v) - expected) ** 2);
      }
      if (p.age !== null && ageCount[j] > 0) {
        const after = (ageSum[j] + p.age) / (ageCount[j] + 1);
        cost += (AGE_WEIGHT * ((after - meanAge) ** 2 - (ageSum[j] / ageCount[j] - meanAge) ** 2)) / ageVar;
      }
      cost += members[j].length * 1e-6; // départage : le jury le moins rempli
      if (cost < bestCost) {
        bestCost = cost;
        best = j;
      }
    }
    members[best].push(p);
    add(best, p, 1);
  }

  // 2. Amélioration : on échange deux candidats tant que la diversité s’améliore.
  const juryCost = (j: number) => {
    let cost = 0;
    const size = members[j].length;
    const seen = new Set<string>();
    for (const q of people)
      for (const { key, weight } of ATTRS) {
        const v = valueOf(q, key);
        const k = key + ":" + v;
        if (seen.has(k)) continue;
        seen.add(k);
        cost += weight * (count(j, key, v) - share(key, v) * size) ** 2;
      }
    if (ageCount[j] > 0)
      cost += (AGE_WEIGHT * ageCount[j] * (ageSum[j] / ageCount[j] - meanAge) ** 2) / ageVar;
    return cost;
  };
  for (let pass = 0; pass < 12; pass++) {
    let improved = false;
    for (let a = 0; a < juries; a++)
      for (let b = a + 1; b < juries; b++)
        for (let i = 0; i < members[a].length; i++)
          for (let k = 0; k < members[b].length; k++) {
            const x = members[a][i],
              y = members[b][k];
            if (ATTRS.every(({ key }) => valueOf(x, key) === valueOf(y, key)) && x.age === y.age)
              continue;
            const before = juryCost(a) + juryCost(b);
            add(a, x, -1);
            add(b, y, -1);
            add(a, y, 1);
            add(b, x, 1);
            members[a][i] = y;
            members[b][k] = x;
            if (juryCost(a) + juryCost(b) < before - 1e-9) {
              improved = true;
              continue;
            }
            add(a, y, -1);
            add(b, x, -1);
            add(a, x, 1);
            add(b, y, 1);
            members[a][i] = x;
            members[b][k] = y;
          }
    if (!improved) break;
  }
  return members.map((list) => list.map((p) => p.id));
}

export type JuryStats = {
  total: number;
  femmes: number;
  hommes: number;
  ageMoyen: number | null;
  diplomes: [string, number][];
  secteurs: [string, number][];
};
/** Composition d’un groupe de candidats, pour l’affichage. */
export function statsOf(list: ProfilJury[]): JuryStats {
  const tally = (key: "diplome" | "secteur") => {
    const m = new Map<string, number>();
    for (const p of list) m.set(p[key], (m.get(p[key]) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  };
  const ages = list.map((p) => p.age).filter((a): a is number => a !== null);
  return {
    total: list.length,
    femmes: list.filter((p) => p.sexe === "Femme").length,
    hommes: list.filter((p) => p.sexe === "Homme").length,
    ageMoyen: ages.length ? ages.reduce((s, a) => s + a, 0) / ages.length : null,
    diplomes: tally("diplome"),
    secteurs: tally("secteur"),
  };
}

/** Nom du jury n° i : « Jury A », « Jury B »… puis « Jury AA ». */
export function juryName(i: number) {
  let s = "";
  let n = i;
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return "Jury " + s;
}
