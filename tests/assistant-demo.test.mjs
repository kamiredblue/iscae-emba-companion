import assert from "node:assert/strict";
import test from "node:test";
import { assistantReviewScreen, confirmProposal, initialDemoState, resumeAssistantScreen, submitAssistedDemo } from "../src/lib/demo-model.ts";
import { assistantDemoReply } from "../src/lib/assistant-demo.ts";
import { destinationFor } from "../src/lib/prototype-navigation.ts";

test("the missing administration and saved-view tabs are connected", () => {
  const state = initialDemoState();
  const routes = [["Opérations et journaux", "18:198"], ["Consulter les journaux", "18:198"], ["Retour aux comptes", "18:196"], ["Enregistrer les habilitations", "18:4376"], ["Enregistrer le constat", "18:4307"], ["Enregistrer la vue", "18:194"]];
  for (const [label, expected] of routes) assert.equal(destinationFor("18:196", label, "", state), expected, label);
  assert.equal(destinationFor("18:192", "CSV", "", state), "18:194");
  assert.equal(destinationFor("18:194", "PDF", "", state), "18:194");
});

test("academic collection clarifies missing fields without changing the dossier", () => {
  const initial = initialDemoState();
  const degree = assistantDemoReply(initial, "29:1034", "J’ai obtenu un master en finance.");
  assert.equal(degree.screen, "29:1834");
  assert.equal(degree.state.proposal.school, "");
  const school = assistantDemoReply(degree.state, degree.screen, "À l’Université Atlas.");
  assert.equal(school.screen, "29:1884");
  const complete = assistantDemoReply(school.state, school.screen, "En 2024.");
  assert.equal(complete.screen, "29:1084");
  assert.deepEqual(complete.state.proposal, { degree: "Master en finance", school: "Université Atlas", year: "2024" });
  assert.deepEqual(complete.state.answers, initial.answers);
});

test("correction and replacement require explicit confirmation", () => {
  const initial = initialDemoState();
  const reply = assistantDemoReply(initial, "29:1134", "En fait, le diplôme date de 2023.");
  assert.equal(reply.screen, "29:1184");
  assert.equal(reply.state.answers.year, "2012");
  const correction = assistantDemoReply(reply.state, "29:1184", "Je confirme la correction proposée.");
  assert.equal(correction.screen, "29:1234");
  assert.equal(correction.state.answers.year, "2012");
  const confirmed = confirmProposal(correction.state, true);
  assert.equal(confirmed.answers.year, "2023");
  assert.equal(confirmed.academicConfirmed, true);
  assert.equal(resumeAssistantScreen(confirmed), "29:1434");
});

test("an informative detour preserves the pending question and confirmed answers", () => {
  const state = confirmProposal(initialDemoState(), true);
  const pieces = assistantDemoReply(state, "29:1334", "Quelles pièces dois-je joindre ?");
  assert.equal(pieces.screen, "29:1384");
  assert.strictEqual(pieces.state, state);
  assert.equal(destinationFor(pieces.screen, "Reprendre la question en attente", "", state), "29:1434");
  const missing = assistantDemoReply(state, "29:1434", "Quel sera le tarif de la prochaine campagne ?");
  assert.equal(missing.screen, "29:2894");
  assert.strictEqual(missing.state, state);
});

test("experience confirmation updates only the proposed professional fields", () => {
  const state = { ...initialDemoState(), academicConfirmed: true, assistantStep: "experience" };
  const reply = assistantDemoReply(state, "29:1434", "Je suis directrice des opérations chez Atlas Conseil et j’ai 12 ans d’expérience.");
  assert.equal(reply.screen, "29:1484");
  assert.equal(reply.state.proposalKind, "experience");
  const confirmed = confirmProposal(reply.state, true);
  assert.equal(confirmed.answers.degree, state.answers.degree);
  assert.equal(confirmed.answers.year, state.answers.year);
  assert.equal(confirmed.experienceConfirmed, true);
  assert.equal(confirmed.assistantStep, "pieces");
});

test("the assisted review rejects missing confirmations and deposits only on the dedicated action", () => {
  const state = { ...initialDemoState(), diploma: "Diplome_Salma.pdf" };
  assert.equal(assistantReviewScreen(state), "29:1634");
  assert.ok(submitAssistedDemo(state).error);
  const ready = { ...state, academicConfirmed: true, experienceConfirmed: true };
  assert.equal(assistantReviewScreen(ready), "29:1734");
  const message = assistantDemoReply(ready, "29:1734", "Je confirme le dépôt de ma candidature.");
  assert.equal(message.state.status, "brouillon");
  const deposited = submitAssistedDemo(ready);
  assert.equal(deposited.state.status, "soumis");
  assert.strictEqual(submitAssistedDemo(deposited.state).state, deposited.state);
  assert.equal(assistantReviewScreen(deposited.state), "29:2963");
});
