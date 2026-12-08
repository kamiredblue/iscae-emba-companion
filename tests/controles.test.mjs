import assert from "node:assert/strict";
import test from "node:test";
import {
  coherenceProblem,
  dateBounds,
  fieldProblem,
  nameProblem,
  phoneProblem,
  problemOf,
  problemsOf,
  resolveDate,
  todayIso,
  yearMax,
} from "../src/lib/controles.ts";
import { validatedAnswers } from "../src/server/validation.ts";

const TODAY = "2026-12-07";
const q = (code, type, options = {}, extra = {}) => ({
  id: code,
  code,
  libelle: code,
  rubrique: "Identité",
  type,
  obligatoire: false,
  options,
  ordre: 0,
  ...extra,
});
const naissance = q("naissance", "date", {
  dates: {
    min: "aujourdhui-80a",
    max: "aujourdhui-18a",
    messageMax: "moins de 18 ans ou dans le futur.",
  },
});
const validite = q("validite_piece_identite", "date", {
  dates: { min: "aujourdhui", max: "aujourdhui+20a", messageMin: "la pièce est expirée." },
});
const telephone = q("telephone", "texte", { maxLength: 40, format: "telephone" });
const nom = q("nom", "texte", { maxLength: 100, format: "nom" });
const year = q("year", "nombre", {
  min: 1950,
  max: 2100,
  anneeMax: 0,
  coherenceNaissance: { question: "naissance", ecart: 15, sens: "annee" },
});
const experience = q("experience", "nombre", {
  min: 0,
  max: 60,
  coherenceNaissance: { question: "naissance", ecart: 15, sens: "duree" },
});
const motivation = q("motivation", "texte", { maxLength: 4000, minLength: 100 });
const autresExperiences = q("autres_experiences", "groupe", {
  element: "Expérience",
  champs: [
    { code: "poste", libelle: "Poste", type: "texte", obligatoire: true },
    {
      code: "debut",
      libelle: "Année de début",
      type: "nombre",
      min: 1950,
      max: 2100,
      anneeMax: 0,
      coherenceNaissance: { question: "naissance", ecart: 15, sens: "annee" },
    },
    { code: "fin", libelle: "Année de fin", type: "nombre", min: 1950, max: 2100, anneeMax: 0, apres: "debut" },
  ],
});

test("today is the Moroccan date and relative bounds are resolved from it", () => {
  assert.match(todayIso(), /^\d{4}-\d{2}-\d{2}$/);
  // Heure d’été marocaine (UTC+1) : 23 h 30 UTC est déjà le lendemain à Casablanca.
  assert.equal(todayIso(new Date("2026-06-15T23:30:00Z")), "2026-06-16");
  assert.equal(resolveDate("aujourdhui", TODAY), TODAY);
  assert.equal(resolveDate("aujourdhui-18a", TODAY), "2008-12-07");
  assert.equal(resolveDate("aujourdhui+3m", TODAY), "2027-03-07");
  assert.equal(resolveDate("aujourdhui-10j", TODAY), "2026-11-27");
  assert.equal(resolveDate("1990-01-01", TODAY), "1990-01-01");
  assert.equal(resolveDate("demain", TODAY), null);
  assert.deepEqual(dateBounds(naissance, TODAY), { min: "1946-12-07", max: "2008-12-07" });
  assert.equal(yearMax(year.options, TODAY), 2026);
  assert.equal(yearMax({ max: 2100, anneeMax: 5 }, TODAY), 2031);
});

test("a phone number needs 8 to 15 digits and nothing else", () => {
  for (const ok of ["06 12 34 56 78", "+212 6 12 34 56 78", "0612345678", "+33 (0)1 23 45 67 89", "05.22.12.34.56"])
    assert.equal(phoneProblem(ok), null, ok);
  assert.match(phoneProblem("pas de téléphone"), /chiffres/);
  assert.match(phoneProblem("06 12 AB 56 78"), /chiffres/);
  assert.match(phoneProblem("06 12"), /entre 8 et 15/);
  assert.match(phoneProblem("0612345678901234567"), /entre 8 et 15/);
  assert.match(phoneProblem("06+12345678"), /chiffres/);
});

test("names accept letters, accents, hyphens and apostrophes only", () => {
  for (const ok of ["El Amrani", "Aït-Brahim", "N’Diaye", "O'Neil", "Zoé", "محمد", "Jr."])
    assert.equal(nameProblem(ok), null, ok);
  for (const bad of ["Amrani 2", "12345", "@lami", "-", "Salma!"])
    assert.ok(nameProblem(bad), bad);
});

test("dates must stay within their bounds", () => {
  assert.equal(fieldProblem(naissance, "1988-03-14", TODAY), null);
  assert.match(fieldProblem(naissance, "2031-01-01", TODAY), /moins de 18 ans/);
  assert.match(fieldProblem(naissance, "2010-01-01", TODAY), /moins de 18 ans/);
  assert.match(fieldProblem(naissance, "1900-01-01", TODAY), /au plus tôt le 07\/12\/1946/);
  assert.match(fieldProblem(validite, "2019-01-01", TODAY), /expirée/);
  assert.equal(fieldProblem(validite, TODAY, TODAY), null);
  assert.match(fieldProblem(validite, "2095-01-01", TODAY), /au plus tard le 07\/12\/2046/);
  assert.equal(fieldProblem(naissance, "", TODAY), null);
});

test("years cannot be in the future and an end cannot precede its start", () => {
  assert.equal(fieldProblem(year, 2026, TODAY), null);
  assert.match(fieldProblem(year, 2095, TODAY), /futur \(2026 au plus tard\)/);
  assert.match(fieldProblem(year, "2027", TODAY), /futur/);
  const item = (x) => [{ poste: "Analyste", ...x }];
  assert.equal(fieldProblem(autresExperiences, item({ debut: 2015, fin: 2019 }), TODAY), null);
  assert.equal(fieldProblem(autresExperiences, item({ debut: 2015 }), TODAY), null);
  assert.match(
    fieldProblem(autresExperiences, item({ debut: 2020, fin: 2018 }), TODAY),
    /^Expérience 1 : « Année de fin » ne peut pas être avant « Année de début »/,
  );
  assert.match(fieldProblem(autresExperiences, item({ debut: 2031 }), TODAY), /futur/);
});

test("years and durations must be consistent with the birth date", () => {
  const born = { naissance: "1990-04-02" };
  assert.equal(coherenceProblem(year, { ...born, year: 2012 }, TODAY), null);
  assert.match(coherenceProblem(year, { ...born, year: 1999 }, TODAY), /date de naissance \(02\/04\/1990\)/);
  assert.equal(coherenceProblem(year, { year: 1999 }, TODAY), null);
  // 36 ans : au plus 21 ans d’expérience.
  assert.equal(coherenceProblem(experience, { ...born, experience: 21 }, TODAY), null);
  assert.match(coherenceProblem(experience, { ...born, experience: 22 }, TODAY), /36 ans/);
  assert.match(
    coherenceProblem(autresExperiences, { ...born, autres_experiences: [{ poste: "Stagiaire", debut: 2000 }] }, TODAY),
    /^Expérience 1, « Année de début » : 2000/,
  );
  assert.match(problemOf(year, 1995, born, TODAY), /cohérent/);
});

test("a short motivation is allowed in a draft but listed before deposit", () => {
  assert.equal(fieldProblem(motivation, "Trop court.", TODAY), null);
  assert.match(fieldProblem(motivation, "Trop court.", TODAY, true), /au moins 100 caractères \(actuellement 11\)/);
  const problems = problemsOf([telephone, motivation, year], {
    telephone: "pas de numéro",
    motivation: "x".repeat(120),
    year: 2020,
  }, TODAY);
  assert.deepEqual(problems.map((p) => p.code), ["telephone"]);
});

test("the server refuses each problem and checks consistency with saved answers", () => {
  const questions = [nom, telephone, naissance, validite, year, experience, motivation, autresExperiences];
  const refused = (answers, stored, re, code = "REPONSE_INVALIDE") =>
    assert.throws(
      () => validatedAnswers(questions, answers, false, stored),
      (e) => e.code === code && re.test(e.message),
      JSON.stringify(answers),
    );
  refused({ telephone: "pas de téléphone" }, {}, /^telephone : /);
  refused({ nom: "Amrani 2" }, {}, /lettres/);
  refused({ naissance: "2031-01-01" }, {}, /18 ans/);
  refused({ validite_piece_identite: "2019-01-01" }, {}, /expirée/);
  refused({ year: new Date().getFullYear() + 1 }, {}, /futur/);
  refused({ year: 1999 }, { naissance: "1990-04-02" }, /cohérent/, "REPONSE_INCOHERENTE");
  refused({ naissance: "1990-04-02" }, { year: 1999 }, /^year : 1999/, "REPONSE_INCOHERENTE");
  refused({ autres_experiences: [{ poste: "A", debut: 2020, fin: 2018 }] }, {}, /avant/);
  // Une modification sans rapport n’est pas bloquée par une ancienne incohérence.
  assert.deepEqual(validatedAnswers(questions, { nom: "Zoé" }, false, { naissance: "1990-04-02", year: 1999 }), { nom: "Zoé" });
  assert.deepEqual(validatedAnswers(questions, { telephone: " 06  12 34 56 78 " }), { telephone: "06 12 34 56 78" });
  // Le brouillon accepte une motivation courte ; le dépôt la refuse.
  assert.deepEqual(validatedAnswers(questions, { motivation: "Court." }), { motivation: "Court." });
  assert.throws(() => validatedAnswers([motivation], { motivation: "Court." }, true), /100 caractères/);
});
