import assert from "node:assert/strict";
import test from "node:test";
import {
  createAccountSchema,
  updateAccountSchema,
} from "../src/server/account-validation.ts";
import { requireAdmin } from "../src/server/accounts.ts";
const input = {
  name: "Compte fictif",
  email: "FICTIF@example.test",
  password: "MotDePasse-Essai-2026!",
  roles: ["candidat"],
  campagneIds: [],
};
test("account input validates credentials and explicit, coherent privileges", () => {
  assert.equal(createAccountSchema.parse(input).email, "fictif@example.test");
  for (const invalid of [
    { ...input, password: "court" },
    { ...input, email: "invalide" },
    { ...input, roles: [] },
    { ...input, roles: ["superadmin"] },
    { ...input, roles: ["candidat", "candidat"] },
    { ...input, campagneIds: ["00000000-0000-4000-8000-000000000001"] },
    { ...input, unexpected: true },
  ])
    assert.equal(createAccountSchema.safeParse(invalid).success, false);
  assert.equal(
    updateAccountSchema.safeParse({
      revision: -1,
      actif: true,
      roles: ["candidat"],
      campagneIds: [],
    }).success,
    false,
  );
});
test("only the explicitly assigned technical administrator manages accounts", () => {
  for (const roles of [
    [],
    ["candidat"],
    ["coordination"],
    ["admin_fonctionnel"],
  ])
    assert.throws(
      () => requireAdmin({ roles }),
      (e) => e.status === 403,
    );
  assert.doesNotThrow(() => requireAdmin({ roles: ["admin_technique"] }));
});
