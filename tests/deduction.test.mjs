import assert from "node:assert/strict";
import test from "node:test";
import { guessSecteur, guessSexe } from "../src/lib/deduction.ts";
import { groupItems, itemKey, itemSummary } from "../src/lib/groupes.ts";

const SECTEURS = [
  "Banque, finance, assurance",
  "Industrie, énergie",
  "BTP, immobilier",
  "Commerce, distribution",
  "Télécoms, numérique",
  "Conseil, audit",
  "Santé, pharmacie",
  "Administration, secteur public",
  "Transport, logistique",
  "Agroalimentaire, agriculture",
  "Tourisme, hôtellerie",
  "Éducation, formation",
  "Autre",
];
const FORMATIONS = [
  { code: "intitule", libelle: "Formation", type: "texte", obligatoire: true },
  { code: "etablissement", libelle: "Établissement", type: "texte", obligatoire: true },
  { code: "annee", libelle: "Année", type: "nombre", min: 1950, max: 2100 },
];
const EXPERIENCES = [
  { code: "poste", libelle: "Poste", type: "texte", obligatoire: true },
  { code: "employeur", libelle: "Employeur", type: "texte", obligatoire: true },
  { code: "debut", libelle: "Début", type: "nombre", obligatoire: true, min: 1950, max: 2100 },
  { code: "fin", libelle: "Fin", type: "nombre", min: 1950, max: 2100, siVide: "en poste" },
];

test("sexe déduit du prénom, d’un intitulé au féminin, sinon inconnu", () => {
  assert.equal(guessSexe("Salma"), "Femme");
  assert.equal(guessSexe("Fatima Zahra"), "Femme");
  assert.equal(guessSexe("Mohamed Amine"), "Homme");
  assert.equal(guessSexe("Taha"), "Homme");
  assert.equal(guessSexe("Aïssatou"), "Femme");
  assert.equal(guessSexe("Zorglub", "Directrice financière"), "Femme");
  // Un intitulé au masculin ne suffit pas (« ingénieur » se dit aussi d’une femme).
  assert.equal(guessSexe("Zorglub", "Ingénieur d’affaires"), null);
  assert.equal(guessSexe("Camille"), null);
});

test("secteur déduit de l’employeur, puis d’un métier propre à un secteur", () => {
  assert.equal(guessSecteur("Banque Populaire", "Directeur d’agence", SECTEURS), "Banque, finance, assurance");
  assert.equal(guessSecteur("OCP", "Contrôleur de gestion", SECTEURS), "Industrie, énergie");
  assert.equal(guessSecteur("Maroc Telecom", "Chef de projet", SECTEURS), "Télécoms, numérique");
  assert.equal(guessSecteur("Ministère de l’Économie", "Cadre", SECTEURS), "Administration, secteur public");
  assert.equal(guessSecteur("Clinique Atlas", "Responsable achats", SECTEURS), "Santé, pharmacie");
  // Employeur inconnu : un métier propre à un secteur décide, un métier transversal non.
  assert.equal(guessSecteur("Société X", "Médecin du travail", SECTEURS), "Santé, pharmacie");
  assert.equal(guessSecteur("Société X", "Auditeur interne", SECTEURS), null);
  // Libellé absent de la version du formulaire : jamais proposé.
  assert.equal(guessSecteur("Banque Populaire", "", ["Autre"]), null);
});

test("autres formations décrites en une phrase", () => {
  const items = groupItems(
    FORMATIONS,
    "Certificat PMP au PMI en 2019, et un DU en finance à l’Université Hassan II en 2021",
  );
  assert.deepEqual(items, [
    { intitule: "Certificat PMP", etablissement: "PMI", annee: 2019 },
    { intitule: "DU en finance", etablissement: "Université Hassan II", annee: 2021 },
  ]);
  assert.equal(itemSummary(FORMATIONS, items[0]), "Certificat PMP · PMI · 2019");
  assert.equal(itemKey(FORMATIONS, { intitule: "Certificat PMP", etablissement: "P.M.I." }), "certificat pmp p m i");
});

test("autres expériences : périodes, « depuis », une seule année", () => {
  const items = groupItems(
    EXPERIENCES,
    "Chef de projet chez Lydec de 2012 à 2016, puis contrôleur de gestion chez Marjane de 2016 à 2019.\nAvant, j’étais stagiaire chez OCP en 2010",
  );
  assert.deepEqual(items, [
    { poste: "Chef de projet", employeur: "Lydec", debut: 2012, fin: 2016 },
    { poste: "contrôleur de gestion", employeur: "Marjane", debut: 2016, fin: 2019 },
    { poste: "stagiaire", employeur: "OCP", debut: 2010, fin: 2010 },
  ]);
  assert.equal(itemSummary(EXPERIENCES, items[0]), "Chef de projet · Lydec · 2012–2016");
  assert.equal(itemSummary(EXPERIENCES, items[2]), "stagiaire · OCP · 2010");
  const current = groupItems(EXPERIENCES, "J’ai été comptable à la BMCE depuis 2018");
  assert.deepEqual(current, [{ poste: "comptable", employeur: "BMCE", debut: 2018, fin: null }]);
  assert.equal(itemSummary(EXPERIENCES, current[0]), "comptable · BMCE · 2018–en poste");
});
