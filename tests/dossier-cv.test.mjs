import assert from "node:assert/strict";
import test from "node:test";
import { cvAnswers, inCv, mergeCv, minimizeCv, ruleCv } from "../src/lib/cv.ts";
import {
  alertFor,
  alertsOf,
  guessCategory,
  identityKey,
  isEmptyAnswer,
  labelFor,
  normalizeIdentifier,
} from "../src/lib/dossier.ts";
import { directAnswer, naturalQuestion } from "../src/lib/conversation.ts";

const q = (code, libelle, type, options = {}, extra = {}) => ({
  code,
  libelle,
  type,
  obligatoire: true,
  options,
  rubrique: "Identité",
  ordre: 0,
  ...extra,
});
const typePiece = q("type_piece_identite", "Pièce d’identité", "choix", {
  choix: ["CIN", "Passeport", "Carte de séjour"],
});
const numero = q("numero_piece_identite", "Numéro de la pièce d’identité", "texte", {
  maxLength: 40,
  format: "identifiant",
  cleUnique: { type: "type_piece_identite" },
  libelleSelon: {
    question: "type_piece_identite",
    valeurs: {
      CIN: "Numéro de CIN",
      Passeport: "Numéro de passeport",
      "Carte de séjour": "Numéro de la carte de séjour",
    },
  },
});
const experience = q("experience", "Années d’expérience", "nombre", {
  min: 0,
  max: 60,
  alerteMin: { valeur: 5, message: "Moins de 5 ans d’expérience" },
});

test("identity numbers are normalized and form a unique key per document type", () => {
  assert.equal(normalizeIdentifier(" ab-123.456 "), "AB123456");
  assert.equal(identityKey([experience], {}), undefined);
  assert.equal(identityKey([typePiece, numero], { numero_piece_identite: "AB123456" }), null);
  assert.equal(
    identityKey([typePiece, numero], { type_piece_identite: "CIN", numero_piece_identite: "x1" }),
    null,
  );
  assert.deepEqual(
    identityKey([typePiece, numero], {
      type_piece_identite: "Passeport",
      numero_piece_identite: "ab 12 34 56",
    }),
    { type: "Passeport", numero: "AB123456" },
  );
});

test("the number label follows the chosen document", () => {
  assert.equal(labelFor(numero, { type_piece_identite: "Passeport" }), "Numéro de passeport");
  assert.equal(labelFor(numero, {}), "Numéro de la pièce d’identité");
  assert.match(naturalQuestion(numero, { type_piece_identite: "CIN" }), /CIN/);
  assert.match(naturalQuestion(numero, { type_piece_identite: "Carte de séjour" }), /carte de séjour/);
  assert.match(naturalQuestion(typePiece), /passeport/);
});

test("the conversation understands the document type and its number", () => {
  assert.deepEqual(directAnswer(typePiece, "j’ai un passeport"), { value: "Passeport" });
  assert.deepEqual(directAnswer(typePiece, "ma carte nationale"), { value: "CIN" });
  assert.deepEqual(directAnswer(typePiece, "un titre de séjour"), { value: "Carte de séjour" });
  assert.deepEqual(directAnswer(numero, "c’est AB 123456"), { value: "AB123456" });
  assert.equal(directAnswer(numero, "je ne sais pas"), null);
});

test("less than five years of experience raises the configured alert without blocking", () => {
  assert.equal(alertFor(experience, 3), "Moins de 5 ans d’expérience");
  assert.equal(alertFor(experience, 5), null);
  assert.equal(alertFor(experience, undefined), null);
  assert.deepEqual(alertsOf([experience], { experience: "2" }), [
    { code: "experience", libelle: "Années d’expérience", message: "Moins de 5 ans d’expérience" },
  ]);
  assert.equal(alertsOf([experience], { experience: 12 }).length, 0);
});

test("empty answers and file categories are recognized", () => {
  assert.equal(isEmptyAnswer([]), true);
  assert.equal(isEmptyAnswer(""), true);
  assert.equal(isEmptyAnswer(0), false);
  const codes = ["cv", "identite", "diplome", "recommandations", "photo"];
  assert.equal(guessCategory("CV_2026_Alaoui.pdf", codes), "cv");
  assert.equal(guessCategory("scan-passeport.jpg", codes), "identite");
  assert.equal(guessCategory("Diplôme Master.pdf", codes), "diplome");
  assert.equal(guessCategory("lettre-recommandation.pdf", codes), "recommandations");
  assert.equal(guessCategory("document.pdf", codes), null);
});

const SAMPLE_CV = `Salma BENNANI
Téléphone : +212 6 12 34 56 78 — salma.bennani@example.test
Adresse : 12 rue des Exemples, Casablanca
Nationalité : Marocaine
Née le 14/03/1988
CIN : BK 123456

EXPÉRIENCE
2019 – aujourd’hui : Directrice financière chez Société Exemple Industrie
2013 - 2019 : Contrôleuse de gestion chez Banque Exemple

FORMATION
2012 : Master en finance — Université Exemple de Casablanca
2010 : Licence en économie — Université Exemple de Rabat
2021 : Certification PMP`;

test("a CV is read into proposals mapped onto the form fields", () => {
  const profile = ruleCv(SAMPLE_CV);
  assert.equal(profile.prenom, "Salma");
  assert.equal(profile.nom, "BENNANI");
  assert.equal(profile.typePiece, "CIN");
  assert.equal(profile.numeroPiece, "BK123456");
  assert.equal(profile.naissance, "1988-03-14");
  assert.equal(profile.experiences.length, 2);
  const questions = [
    "prenom",
    "nom",
    "telephone",
    "naissance",
    "type_piece_identite",
    "numero_piece_identite",
    "degree",
    "school",
    "year",
    "position",
    "company",
    "experience",
    "autres_etudes",
    "autres_experiences",
  ].map((code) => ({ code, type: "texte" }));
  const values = cvAnswers(profile, questions, 2026);
  assert.equal(values.position, "Directrice financière");
  assert.equal(values.company, "Société Exemple Industrie");
  assert.equal(values.experience, 13);
  assert.equal(values.year, 2012);
  assert.match(String(values.degree), /Master en finance/);
  assert.equal(values.numero_piece_identite, "BK123456");
  assert.equal(values.autres_experiences.length, 1);
  assert.equal(values.autres_experiences[0].fin, 2019);
  assert.ok(values.autres_etudes.some((d) => /PMP/.test(d.intitule)));
  // Seuls les champs de la version du formulaire sont proposés.
  assert.deepEqual(Object.keys(cvAnswers(profile, [{ code: "nom", type: "texte" }], 2026)), ["nom"]);
});

test("the CV is minimized before the model and model values must be grounded", () => {
  const minimized = minimizeCv(SAMPLE_CV + "\nhttps://exemple.test/profil");
  assert.doesNotMatch(minimized, /@|https?:/);
  assert.equal(inCv("Directrice financière", SAMPLE_CV), true);
  assert.equal(inCv("Directeur général chez Inventée", SAMPLE_CV), false);
});

test("CV : nationalité sans deux-points, nom en capitales, champs oubliés par le modèle", async () => {
  const { ruleCv, cvAnswers, mergeCv, nameCase } = await import("../src/lib/cv.ts");
  const text = [
    "Karim BENJELLOUN",
    "Né le 12/05/1986 à Rabat · Nationalité marocaine",
    "Adresse : 14 rue Ibn Sina, Agdal, Rabat",
  ].join("\n");
  const rules = ruleCv(text);
  assert.equal(rules.nationalite, "Marocaine");
  assert.equal(rules.adresse, "14 rue Ibn Sina, Agdal, Rabat");
  assert.equal(nameCase("EL AMRANI"), "El Amrani");
  assert.equal(nameCase("BEN-JELLOUN"), "Ben-Jelloun");
  assert.equal(nameCase("El Amrani"), "El Amrani");
  // Le modèle n’a rendu ni l’adresse ni la nationalité : la lecture par règles complète.
  const merged = mergeCv(
    { prenom: "Karim", nom: "BENJELLOUN", diplomes: [], experiences: [] },
    rules,
  );
  const fields = ["prenom", "nom", "adresse", "nationalite"].map((code) => ({ code }));
  assert.deepEqual(cvAnswers(merged, fields), {
    prenom: "Karim",
    nom: "Benjelloun",
    adresse: "14 rue Ibn Sina, Agdal, Rabat",
    nationalite: "Marocaine",
  });
});

/* CV mis en page sur deux lignes par entrée, avec une rubrique « Certifications ». */
const TWO_LINE_CV = `KARIM ALAOUI
Responsable des opérations
Rabat, Maroc
COMPÉTENCES
Gestion de projets
CERTIFICATIONS
Lean Six Sigma - Yellow Belt
(2023)
Gestion de projet - formation
continue (2021)
EXPÉRIENCE PROFESSIONNELLE
Responsable des opérations
Société Exemple Services (fictif) | 2022 - présent
• Pilotage d’une équipe de 18 collaborateurs.
Chef de projet junior
Exemple Conseil (fictif) | 2018 - 2022
FORMATION
Master en management et gestion
Université Exemple, Casablanca | 2016 - 2018
Licence en économie et gestion
Université Exemple, Casablanca | 2013 - 2016`;

const cvQuestions = (tousDiplomes) =>
  ["degree", "school", "year", "position", "company", "autres_etudes", "autres_experiences"].map((code) =>
    code === "autres_etudes"
      ? { code, type: "groupe", options: tousDiplomes ? { tousDiplomes: true } : {} }
      : { code, type: "texte" },
  );

test("a CV laid out on two lines per entry is read section by section", () => {
  const profile = ruleCv(TWO_LINE_CV);
  assert.deepEqual(
    profile.experiences.map((j) => [j.poste, j.employeur, j.debut, j.fin]),
    [
      ["Responsable des opérations", "Société Exemple Services", 2022, null],
      ["Chef de projet junior", "Exemple Conseil", 2018, 2022],
    ],
  );
  assert.deepEqual(
    profile.diplomes.map((d) => [d.intitule, d.etablissement, d.annee]),
    [
      ["Lean Six Sigma - Yellow Belt", undefined, 2023],
      ["Gestion de projet - formation continue", undefined, 2021],
      ["Master en management et gestion", "Université Exemple", 2018],
      ["Licence en économie et gestion", "Université Exemple", 2016],
    ],
  );
});

test("version 7 lists every other diploma; earlier versions only later ones", () => {
  const profile = ruleCv(TWO_LINE_CV);
  const v7 = cvAnswers(profile, cvQuestions(true), 2026);
  assert.equal(v7.degree, "Master en management et gestion");
  assert.equal(v7.year, 2018);
  assert.deepEqual(
    v7.autres_etudes.map((d) => d.intitule),
    ["Lean Six Sigma - Yellow Belt", "Gestion de projet - formation continue", "Licence en économie et gestion"],
  );
  // Avant la version 7 : « Autres formations suivies après ce diplôme », sans la licence.
  const v6 = cvAnswers(profile, cvQuestions(false), 2026);
  assert.ok(!v6.autres_etudes.some((d) => /Licence/.test(d.intitule)));
  assert.equal(v6.autres_etudes.length, 2);
  // Un diplôme lu deux fois n’est proposé qu’une fois.
  const twice = { ...profile, diplomes: [...profile.diplomes, { ...profile.diplomes[3] }] };
  assert.equal(cvAnswers(twice, cvQuestions(true), 2026).autres_etudes.length, 3);
});

test("the version 7 rubric has its own conversation question", () => {
  const v7 = q("autres_etudes", "Autres diplômes et formations", "groupe", { tousDiplomes: true });
  assert.match(naturalQuestion(v7), /d’autres diplômes ou formations que votre dernier diplôme/);
});

test("diplomas missed by the model are added from the rule reading, without duplicates", () => {
  const rules = ruleCv(TWO_LINE_CV);
  const model = {
    diplomes: [
      { intitule: "Master en management et gestion", etablissement: "Université Exemple, Casablanca", annee: 2018 },
      { intitule: "Licence en économie et gestion", etablissement: "Université Exemple, Casablanca", annee: 2016 },
    ],
    experiences: [],
  };
  const merged = mergeCv(model, rules);
  assert.deepEqual(
    merged.diplomes.map((d) => d.intitule),
    [
      "Master en management et gestion",
      "Licence en économie et gestion",
      "Lean Six Sigma - Yellow Belt",
      "Gestion de projet - formation continue",
    ],
  );
  assert.equal(merged.diplomes[0].etablissement, "Université Exemple, Casablanca");
});
