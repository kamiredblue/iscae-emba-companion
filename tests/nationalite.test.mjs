import assert from "node:assert/strict";
import test from "node:test";
import { nationalityOf, normalizeNationality } from "../src/lib/nationalite.ts";
import { directAnswer } from "../src/lib/conversation.ts";
import { validatedAnswers } from "../src/server/validation.ts";
import { cvAnswers, ruleCv } from "../src/lib/cv.ts";

test("a nationality written freely is stored in its usual form", () => {
  for (const text of [
    "marocain",
    "Marocaine",
    "MAROCAIN",
    "je suis marocain",
    "Je suis marocaine.",
    "je suis de nationalité marocaine",
    "Ma nationalité est marocaine",
    "Nationalité : marocaine",
    "c’est marocain",
    "Maroc",
    "moroccan",
  ])
    assert.equal(nationalityOf(text), "Marocaine", text);
  assert.equal(nationalityOf("français"), "Française");
  assert.equal(nationalityOf("algérien"), "Algérienne");
  assert.equal(nationalityOf("sénégalais"), "Sénégalaise");
  assert.equal(nationalityOf("turc"), "Turque");
});

test("double nationalities and unlisted adjectives", () => {
  assert.equal(nationalityOf("j’ai la double nationalité marocaine et française"), "Marocaine et Française");
  assert.equal(nationalityOf("marocain/français"), "Marocaine et Française");
  assert.equal(nationalityOf("géorgien"), "Géorgienne");
  assert.equal(nationalityOf("estonien"), "Estonienne");
  // Un texte qui n’est pas une nationalité n’est pas transformé.
  assert.equal(nationalityOf("je suis né au Maroc"), null);
  assert.equal(nationalityOf("je suis ingénieur chez OCP"), null);
  assert.equal(normalizeNationality("Kenya"), "Kenya");
});

const nationalite = {
  id: "nat",
  code: "nationalite",
  libelle: "Nationalité",
  rubrique: "Identité",
  type: "texte",
  obligatoire: false,
  options: {},
  ordre: 0,
};

test("every mode stores « Marocaine »: form, conversation and CV", () => {
  // Formulaire et assistant : le serveur normalise avant l’enregistrement.
  assert.deepEqual(validatedAnswers([nationalite], { nationalite: "je suis marocain" }), {
    nationalite: "Marocaine",
  });
  assert.deepEqual(validatedAnswers([nationalite], { nationalite: "marocain" }), {
    nationalite: "Marocaine",
  });
  // Conversation : la réponse courte est comprise directement.
  assert.deepEqual(directAnswer(nationalite, "je suis marocain"), { value: "Marocaine" });
  assert.deepEqual(directAnswer(nationalite, "j’ai la nationalité marocaine"), { value: "Marocaine" });
  // CV : « Nationalité : marocain ».
  const profile = ruleCv("Karim ALAOUI\nNationalité : marocain");
  assert.equal(cvAnswers(profile, [{ code: "nationalite", type: "texte" }]).nationalite, "Marocaine");
});
