import { test } from "node:test";
import assert from "node:assert/strict";
import { gapsBetween, passageTimes } from "../src/lib/passages.ts";

const H = 3600000;
const M = 60000;
const at = (h, m = 0) => Date.UTC(2027, 0, 16, h, m);

test("passages : à la suite, sans pause", () => {
  const t = passageTimes(at(9), 3, 30 * M);
  assert.deepEqual(
    t.map((x) => x.debut),
    [at(9), at(9, 30), at(10)],
  );
});

test("passages : aucun entretien ne chevauche la pause", () => {
  const pause = { debut: at(12, 30), fin: at(13, 30) };
  const t = passageTimes(at(11), 6, 30 * M, pause);
  assert.deepEqual(
    t.map((x) => x.debut),
    [at(11), at(11, 30), at(12), at(13, 30), at(14), at(14, 30)],
  );
  for (const x of t) assert.ok(x.fin <= pause.debut || x.debut >= pause.fin);
});

test("passages : un entretien qui déborderait sur la pause est reporté après", () => {
  const pause = { debut: at(12, 30), fin: at(13, 30) };
  const t = passageTimes(at(11, 45), 2, 30 * M, pause);
  // 11:45–12:15, puis 12:15–12:45 chevaucherait la pause : reprise à 13:30.
  assert.deepEqual(t.map((x) => x.debut), [at(11, 45), at(13, 30)]);
});

test("passages : premier passage pendant la pause → à la fin de la pause", () => {
  const t = passageTimes(at(13), 1, 30 * M, { debut: at(12, 30), fin: at(13, 30) });
  assert.equal(t[0].debut, at(13, 30));
  assert.equal(t[0].fin, at(13, 30) + 30 * M);
});

test("passages : pause après le dernier entretien, sans effet", () => {
  const t = passageTimes(at(9), 2, H, { debut: at(12, 30), fin: at(13, 30) });
  assert.deepEqual(t.map((x) => x.debut), [at(9), at(10)]);
});

test("pauses visibles entre deux passages", () => {
  const iso = (n) => new Date(n).toISOString();
  const rows = [
    { id: "a", debut: iso(at(12)), fin: iso(at(12, 30)) },
    { id: "b", debut: iso(at(13, 30)), fin: iso(at(14)) },
    { id: "c", debut: iso(at(14)), fin: iso(at(14, 30)) },
  ];
  const gaps = gapsBetween(rows);
  assert.equal(gaps.length, 1);
  assert.equal(gaps[0].after.id, "a");
  assert.equal(gaps[0].debut, iso(at(12, 30)));
  assert.equal(gaps[0].fin, iso(at(13, 30)));
});
