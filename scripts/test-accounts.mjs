import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fetchForTest } from "./test-http.mjs";
const base =
  process.env.M1_TEST_BASE_URL ||
  process.env.BETTER_AUTH_URL ||
  "http://localhost:3000";
if (
  process.env.DEMO_SEED_ENABLED !== "true" ||
  process.env.NODE_ENV === "production"
)
  throw new Error("Recette réservée aux comptes fictifs.");
const run = randomUUID().slice(0, 8),
  password = "00000000";
function browser() {
  const cookies = new Map();
  return {
    async request(path, { method = "GET", body, expected = 200 } = {}) {
      const headers = {
        Origin: new URL(base).origin,
        ...(cookies.size
          ? { Cookie: [...cookies].map(([k, v]) => k + "=" + v).join("; ") }
          : {}),
      };
      if (body) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
      }
      const r = await fetchForTest(base + path, {
        method,
        body,
        headers,
        redirect: "manual",
      });
      for (const c of r.headers.getSetCookie()) {
        const pair = c.split(";")[0];
        const i = pair.indexOf("=");
        cookies.set(pair.slice(0, i), pair.slice(i + 1));
      }
      const data = await r.json();
      assert.ok(
        (Array.isArray(expected) ? expected : [expected]).includes(r.status),
        `${path}: ${r.status} ${JSON.stringify(data)}`,
      );
      return data;
    },
  };
}
const admin = browser(),
  candidate = browser(),
  created = browser(),
  anon = browser();
const api = (client, path, options) =>
  client.request("/api/v1/" + path, options);
await admin.request("/api/auth/sign-in/email", {
  method: "POST",
  body: { email: "admin@example.test", password },
});
const adminActor = await api(admin, "me");
assert.ok(adminActor.roles.includes("admin_technique"));
const email = `inscription-${run}@example.test`;
await candidate.request("/api/auth/sign-up/email", {
  method: "POST",
  body: {
    name: "Inscription fictive " + run,
    email,
    password,
    role: "admin",
    roles: ["admin_technique"],
  },
});
const actor = await api(candidate, "me");
assert.deepEqual(actor.roles, ["candidat"]);
assert.ok(actor.candidateId);
await api(anon, "admin/comptes", { expected: 401 });
await api(candidate, "admin/comptes", { expected: 403 });
await api(candidate, "admin/campagnes", { expected: 403 });
const createdInput = {
  name: "Compte créé dans l’administration",
  email: `creation-admin-${run}@example.test`,
  password,
  roles: ["candidat"],
  campagneIds: [],
};
await api(candidate, "admin/comptes", {
  method: "POST",
  body: createdInput,
  expected: 403,
});
const account = await api(admin, "admin/comptes", {
  method: "POST",
  body: createdInput,
  expected: 201,
});
assert.ok(!JSON.stringify(account).includes(password));
await api(admin, "admin/comptes", {
  method: "POST",
  body: createdInput,
  expected: 409,
});
await created.request("/api/auth/sign-in/email", {
  method: "POST",
  body: { email: createdInput.email, password },
});
assert.equal((await api(created, "me")).id, account.id);
let found = (
  await api(admin, "admin/comptes?q=" + encodeURIComponent(email))
).items.find((r) => r.id === actor.id);
assert.ok(found);
const campaigns = (await api(admin, "admin/campagnes")).items;
const campaign = campaigns.find((c) => ["2026-2027", "ESSAI-M1"].includes(c.code));
assert.ok(campaign);
const draft = await api(candidate, "candidatures", {
  method: "POST",
  body: { campagneId: campaign.id },
  expected: 201,
});
await api(candidate, "comptes/" + actor.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: found.revision,
    actif: true,
    roles: ["admin_technique"],
    campagneIds: [],
  },
  expected: 403,
});
const changed = await api(admin, "comptes/" + actor.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: found.revision,
    actif: true,
    roles: ["candidat", "coordination"],
    campagneIds: [campaign.id],
  },
});
assert.equal(changed.revision, found.revision + 1);
assert.deepEqual(changed.campagneIds, [campaign.id]);
assert.ok((await api(candidate, "me")).roles.includes("coordination"));
await api(admin, "comptes/" + actor.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: found.revision,
    actif: true,
    roles: ["candidat"],
    campagneIds: [],
  },
  expected: 409,
});
const disabled = await api(admin, "comptes/" + actor.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: changed.revision,
    actif: false,
    roles: ["candidat"],
    campagneIds: [],
  },
});
await api(candidate, "me", { expected: [401, 403] });
await api(admin, "comptes/" + actor.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: disabled.revision,
    actif: true,
    roles: ["candidat"],
    campagneIds: [],
  },
});
await candidate.request("/api/auth/sign-in/email", {
  method: "POST",
  body: { email, password },
});
assert.equal((await api(candidate, "me")).candidateId, actor.candidateId);
assert.equal((await api(candidate, "candidatures/" + draft.id)).id, draft.id);
const self = (
  await api(admin, "admin/comptes?q=admin%40example.test")
).items.find((a) => a.id === adminActor.id);
assert.ok(self);
await api(admin, "comptes/" + self.id + "/habilitations", {
  method: "PATCH",
  body: {
    revision: self.revision,
    actif: false,
    roles: ["candidat"],
    campagneIds: [],
  },
  expected: 422,
});
const denied = (await api(admin, "candidatures")).items;
assert.equal(denied.length, 0);
for (const [path, expected] of [
  ["/", 200],
  ["/connexion", 200],
  ["/inscription", 200],
  ["/brand/iscae-logo.png", 200],
  ["/demo", 404],
  ["/demo/18-90", 404],
]) {
  const r = await fetch(base + path);
  assert.equal(r.status, expected, path);
  if (path === "/" || path === "/inscription") {
    const text = await r.text();
    assert.match(text, /Créer/);
    assert.doesNotMatch(text, /figma|\/demo/i);
  }
}
console.log(
  "RECETTE COMPTES RÉUSSIE : inscription publique, connexion, création admin, rôles, campagnes, désactivation et protection des droits.",
);
console.log(
  "Ancien prototype retiré ; accueil, inscription et logo local accessibles.",
);
