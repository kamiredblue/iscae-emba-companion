import assert from "node:assert/strict";
import test from "node:test";
import { initialDemoState, confirmProposal, submitDemo, nextFormScreen, validateDemoNotes } from "../src/lib/demo-model.ts";
import { destinationFor } from "../src/lib/prototype-navigation.ts";

test("a proposal and its correction do not change the dossier before confirmation", () => {
  const initial = initialDemoState();
  const corrected = { ...initial, proposal: { ...initial.proposal, year: "2023" } };
  assert.equal(corrected.answers.year, "2012");
  assert.deepEqual(confirmProposal(corrected, false).answers, initial.answers);
  const confirmed = confirmProposal(corrected, true);
  assert.equal(confirmed.answers.degree, "Master en finance");
  assert.equal(confirmed.answers.school, "Université Atlas");
  assert.equal(confirmed.answers.year, "2023");
  assert.equal(confirmed.answers.email, initial.answers.email);
});

test("deposit requires the diploma and valid required fields", () => {
  const initial = initialDemoState();
  assert.ok(submitDemo(initial).error);
  const invalid = { ...initial, diploma: "Diplome_Salma.pdf", answers: { ...initial.answers, email: "salma@" } };
  assert.ok(submitDemo(invalid).error);
  const complete = { ...initial, diploma: "Diplome_Salma.pdf" };
  const deposited = submitDemo(complete);
  assert.equal(deposited.error, undefined);
  assert.equal(deposited.state.status, "soumis");
  assert.strictEqual(submitDemo(deposited.state).state, deposited.state);
  assert.strictEqual(confirmProposal(deposited.state, true), deposited.state);
});

test("disabling the assistant keeps access to the same classic dossier", () => {
  const state = { ...initialDemoState(), assistantEnabled: false };
  assert.equal(destinationFor("18:90", "Candidater avec l’assistant", "", state), "18:118");
  assert.equal(destinationFor("18:102", "Reprendre avec l’assistant", "", state), "18:118");
});

test("the form steps stay ordered on desktop and mobile", () => {
  assert.equal(nextFormScreen("18:114"), "18:118");
  assert.equal(nextFormScreen("18:128"), "18:130");
  assert.equal(nextFormScreen("18:118", true), "18:114");
  assert.equal(nextFormScreen("18:204"), "18:3711");
  assert.equal(nextFormScreen("18:206"), "18:3735");
});

test("navigation follows candidature, instruction and evaluation scenarios", () => {
  const state = initialDemoState();
  assert.equal(destinationFor("18:92", "Se connecter", "", state), "18:102");
  assert.equal(destinationFor("18:142", "Demander un complément", "", state), "18:144");
  assert.equal(destinationFor("18:144", "Envoyer la demande", "", state), "18:106");
  assert.equal(destinationFor("18:146", "Déclarer recevable", "", state), "18:148");
  assert.equal(destinationFor("18:172", "Valider mes notes", "", state), "18:176");
  assert.equal(destinationFor("18:170", "Ouvrir la grille", "", { ...state, evaluationLocked: true }), "18:178");
  assert.equal(destinationFor("18:140", "Page suivante →", "", state), "18:4066");
  assert.equal(destinationFor("18:4066", "← Page précédente", "", state), "18:140");
  assert.equal(destinationFor("18:140", "Ouvrir", "EMBA-011 Lina Benali Recevable", state), "18:5309");
  assert.equal(destinationFor("18:140", "Ouvrir", "EMBA-012 Youssef Alaoui", state), "18:5231");
});

test("the fictitious evaluation rejects blank, invalid and out-of-range notes", () => {
  assert.equal(validateDemoNotes(["3", "4", "4", "5"]), true);
  for (const values of [["6", "4", "4", "5"], ["", "4", "4", "5"], ["NaN", "4", "4", "5"], ["3", "4"]]) assert.equal(validateDemoNotes(values), false);
});
