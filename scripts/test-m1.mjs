import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { fetchForTest } from "./test-http.mjs";
const base =
  process.env.M1_TEST_BASE_URL ||
  process.env.BETTER_AUTH_URL ||
  "http://localhost:3000";
if (
  process.env.DEMO_SEED_ENABLED !== "true" ||
  process.env.NODE_ENV === "production"
)
  throw new Error(
    "Recette réservée aux données fictives : DEMO_SEED_ENABLED=true hors production.",
  );
// La recette vérifie l’assistant simulé, qui n’est utilisé qu’en mode démonstration.
{
  const statut = await (
    await fetchForTest(base + "/api/v1/assistant/statut", {
      headers: { Cookie: "iscae_demo=1" },
    })
  ).json();
  if (statut.provider !== "simule")
    throw new Error(
      "Le mode démonstration est désactivé par l’administrateur : réactivez-le (Comptes et rôles → Mode démonstration) pour lancer la recette M1, qui vérifie l’assistant simulé.",
    );
}
const pool = new Pool({
  connectionString: process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL,
});
const run = randomUUID().slice(0, 8);
const password = "00000000";
function browser() {
  // Mode démonstration : l’assistant simulé, aux réponses reproductibles, est vérifié
  // ici même si le modèle local est configuré (il se vérifie avec test:ollama).
  const cookies = new Map([["iscae_demo", "1"]]);
  return {
    async request(
      path,
      { method = "GET", body, headers = {}, expected = 200, raw = false } = {},
    ) {
      const h = new Headers(headers);
      h.set("Origin", new URL(base).origin);
      if (cookies.size)
        h.set("Cookie", [...cookies].map(([k, v]) => k + "=" + v).join("; "));
      if (body && !(body instanceof FormData)) {
        h.set("Content-Type", "application/json");
        body = JSON.stringify(body);
      }
      const response = await fetchForTest(base + path, {
        method,
        body,
        headers: h,
        redirect: "manual",
      });
      for (const cookie of response.headers.getSetCookie()) {
        const [pair] = cookie.split(";");
        const i = pair.indexOf("=");
        cookies.set(pair.slice(0, i), pair.slice(i + 1));
      }
      const result = raw
        ? Buffer.from(await response.arrayBuffer())
        : await response.json();
      assert.ok(
        (Array.isArray(expected) ? expected : [expected]).includes(
          response.status,
        ),
        `${method} ${path}: ${response.status} ${raw ? "" : JSON.stringify(result)}`,
      );
      return result;
    },
  };
}
const a = browser(),
  b = browser(),
  coord = browser(),
  outside = browser(),
  tech = browser(),
  anonymous = browser();
const api = (client, path, options) =>
  client.request("/api/v1/" + path, options);
const log = (message) => console.log("OK · " + message);
const pdf = Buffer.from(
  "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n",
);
let applicationId;
try {
  for (const [client, suffix] of [
    [a, "a"],
    [b, "b"],
  ])
    await client.request("/api/auth/sign-up/email", {
      method: "POST",
      body: {
        email: `recette-${run}-${suffix}@example.test`,
        password,
        name: `Recette fictive ${run} ${suffix}`,
      },
    });
  for (const [client, email] of [
    [coord, "coordination@example.test"],
    [tech, "admin@example.test"],
  ])
    await client.request("/api/auth/sign-in/email", {
      method: "POST",
      body: { email, password },
    });
  const outsideEmail = `hors-perimetre-${run}@example.test`;
  await api(tech, "admin/comptes", {
    method: "POST",
    body: {
      name: "Coordination fictive hors périmètre",
      email: outsideEmail,
      password,
      roles: ["coordination"],
      campagneIds: [],
    },
    expected: 201,
  });
  await outside.request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: outsideEmail, password },
  });
  await api(anonymous, "me", { expected: 401 });
  const me = await api(a, "me");
  assert.ok(me.roles.includes("candidat"));
  const campaigns = await api(a, "campagnes/ouvertes");
  const campaign = campaigns.items.find((c) => c.code === "ESSAI-M1");
  assert.ok(campaign, "Exécuter npm run db:seed.");
  const created = await api(a, "candidatures", {
    method: "POST",
    body: { campagneId: campaign.id },
    expected: 201,
  });
  applicationId = created.id;
  assert.equal(
    (
      await api(a, "candidatures", {
        method: "POST",
        body: { campagneId: campaign.id },
        expected: 201,
      })
    ).id,
    applicationId,
  );
  const path = "candidatures/" + applicationId;
  let d = await api(a, path);
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { prenom: "Salma recette" } },
  });
  d = await api(a, path);
  assert.equal(d.answers.prenom, "Salma recette");
  let session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  const pending = session.question;
  const faq = await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "Quelles pièces dois-je joindre ?" },
  });
  assert.ok(faq.sources.length);
  assert.equal(
    (await api(a, path + "/assistant", { method: "PUT", body: {} })).question,
    pending,
  );
  const unavailable = await api(anonymous, "assistant/questions", {
    method: "POST",
    body: { campagneId: campaign.id, message: "Quel est le tarif futur ?" },
  });
  assert.equal(unavailable.sources.length, 0);
  assert.match(unavailable.answer, /coordination/);
  const partial = await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "Un master en finance." },
  });
  assert.match(partial.answer, /partielle/);
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  assert.equal(session.proposals.length, 1);
  const ambiguous = await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: {
      revision: d.revision,
      message: "Un master en finance à l’Université Atlas en 2024 ou 2023.",
    },
  });
  assert.match(ambiguous.answer, /Plusieurs années/);
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  assert.ok(session.proposals.every((p) => p.code !== "year"));
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: {
      revision: d.revision,
      message: "Un master en finance à l’Université Atlas en 2024.",
    },
  });
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  assert.equal(session.proposals.length, 3);
  assert.equal((await api(a, path)).answers.degree, undefined);
  const confirmations = session.proposals.map((p) => ({
    id: p.id,
    value: p.valeur,
    replace: false,
  }));
  const confirmBody = { revision: d.revision, confirmations };
  const applied = await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: confirmBody,
  });
  const replay = await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: confirmBody,
  });
  assert.equal(replay.revision, applied.revision);
  assert.equal(replay.replayed, true);
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: {
      ...confirmBody,
      confirmations: confirmations.map((c, i) =>
        i === 0 ? { ...c, value: "Autre valeur" } : c,
      ),
    },
    expected: 409,
  });
  await a.request("/api/auth/sign-out", { method: "POST", body: {} });
  await a.request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: `recette-${run}-a@example.test`, password },
  });
  d = await api(a, path);
  assert.equal(d.answers.prenom, "Salma recette");
  assert.match(d.answers.degree, /master en finance/i);
  assert.equal(d.answers.year, 2024);
  assert.equal(d.id, applicationId);
  log(
    "Formulaire + chatbot confirmé : valeurs persistantes dans le même dossier après déconnexion/reconnexion.",
  );
  await api(b, path, { expected: 404 });
  assert.ok(
    !(await api(b, "candidatures")).items.some(
      (item) => item.id === applicationId,
    ),
  );
  await api(b, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: d.revision, confirmed: true },
    expected: 404,
  });
  await api(b, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { nom: "Intrusion" } },
    expected: 404,
  });
  await api(b, path + "/assistant", { method: "PUT", body: {}, expected: 404 });
  await api(b, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "degree: Intrusion" },
    expected: 404,
  });
  await api(b, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: confirmBody,
    expected: 404,
  });
  await api(coord, path, { expected: 404 });
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { role: "coordination" } },
    expected: 422,
  });
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "champ_hors_formulaire: intrusion" },
    expected: 422,
  });
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: {
      revision: d.revision,
      confirmations: [{ id: randomUUID(), value: "x", replace: false }],
    },
    expected: 422,
  });
  const csrf = await fetch(base + "/api/v1/" + path, {
    method: "PATCH",
    headers: {
      Origin: "https://example.invalid",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ revision: d.revision, answers: {} }),
  });
  assert.equal(csrf.status, 403);
  log(
    "Accès à un autre dossier/session, champ hors formulaire et requête intersite refusés.",
  );
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "degree: Master corrigé" },
  });
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  let correction = {
    revision: d.revision,
    confirmations: session.proposals.map((p) => ({
      id: p.id,
      value: p.valeur,
      replace: false,
    })),
  };
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: correction,
    expected: 422,
  });
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { telephone: "+212600000000" } },
  });
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: {
      ...correction,
      confirmations: correction.confirmations.map((c) => ({
        ...c,
        replace: true,
      })),
    },
    expected: 409,
  });
  d = await api(a, path);
  assert.match(d.answers.degree, /master en finance/i);
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "degree: Master corrigé" },
  });
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: {
      revision: d.revision,
      confirmations: session.proposals.map((p) => ({
        id: p.id,
        value: "Master en finance confirmé",
        replace: true,
      })),
    },
  });
  d = await api(a, path);
  assert.equal(d.answers.degree, "Master en finance confirmé");
  log(
    "Correction avant confirmation, remplacement explicite et conflit formulaire/chatbot vérifiés.",
  );
  // Conversation guidée : réponse courte à la question affichée par la page.
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "oui", question: "champ_hors_formulaire" },
    expected: 422,
  });
  await api(b, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "oui", question: "exactitude" },
    expected: 404,
  });
  const declined = await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "non", question: "exactitude" },
  });
  assert.equal(declined.declined, true);
  assert.ok(
    !(await api(a, path + "/assistant", { method: "PUT", body: {} })).proposals.some(
      (p) => p.code === "exactitude",
    ),
  );
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "Oui, je certifie", question: "exactitude" },
  });
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  assert.equal(
    session.proposals.find((p) => p.code === "exactitude")?.valeur,
    true,
  );
  assert.equal((await api(a, path)).answers.exactitude, undefined);
  await api(a, "assistant/" + session.id + "/confirmations", {
    method: "POST",
    body: {
      revision: d.revision,
      confirmations: session.proposals.map((p) => ({
        id: p.id,
        value: p.valeur,
        replace: false,
      })),
    },
  });
  d = await api(a, path);
  assert.equal(d.answers.exactitude, true);
  log(
    "Conversation guidée : « oui » à la déclaration proposé puis confirmé ; refus, question hors formulaire et autre dossier contrôlés.",
  );
  await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: d.revision, confirmed: true },
    expected: 422,
  });
  await api(a, path, {
    method: "PATCH",
    body: {
      revision: d.revision,
      answers: {
        nom: "El Amrani",
        experience: 8,
        motivation: "Projet professionnel fictif de recette.",
        exactitude: true,
      },
    },
  });
  d = await api(a, path);
  await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: d.revision, confirmed: true },
    expected: 422,
  });
  let pieceId;
  for (const c of d.categories.filter((c) => c.obligatoire)) {
    const bad = new FormData();
    bad.set("revision", String(d.revision));
    bad.set("categorieId", c.id);
    bad.set(
      "fichier",
      new File(["<html>faux</html>"], "faux.pdf", { type: "application/pdf" }),
    );
    await api(a, path + "/pieces", {
      method: "POST",
      body: bad,
      expected: 415,
    });
    const form = new FormData();
    form.set("revision", String(d.revision));
    form.set("categorieId", c.id);
    form.set(
      "fichier",
      new File([pdf], c.code + ".pdf", { type: "application/pdf" }),
    );
    const uploaded = await api(a, path + "/pieces", {
      method: "POST",
      body: form,
      expected: 201,
    });
    pieceId = uploaded.id;
    d = await api(a, path);
  }
  const downloaded = await a.request("/api/v1/pieces/" + pieceId + "/contenu", {
    raw: true,
  });
  assert.deepEqual(downloaded, pdf);
  await api(b, "pieces/" + pieceId + "/contenu", { expected: 404 });
  await api(anonymous, "pieces/" + pieceId + "/contenu", { expected: 401 });
  const key = randomUUID();
  const body = { revision: d.revision, confirmed: true };
  await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { ...body, confirmed: false },
    expected: 422,
  });
  const submitted = await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": key },
    body,
  });
  assert.equal(submitted.statut, "soumis");
  assert.deepEqual(
    await api(a, path + "/depot", {
      method: "POST",
      headers: { "Idempotency-Key": key },
      body,
    }),
    submitted,
  );
  await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": key },
    body: { ...body, revision: 999 },
    expected: 409,
  });
  await api(a, path, {
    method: "PATCH",
    body: {
      revision: submitted.revision,
      answers: { nom: "Modification après dépôt" },
    },
    expected: 409,
  });
  assert.equal(
    Number(
      (
        await pool.query(
          "SELECT count(*) AS n FROM depot WHERE candidature_id=$1",
          [applicationId],
        )
      ).rows[0].n,
    ),
    1,
  );
  const snapshot = (
    await pool.query("SELECT instantane FROM depot WHERE candidature_id=$1", [
      applicationId,
    ])
  ).rows[0].instantane;
  assert.equal(snapshot.answers.prenom, "Salma recette");
  assert.equal(snapshot.answers.degree, "Master en finance confirmé");
  assert.equal(snapshot.pieces.length, 2);
  log(
    "Pièces privées persistantes, contenu contrôlé, dépôt complet et confirmé, rejeux sans doublon, instantané figé.",
  );
  assert.ok(
    (await api(coord, "candidatures?statut=soumis")).items.some(
      (r) => r.id === applicationId,
    ),
  );
  await api(outside, path, { expected: 404 });
  await api(tech, path, { expected: 404 });
  const detail = await api(coord, path);
  assert.equal(detail.answers.prenom, "Salma recette");
  assert.equal(detail.answers.degree, "Master en finance confirmé");
  await coord.request("/api/v1/pieces/" + pieceId + "/contenu", { raw: true });
  await api(a, path + "/statut", {
    method: "PATCH",
    body: { revision: detail.revision, statut: "en_verification" },
    expected: 403,
  });
  let updated = await api(coord, path + "/statut", {
    method: "PATCH",
    body: { revision: detail.revision, statut: "en_verification" },
  });
  await api(coord, "pieces/" + pieceId + "/verification", {
    method: "PATCH",
    body: { etat: "conforme", commentaire: "Pièce fictive contrôlée." },
  });
  d = await api(coord, path);
  await api(coord, path + "/statut", {
    method: "PATCH",
    body: {
      revision: d.revision,
      statut: "incomplet",
      motif: "Merci de préciser votre motivation fictive.",
      echeance: new Date(Date.now() + 86400000).toISOString(),
    },
  });
  d = await api(a, path);
  assert.equal(d.editable, true);
  await api(a, path, {
    method: "PATCH",
    body: {
      revision: d.revision,
      answers: { motivation: "Complément fictif transmis à la coordination." },
    },
  });
  d = await api(a, path);
  await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: d.revision, confirmed: true },
  });
  d = await api(coord, path);
  assert.equal(d.statut, "en_verification");
  assert.equal(d.complements[0].etat, "repondu");
  await api(coord, path + "/statut", {
    method: "PATCH",
    body: {
      revision: d.revision,
      statut: "recevable",
      motif: "Recevabilité fictive enregistrée par la coordination.",
    },
  });
  d = await api(coord, path);
  assert.equal(d.statut, "recevable");
  assert.ok(d.history.length >= 6);
  log(
    "Coordination : dossier soumis retrouvé, pièces accessibles, complément transmis puis recevabilité historisée.",
  );
  const bId = (
    await api(b, "candidatures", {
      method: "POST",
      body: { campagneId: campaign.id },
      expected: 201,
    })
  ).id;
  const bData = await api(b, "candidatures/" + bId);
  const concurrent = await Promise.all(
    [0, 1].map((n) =>
      api(b, "candidatures/" + bId, {
        method: "PATCH",
        body: { revision: bData.revision, answers: { nom: "Concurrent " + n } },
        expected: [200, 409],
      }),
    ),
  );
  assert.equal(
    concurrent.filter((r) => r.code === "REVISION_INVALIDE").length,
    1,
  );
  assert.equal(
    concurrent.filter((r) => r.revision === bData.revision + 1).length,
    1,
  );
  const bLatest = await api(b, "candidatures/" + bId);
  const { assistantMessage, resumeAssistant } =
    await import("../src/server/assistant.ts");
  const { saveAnswers } = await import("../src/server/m1.ts");
  const bActor = await api(b, "me");
  const old = process.env.ASSISTANT_ENABLED;
  process.env.ASSISTANT_ENABLED = "false";
  try {
    await saveAnswers(bActor, bId, bLatest.revision, {
      prenom: "Formulaire disponible sans assistant",
    });
    const resumed = await resumeAssistant(bActor, bId);
    assert.equal(resumed.enabled, false);
    await assert.rejects(
      () =>
        assistantMessage(
          bActor,
          resumed.id,
          bLatest.revision + 1,
          "degree: Test",
        ),
      (e) => e.status === 503,
    );
    assert.equal(
      (await api(b, "candidatures/" + bId)).answers.prenom,
      "Formulaire disponible sans assistant",
    );
  } finally {
    process.env.ASSISTANT_ENABLED = old;
  }
  const { db } = await import("../src/server/db.ts");
  await db().end();
  const closedCampaign = (
    await pool.query(
      "INSERT INTO campagne(code,libelle,ouverture,cloture) VALUES($1,'Recette période fermée',now()-interval '2 days',now()-interval '1 day') RETURNING id",
      ["FERMEE-" + run],
    )
  ).rows[0];
  const closedVersion = (
    await pool.query(
      "INSERT INTO formulaire_version(campagne_id,numero,etat,auteur_id,publie_le) VALUES($1,1,'publie',$2,now()) RETURNING id",
      [closedCampaign.id, me.id],
    )
  ).rows[0];
  await api(b, "candidatures", {
    method: "POST",
    body: { campagneId: closedCampaign.id },
    expected: 422,
  });
  const closedDraft = (
    await pool.query(
      "INSERT INTO candidature(candidat_id,campagne_id,formulaire_version_id) VALUES($1,$2,$3) RETURNING id",
      [bActor.candidateId, closedCampaign.id, closedVersion.id],
    )
  ).rows[0];
  await api(b, "candidatures/" + closedDraft.id, {
    method: "PATCH",
    body: { revision: 0, answers: {} },
    expected: 422,
  });
  await api(b, "candidatures/" + closedDraft.id + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: 0, confirmed: true },
    expected: 422,
  });
  await pool.query("UPDATE compte SET actif=false WHERE id=$1", [bActor.id]);
  try {
    await api(b, "me", { expected: 403 });
  } finally {
    await pool.query("UPDATE compte SET actif=true WHERE id=$1", [bActor.id]);
  }
  await assert.rejects(
    () =>
      pool.query("UPDATE formulaire_version SET etat='brouillon' WHERE id=$1", [
        d.formulaire_version_id,
      ]),
    /immuable/,
  );
  const largeFile = new FormData();
  largeFile.set("revision", String(bLatest.revision + 1));
  largeFile.set("categorieId", bData.categories[0].id);
  largeFile.set(
    "fichier",
    new File([new Uint8Array(5242881)], "trop-grand.pdf", {
      type: "application/pdf",
    }),
  );
  await api(b, "candidatures/" + bId + "/pieces", {
    method: "POST",
    body: largeFile,
    expected: 413,
  });
  log(
    "Période fermée, compte désactivé, fichier trop volumineux et réouverture d’une version publiée refusés.",
  );
  await assert.rejects(
    () =>
      pool.query(
        "UPDATE question_version SET libelle='Altération' WHERE formulaire_version_id=$1",
        [d.formulaire_version_id],
      ),
    /immuable/,
  );
  await assert.rejects(
    () =>
      pool.query("UPDATE depot SET numero=99 WHERE candidature_id=$1", [
        applicationId,
      ]),
    /immuable/,
  );
  for (const [client, path] of [
    [a, "/candidatures/" + applicationId],
    [coord, "/coordination/" + applicationId],
    [a, "/espace"],
  ]) {
    const html = await client.request(path, { raw: true });
    assert.match(html.toString(), /ISCAE/);
  }
  log(
    "IA-01 à IA-05, formulaire sans assistant et immutabilité des versions/dépôts vérifiés au niveau serveur.",
  );
  console.log(
    "RECETTE M1 RÉUSSIE · dossier fictif " +
      applicationId +
      " · compte recette-" +
      run +
      "-a@example.test",
  );
  console.log(
    "Aucune donnée préexistante supprimée. Contrôle visuel et clics navigateur à compléter manuellement.",
  );
} finally {
  await pool.end();
}
