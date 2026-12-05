import assert from "node:assert/strict";
import test from "node:test";
import { validatedAnswers } from "../src/server/validation.ts";
const questions = [
  {
    id: "n",
    code: "year",
    libelle: "Année",
    type: "nombre",
    obligatoire: true,
    options: { min: 1950, max: 2100 },
  },
  {
    id: "b",
    code: "exactitude",
    libelle: "Exactitude",
    type: "booleen",
    obligatoire: true,
    options: {},
  },
  {
    id: "d",
    code: "date",
    libelle: "Date",
    type: "date",
    obligatoire: false,
    options: {},
  },
];
test("drafts permit missing fields; deposits validate required types and declarations", () => {
  assert.deepEqual(validatedAnswers(questions, {}), {});
  assert.throws(() => validatedAnswers(questions, {}, true), /obligatoire/);
  assert.throws(
    () => validatedAnswers(questions, { year: "2024" }),
    /invalide/,
  );
  assert.throws(() => validatedAnswers(questions, { year: 1800 }), /invalide/);
  assert.throws(
    () => validatedAnswers(questions, { year: 2024, exactitude: false }, true),
    /obligatoire/,
  );
  assert.throws(
    () => validatedAnswers(questions, { date: "2026-02-31" }),
    /invalide/,
  );
  assert.deepEqual(
    validatedAnswers(questions, { year: 2024, exactitude: true }, true),
    { year: 2024, exactitude: true },
  );
});
test("unknown question codes are refused before writes", () =>
  assert.throws(
    () => validatedAnswers(questions, { role: "coordination" }),
    /absente/,
  ));
test("repeatable groups keep filled items and enforce item fields at deposit", () => {
  const group = [
    {
      id: "g",
      code: "autres_experiences",
      libelle: "Autres expériences",
      type: "groupe",
      obligatoire: false,
      options: {
        element: "Expérience",
        champs: [
          { code: "poste", libelle: "Poste", type: "texte", obligatoire: true },
          {
            code: "debut",
            libelle: "Année de début",
            type: "nombre",
            min: 1950,
            max: 2100,
            obligatoire: true,
          },
          {
            code: "fin",
            libelle: "Année de fin",
            type: "nombre",
            min: 1950,
            max: 2100,
          },
        ],
      },
    },
  ];
  // Brouillon : éléments vides ignorés, cases vides retirées.
  assert.deepEqual(
    validatedAnswers(group, {
      autres_experiences: [{}, { poste: "Contrôleur", debut: 2015, fin: "" }],
    }),
    { autres_experiences: [{ poste: "Contrôleur", debut: 2015 }] },
  );
  // Brouillon partiel accepté, dépôt refusé tant qu’un champ obligatoire manque.
  assert.deepEqual(
    validatedAnswers(group, { autres_experiences: [{ poste: "Analyste" }] }),
    { autres_experiences: [{ poste: "Analyste" }] },
  );
  assert.throws(
    () =>
      validatedAnswers(
        group,
        { autres_experiences: [{ poste: "Analyste" }] },
        true,
      ),
    /Expérience 1.*Année de début/,
  );
  // Champ inconnu ou année hors bornes refusés.
  assert.throws(
    () => validatedAnswers(group, { autres_experiences: [{ salaire: "10" }] }),
    /invalide/,
  );
  assert.throws(
    () =>
      validatedAnswers(group, {
        autres_experiences: [{ poste: "X", debut: 1800 }],
      }),
    /invalide/,
  );
  // Rubrique facultative : un dépôt sans élément passe.
  assert.deepEqual(validatedAnswers(group, { autres_experiences: [] }, true), {
    autres_experiences: [],
  });
});
