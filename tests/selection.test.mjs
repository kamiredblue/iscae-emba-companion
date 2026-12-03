import assert from "node:assert/strict";
import test from "node:test";
import { close, describe, ruleFilter } from "../src/server/selection.ts";

const pick = (f, champ, op) =>
  f.conditions.find((c) => c.champ === champ && (!op || c.operateur === op));

test("mots proches : fautes, pluriels et abréviations", () => {
  assert.ok(close("finance", "financiere"));
  assert.ok(close("finanse", "finance"));
  assert.ok(close("ingenieur", "ingenierie"));
  assert.ok(close("info", "informatique"));
  assert.ok(close("marketting", "marketing"));
  assert.ok(!close("art", "marketing"));
  assert.ok(!close("2019", "2018"));
});

test("formation et expérience, avec fautes d’orthographe", () => {
  const f = ruleFilter(
    "selectione les candidas ki ont une formatoin en finanse ou en gestion avec plus de 5 ans d'expérience",
    null,
  );
  assert.deepEqual(pick(f, "formation").valeurs, ["finanse", "gestion"]);
  assert.equal(pick(f, "experience", "min").valeurs[0], 6);
});

test("au moins, entre, moins de", () => {
  assert.equal(
    pick(ruleFilter("au moins 10 ans d'xp", null), "experience", "min").valeurs[0],
    10,
  );
  const between = ruleFilter("entre 3 et 8 ans d'expérience", null);
  assert.equal(pick(between, "experience", "min").valeurs[0], 3);
  assert.equal(pick(between, "experience", "max").valeurs[0], 8);
  assert.equal(
    pick(ruleFilter("moins de 4 ans", null), "experience", "max").valeurs[0],
    3,
  );
});

test("ingénieurs, diplômes, postes et employeurs", () => {
  assert.deepEqual(pick(ruleFilter("les ingés", null), "formation").valeurs, [
    "ingenieur",
  ]);
  assert.deepEqual(
    pick(ruleFilter("ceux qui ont un master en marketing", null), "formation")
      .valeurs,
    ["master marketing"],
  );
  assert.deepEqual(
    pick(ruleFilter("les gens qui bossent chez OCP ou chez Inwi", null), "employeur")
      .valeurs,
    ["ocp", "inwi"],
  );
  assert.deepEqual(
    pick(ruleFilter("poste de directeur commercial", null), "poste").valeurs,
    ["directeur commercial"],
  );
});

test("négation, statut, limite et tri", () => {
  const f = ruleFilter(
    "les 5 plus expérimentés parmi les recevables sans formation en informatique",
    null,
  );
  assert.equal(f.limite, 5);
  assert.equal(f.tri, "experience_desc");
  assert.deepEqual(pick(f, "statut").valeurs, ["recevable"]);
  assert.equal(pick(f, "formation").operateur, "ne_contient_pas");
});

test("affiner puis retirer un critère", () => {
  const first = ruleFilter("formation en finance", null);
  const refined = ruleFilter("parmi eux ceux avec au moins 8 ans", first);
  assert.ok(pick(refined, "formation"));
  assert.equal(pick(refined, "experience", "min").valeurs[0], 8);
  const removed = ruleFilter("enlève le critère d'expérience", refined);
  assert.equal(pick(removed, "experience"), undefined);
  assert.ok(pick(removed, "formation"));
});

test("l’âge n’est jamais un critère ; repli sur les mots-clés", () => {
  const f = ruleFilter("les candidats âgés de moins de 30 ans", null);
  assert.equal(pick(f, "experience"), undefined);
  const free = ruleFilter("supply chain", null);
  assert.deepEqual(pick(free, "tout").valeurs, ["supply", "chain"]);
  assert.deepEqual(describe({ conditions: [{ champ: "experience", operateur: "min", valeurs: [5] }], tri: "pertinence", limite: null }), ["Expérience ≥ 5 ans"]);
});
