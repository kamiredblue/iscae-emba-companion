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
