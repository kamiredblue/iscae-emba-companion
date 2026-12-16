import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  validateNotes,
  weightedGrade,
  createGridSchema,
  ruleSchema,
  writtenSlotSchema,
} from "../src/server/m2-validation.ts";
import { csvCell } from "../src/server/m2-exports.ts";
const first = randomUUID(),
  second = randomUUID();
const criteria = [
  {
    id: first,
    note_min: 0,
    note_max: 20,
    coefficient: 2,
    commentaire_requis: true,
    libelle: "Analyse",
  },
  {
    id: second,
    note_min: 0,
    note_max: 10,
    coefficient: 1,
    commentaire_requis: false,
    libelle: "Expression",
  },
];
test("M2: brouillon partiel, bornes, critère étranger et doublons", () => {
  assert.doesNotThrow(() =>
    validateNotes(criteria, [
      { critereId: first, valeur: null, commentaire: "" },
    ]),
  );
  for (const valeur of [-1, 21, NaN, Infinity])
    assert.throws(
      () =>
        validateNotes(criteria, [
          { critereId: first, valeur, commentaire: "" },
        ]),
      /barème/,
    );
  assert.throws(
    () =>
      validateNotes(criteria, [
        { critereId: randomUUID(), valeur: 2, commentaire: "" },
      ]),
    /absent/,
  );
  assert.throws(
    () =>
      validateNotes(criteria, [
        { critereId: first, valeur: 2, commentaire: "" },
        { critereId: first, valeur: 2, commentaire: "" },
      ]),
    /plusieurs/,
  );
});
test("M2: validation complète, commentaire conseillé mais jamais obligatoire", () => {
  assert.throws(() => validateNotes(criteria, [], true), /manquante/);
  const notes = [
    { critereId: first, valeur: 16, commentaire: "" },
    { critereId: second, valeur: 8, commentaire: "" },
  ];
  assert.doesNotThrow(() => validateNotes(criteria, notes, true));
  notes[0].commentaire = "Argumentaire";
  assert.doesNotThrow(() => validateNotes(criteria, notes, true));
});
test("M2: grille en points (5 + 6 + 9 = 20) : la note est la somme des points", () => {
  const ids = [randomUUID(), randomUUID(), randomUUID()];
  const grid = [5, 6, 9].map((max, i) => ({
    id: ids[i],
    note_min: 0,
    note_max: max,
    coefficient: 1,
    commentaire_requis: false,
    libelle: "Critère " + i,
  }));
  assert.equal(
    weightedGrade(grid, [
      { critere_id: ids[0], valeur: 4 },
      { critere_id: ids[1], valeur: 5.5 },
      { critere_id: ids[2], valeur: 7 },
    ]),
    16.5,
  );
});
test("M2: algorithme explicite normalisé et pondéré, aucune note implicite", () => {
  assert.equal(
    weightedGrade(criteria, [
      { critere_id: first, valeur: 16 },
      { critere_id: second, valeur: 8 },
    ]),
    16,
  );
  assert.equal(
    weightedGrade(criteria, [{ critere_id: first, valeur: 16 }]),
    null,
  );
  assert.equal(
    weightedGrade(criteria, [
      { critere_id: first, valeur: null },
      { critere_id: second, valeur: 8 },
    ]),
    null,
  );
});
test("M2: grilles, créneaux et règles rejettent les paramètres incohérents", () => {
  const criterion = {
    code: "a",
    libelle: "Analyse",
    noteMin: 0,
    noteMax: 20,
    coefficient: 1,
    commentaireRequis: true,
  };
  assert.equal(
    createGridSchema.safeParse({
      code: "G",
      libelle: "Grille",
      criteres: [criterion, { ...criterion }],
    }).success,
    false,
  );
  assert.equal(
    createGridSchema.safeParse({
      code: "G",
      libelle: "Grille",
      criteres: [{ ...criterion, noteMax: 0 }],
    }).success,
    false,
  );
  assert.equal(
    writtenSlotSchema.safeParse({
      correcteurId: randomUUID(),
      lieu: "Salle",
      debut: "2027-01-01T10:00:00Z",
      fin: "2027-01-01T09:00:00Z",
    }).success,
    false,
  );
  assert.equal(
    ruleSchema.safeParse({
      coefficients: { [first]: 0 },
      decimales: 2,
      seuil: null,
    }).success,
    false,
  );
  assert.equal(
    ruleSchema.safeParse({ coefficients: { [first]: 1 }, decimales: 2, seuil: 21 }).success,
    false,
  );
  assert.equal(
    ruleSchema.safeParse({ coefficients: { [first]: 1 }, decimales: 2, seuil: 12 }).success,
    true,
  );
  // Critère en points : minimum 0 et coefficient 1 par défaut.
  const parsed = createGridSchema.parse({
    code: "ORAL",
    libelle: "Oral",
    criteres: [{ code: "presentation", libelle: "Présentation", noteMax: 5 }],
  });
  assert.equal(parsed.criteres[0].noteMin, 0);
  assert.equal(parsed.criteres[0].coefficient, 1);
});
test("M2: CSV garde les accents et neutralise les formules", () => {
  assert.equal(csvCell("Écrit;oral"), '"Écrit;oral"');
  assert.equal(csvCell('a"b'), '"a""b"');
  for (const v of ["=1+1", "+CMD", "-2+3", "@SUM(A1)", "\t=1", "  =1"])
    assert.ok(csvCell(v).startsWith("\"'"));
});

test("oral : la pause est facultative, avec un début et une fin", async () => {
  const { oralPlanSchema } = await import("../src/server/m2-validation.ts");
  const base = { lieu: "Salle A", debut: "2027-01-16T09:00:00+01:00", duree: 30 };
  assert.ok(oralPlanSchema.safeParse(base).success);
  assert.ok(
    oralPlanSchema.safeParse({
      ...base,
      pauseDebut: "2027-01-16T12:30:00+01:00",
      pauseFin: "2027-01-16T13:30:00+01:00",
    }).success,
  );
  // Début sans fin, fin avant le début, pause trop longue : refusés.
  assert.ok(!oralPlanSchema.safeParse({ ...base, pauseDebut: "2027-01-16T12:30:00+01:00" }).success);
  assert.ok(
    !oralPlanSchema.safeParse({
      ...base,
      pauseDebut: "2027-01-16T13:30:00+01:00",
      pauseFin: "2027-01-16T12:30:00+01:00",
    }).success,
  );
  assert.ok(
    !oralPlanSchema.safeParse({
      ...base,
      pauseDebut: "2027-01-16T09:00:00+01:00",
      pauseFin: "2027-01-16T14:00:00+01:00",
    }).success,
  );
});
