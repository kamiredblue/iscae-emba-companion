import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ageOf,
  diplomaFamily,
  distribute,
  juryName,
  profileOf,
  statsOf,
} from "../src/lib/repartition.ts";

const sectors = ["Banque / Finance / Assurance", "Industrie", "Administration publique", "Télécoms / Informatique", "Conseil / Services"];
const degrees = ["Master en finance", "Diplôme d’ingénieur d’État", "Licence en gestion", "Doctorat en économie", "MBA"];
const people = Array.from({ length: 35 }, (_, i) =>
  profileOf("c" + String(i).padStart(2, "0"), {
    sexe: i % 3 === 0 ? "Femme" : "Homme",
    naissance: `${1975 + (i % 17)}-0${1 + (i % 9)}-15`,
    degree: degrees[(i * 7) % degrees.length],
    secteur: sectors[(i * 3) % sectors.length],
  }, new Date("2026-12-14")),
);

test("familles de diplôme et âge", () => {
  assert.equal(diplomaFamily("Diplôme d’ingénieur d’État en génie civil"), "Ingénieur");
  assert.equal(diplomaFamily("Master spécialisé audit"), "Master / Bac+5");
  assert.equal(diplomaFamily("Licence professionnelle"), "Licence / Bac+3");
  assert.equal(diplomaFamily(""), "Non renseigné");
  assert.equal(ageOf("1988-12-15", new Date("2026-12-14")), 37);
  assert.equal(ageOf("1988-12-14", new Date("2026-12-14")), 38);
  assert.equal(ageOf("pas une date"), null);
  assert.equal(juryName(0), "Jury A");
  assert.equal(juryName(26), "Jury AA");
});

test("répartition : tailles égales, chacun une seule fois, déterministe", () => {
  const juries = distribute(people, 4);
  assert.equal(juries.length, 4);
  const sizes = juries.map((j) => j.length).sort();
  assert.deepEqual(sizes, [8, 9, 9, 9]);
  const all = juries.flat();
  assert.equal(new Set(all).size, 35);
  assert.deepEqual(distribute([...people].reverse(), 4).map((j) => [...j].sort()).sort(), juries.map((j) => [...j].sort()).sort());
});

test("répartition : diversité femmes / hommes et âge moyen proches", () => {
  const juries = distribute(people, 4);
  const stats = juries.map((ids) => statsOf(people.filter((p) => ids.includes(p.id))));
  const women = stats.map((s) => s.femmes);
  assert.ok(Math.max(...women) - Math.min(...women) <= 1, "femmes : " + women);
  const ages = stats.map((s) => s.ageMoyen);
  assert.ok(Math.max(...ages) - Math.min(...ages) < 3, "âges : " + ages);
  for (const s of stats) assert.ok(s.secteurs.length >= 3, "secteurs variés");
});

test("cas limites", () => {
  assert.deepEqual(distribute([], 3), [[], [], []]);
  assert.deepEqual(distribute(people.slice(0, 2), 5).map((j) => j.length), [1, 1, 0, 0, 0]);
});
