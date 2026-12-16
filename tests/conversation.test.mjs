import assert from "node:assert/strict";
import test from "node:test";
import {
  composeTurn,
  directAnswer,
  isNo,
  isSkip,
  isYes,
  naturalQuestion,
  nextQuestion,
  noneLabel,
  parseDate,
  progressOf,
  yesLabel,
} from "../src/lib/conversation.ts";

const q = (code, libelle, type, extra = {}) => ({
  code,
  libelle,
  type,
  obligatoire: true,
  options: {},
  rubrique: "Identité",
  ordre: 0,
  ...extra,
});
const exactitude = q("exactitude", "Je certifie l’exactitude des informations", "booleen", {
  rubrique: "Déclarations",
});
const communication = q(
  "communication",
  "Je souhaite recevoir les communications du programme",
  "booleen",
  { obligatoire: false, rubrique: "Déclarations" },
);

test("oui / non / passer, avec fautes et formules courantes", () => {
  for (const t of ["oui", "Oui !", "ok", "Oui, je certifie", "d’accord", "c'est bon", "ouais"])
    assert.ok(isYes(t), t);
  for (const t of ["non", "Non merci", "je ne souhaite pas", "pas du tout"])
    assert.ok(isNo(t), t);
  for (const t of ["oui mais pas maintenant", "non", "Alaoui"]) assert.ok(!isYes(t), t);
  for (const t of ["passer", "Passer cette question", "je ne sais pas", "plus tard"])
    assert.ok(isSkip(t), t);
});

test("déclaration : « oui » répond à la case à cocher posée", () => {
  assert.deepEqual(directAnswer(exactitude, "oui"), { value: true });
  assert.deepEqual(directAnswer(exactitude, "Oui, je certifie"), { value: true });
  assert.deepEqual(directAnswer(exactitude, "non"), { value: false });
  assert.deepEqual(directAnswer(communication, "Non merci"), { value: false });
  assert.equal(directAnswer(exactitude, "C’est quoi cette déclaration ?"), null);
  assert.equal(yesLabel(exactitude), "Oui, je certifie");
  assert.equal(yesLabel(communication), "Oui, je souhaite");
});

test("réponses courtes : texte, téléphone, nombre, date, choix", () => {
  const nom = q("nom", "Nom", "texte", { options: { maxLength: 100 } });
  assert.deepEqual(directAnswer(nom, "Alaoui"), { value: "Alaoui" });
  assert.deepEqual(directAnswer(nom, "C’est Alaoui."), { value: "Alaoui" });
  assert.deepEqual(directAnswer(nom, "mon nom est El Fassi"), { value: "El Fassi" });
  assert.equal(directAnswer(nom, "Je m’appelle Younes Alaoui"), null);
  assert.equal(directAnswer(nom, "oui"), null);
  const tel = q("telephone", "Téléphone", "texte");
  assert.deepEqual(directAnswer(tel, "06 12 34 56 78"), { value: "06 12 34 56 78" });
  assert.equal(directAnswer(tel, "Casablanca"), null);
  const exp = q("experience", "Années d’expérience professionnelle", "nombre", {
    options: { min: 0, max: 60 },
  });
  assert.deepEqual(directAnswer(exp, "8 ans"), { value: 8 });
  assert.deepEqual(directAnswer(exp, "huit"), { value: 8 });
  assert.deepEqual(directAnswer(exp, "aucune"), { value: 0 });
  assert.equal(directAnswer(exp, "depuis 2015"), null);
  assert.equal(directAnswer(exp, "une dizaine d’années"), null);
  const naissance = q("naissance", "Date de naissance", "date");
  assert.deepEqual(directAnswer(naissance, "14/03/1988"), { value: "1988-03-14" });
  assert.equal(parseDate("1er mars 1990"), "1990-03-01");
  assert.equal(parseDate("31/02/1990"), null);
  const choix = q("mode", "Mode", "choix", { options: { choix: ["Présentiel", "Hybride"] } });
  assert.deepEqual(directAnswer(choix, "hybride"), { value: "Hybride" });
  // Champ sans longueur déclarée : une phrase complète part à l’analyse, pas dans le champ.
  const diplome = q("degree", "Dernier diplôme obtenu", "texte");
  assert.equal(
    directAnswer(diplome, "J'ai un master en finance de l'université Hassan II, obtenu en 2018"),
    null,
  );
  assert.deepEqual(directAnswer(diplome, "Master en finance"), { value: "Master en finance" });
  const motivation = q("motivation", "Motivation et projet professionnel", "texte", {
    options: { maxLength: 4000 },
  });
  assert.deepEqual(directAnswer(motivation, "Je veux diriger une équipe."), {
    value: "Je veux diriger une équipe.",
  });
});

test("questions posées en langage courant, enchaînement et avancement", () => {
  assert.equal(naturalQuestion(q("nom", "Nom", "texte")), "Quel est votre nom de famille ?");
  assert.match(naturalQuestion(exactitude), /certifier/);
  assert.match(naturalQuestion(q("x", "Numéro de passeport", "texte")), /« Numéro de passeport »/);
  const nom = q("nom", "Nom", "texte", { ordre: 0 });
  const prenom = q("prenom", "Prénom", "texte", { ordre: 1 });
  const diplome = q("degree", "Dernier diplôme obtenu", "texte", { ordre: 2, rubrique: "Études" });
  const groupe = q("autres", "Autres formations", "groupe", { ordre: 3, obligatoire: false });
  // Sexe et secteur ne sont jamais demandés : ils sont déduits par le serveur.
  const sexe = q("sexe", "Sexe", "choix", { ordre: 1, options: { choix: ["Femme", "Homme"] } });
  const secteur = q("secteur", "Secteur", "choix", { ordre: 4, options: { choix: ["Autre"] } });
  const list = [diplome, prenom, nom, groupe, sexe, secteur];
  assert.equal(nextQuestion(list, {}).code, "nom");
  assert.equal(nextQuestion(list, { nom: "A" }, ["prenom"]).code, "degree");
  // La liste « autres formations » est posée ; une liste vide vaut « aucune ».
  assert.equal(nextQuestion(list, { nom: "A", prenom: "B", degree: "C" }).code, "autres");
  assert.equal(nextQuestion(list, { nom: "A", prenom: "B", degree: "C", autres: [] }), null);
  assert.deepEqual(progressOf(list, { nom: "A" }), { done: 1, total: 4 });
  const turn = composeTurn({ opening: "Impeccable !", previous: nom, next: prenom, n: 1 });
  assert.equal(turn, "Impeccable ! **Et votre prénom ?**");
  const section = composeTurn({ opening: "Merci !", previous: prenom, next: diplome, n: 2 });
  assert.match(section, /^Merci ! Passons à vos études\.\n\n\*\*Quel est le dernier diplôme/);
  assert.match(
    composeTurn({ opening: "Parfait.", previous: nom, next: q("tel", "Téléphone", "texte"), n: 0 }),
    /^Parfait\. \*\*Maintenant, à quel numéro/,
  );
});

test("listes : « non » vaut aucune, question et aide adaptées", () => {
  const formations = q("autres_etudes", "Autres formations suivies après ce diplôme", "groupe", {
    obligatoire: false,
    options: { element: "Formation", champs: [{ code: "intitule", libelle: "Formation", type: "texte" }] },
  });
  for (const t of ["non", "Non, aucune autre formation", "aucune", "rien d’autre", "c’est tout"])
    assert.deepEqual(directAnswer(formations, t), { value: [] }, t);
  assert.equal(directAnswer(formations, "Un certificat PMP en 2019"), null);
  assert.match(naturalQuestion(formations), /d’autres formations/);
  assert.equal(noneLabel(formations), "Non, aucune autre formation");
  const experiences = q("autres_experiences", "Autres expériences professionnelles", "groupe", {
    obligatoire: false,
    options: { element: "Expérience" },
  });
  assert.match(naturalQuestion(experiences), /autres expériences/);
  assert.ok(!/années d’expérience/.test(naturalQuestion(experiences)));
});
