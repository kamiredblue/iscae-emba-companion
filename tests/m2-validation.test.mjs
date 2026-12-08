import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  validateNotes,
  weightedGrade,
  createGridSchema,
  ruleSchema,
  slotSchema,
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
    slotSchema.safeParse({
      commissionId: randomUUID(),
      lieu: "Salle",
      debut: "2027-01-01T10:00:00Z",
      fin: "2027-01-01T09:00:00Z",
    }).success,
    false,
  );
  assert.equal(
    ruleSchema.safeParse({
      nature: "fictive",
      reference: "Recette",
      confirmation: true,
      algorithmeCode: "moyenne_ponderee_sur20",
      coefficients: { [first]: 0 },
      decimales: 2,
    }).success,
    false,
  );
});
test("M2: CSV garde les accents et neutralise les formules", () => {
  assert.equal(csvCell("Écrit;oral"), '"Écrit;oral"');
  assert.equal(csvCell('a"b'), '"a""b"');
  for (const v of ["=1+1", "+CMD", "-2+3", "@SUM(A1)", "\t=1", "  =1"])
    assert.ok(csvCell(v).startsWith("\"'"));
});
