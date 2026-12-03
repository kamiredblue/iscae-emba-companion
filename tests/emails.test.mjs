import assert from "node:assert/strict";
import test from "node:test";
import { concoursDe, epreuvesPhrase, renderLetter } from "../src/server/admission-letter.ts";
import { convocationEmail, decisionEmail } from "../src/server/mail-templates.ts";

const base = {
  reference: "EMBA-ADM-2026-ABCD-123456",
  candidat: "Salma <El> Idrissi",
  prenom: "Salma",
  candidat_code: "EMBA-ABCD",
  session: "Concours Décembre 2026",
  campagne: "Executive MBA · Promotion 2027",
  decide_le: "2026-12-20T10:00:00Z",
  epreuves: [
    { libelle: "Analyse de cas", type: "ecrit", debut: "2026-12-14T09:00:00Z" },
    { libelle: "Entretien", type: "oral", debut: "2026-12-18T14:00:00Z" },
  ],
};
const noGrade = (s) => assert.doesNotMatch(s, /\/\s?20|\bnote\b|\bmoyenne\b|\brang\b|classement/i);

test("décision : admission et réponse négative personnalisées, sans aucune note", () => {
  const ok = decisionEmail({ ...base, decision: "admis" }, "https://emba.example.ma/");
  assert.match(ok.subject, /Félicitations Salma/);
  assert.match(ok.text, /Concours Décembre 2026 \(« Analyse de cas » le 14 décembre 2026 et « Entretien » le 18 décembre 2026\)/);
  assert.match(ok.text, /https:\/\/emba\.example\.ma\/espace/);
  noGrade(ok.text);
  noGrade(ok.html);
  const no = decisionEmail({ ...base, decision: "non_admis" }, "https://emba.example.ma");
  assert.match(no.subject, /réponse du jury/);
  assert.match(no.text, /n’a malheureusement pas pu retenir/);
  assert.doesNotMatch(no.text + no.subject, /Félicitations/);
  noGrade(no.text);
  noGrade(no.html);
  // Le nom n’est jamais injecté tel quel dans le HTML.
  assert.doesNotMatch(no.html + ok.html, /<El>/);
});

test("convocation : détails de l’épreuve et heure lisible", () => {
  const mail = convocationEmail(
    {
      ...base,
      epreuve: "Analyse de cas",
      type: "ecrit",
      debut: "2026-12-14T09:00:00Z",
      fin: "2026-12-14T12:00:00Z",
      lieu: "Salle B12",
      commission: "Commission A",
      reference: "CONV-2026-ABCD-01",
      accueil_minutes: 30,
      documents: ["Votre CIN."],
      consignes: ["Arrivez à l’heure."],
    },
    "http://localhost:3000",
  );
  assert.match(mail.subject, /Analyse de cas · lundi 14 décembre 2026 à \d{1,2} h 00/);
  assert.match(mail.text, /Bonjour Salma,/);
  assert.match(mail.text, /Lieu : Salle B12/);
  assert.match(mail.text, /du Concours Décembre 2026\./);
  assert.match(mail.html, /Votre CIN\./);
});

test("courriers PDF et formulations", async () => {
  assert.equal(concoursDe("Concours Décembre 2026"), "du Concours Décembre 2026");
  assert.equal(concoursDe("Session de printemps"), "du concours d’entrée « Session de printemps »");
  assert.equal(epreuvesPhrase([{ libelle: "Oral", type: "oral", debut: null }]), "« Oral »");
  for (const decision of ["admis", "non_admis"]) {
    const pdf = await renderLetter({ ...base, decision }, false);
    assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
  }
});
