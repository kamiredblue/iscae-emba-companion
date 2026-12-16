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
// Numéro de pièce propre à chaque recette (la clé est unique par campagne).
const identityNumber = "RC" + run.toUpperCase();
// Pièce valable trois ans de plus et motivation assez longue pour le dépôt (formulaire v4).
const validUntil = new Date().getFullYear() + 3 + "-06-30";
const MOTIVATION =
  "Je souhaite suivre l’Executive MBA pour structurer mon expérience de manager et préparer une prise de poste de direction financière.";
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
  const campaign = campaigns.items.find((c) => ["2026-2027", "ESSAI-M1"].includes(c.code));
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
  // Information sur la protection des données : rien n’est traité avant l’accord.
  assert.equal(session.consent, false);
  await api(a, "assistant/" + session.id + "/messages", {
    method: "POST",
    body: { revision: d.revision, message: "Quelles pièces dois-je joindre ?" },
    expected: 409,
  });
  await api(b, "assistant/" + session.id + "/consentement", {
    method: "POST",
    body: { accepte: true },
    expected: 404,
  });
  await api(a, "assistant/" + session.id + "/consentement", {
    method: "POST",
    body: { accepte: true },
  });
  session = await api(a, path + "/assistant", { method: "PUT", body: {} });
  assert.equal(session.consent, true);
  log("Assistant : aucun échange avant l’accord du candidat sur la protection des données.");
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
  // Le sexe, déduit du prénom, s’ajoute aux propositions : seul le diplôme est attendu ici.
  assert.deepEqual(
    session.proposals.filter((p) => !["sexe", "secteur"].includes(p.code)).map((p) => p.code),
    ["degree"],
  );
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
  assert.deepEqual(
    session.proposals
      .filter((p) => !["sexe", "secteur"].includes(p.code))
      .map((p) => p.code)
      .sort(),
    ["degree", "school", "year"],
  );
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
        sexe: "Femme",
        secteur: "Banque, finance, assurance",
        experience: 8,
        type_piece_identite: "CIN",
        numero_piece_identite: identityNumber,
        validite_piece_identite: validUntil,
        motivation: "Trop court.",
        exactitude: true,
      },
    },
  });
  d = await api(a, path);
  assert.equal(d.answers.numero_piece_identite, identityNumber);
  // Contrôles de saisie (formulaire v4) : chaque valeur impossible est refusée avec son explication.
  for (const [answers, code, pattern] of [
    [{ telephone: "pas de téléphone" }, "REPONSE_INVALIDE", /chiffres/],
    [{ telephone: "06 12" }, "REPONSE_INVALIDE", /entre 8 et 15 chiffres/],
    [{ nom: "Amrani 2" }, "REPONSE_INVALIDE", /lettres/],
    [{ naissance: "2031-01-01" }, "REPONSE_INVALIDE", /moins de 18 ans/],
    [{ naissance: "1900-01-01" }, "REPONSE_INVALIDE", /plus de 80 ans/],
    [{ validite_piece_identite: "2019-01-01" }, "REPONSE_INVALIDE", /expirée/],
    [{ validite_piece_identite: "2095-01-01" }, "REPONSE_INVALIDE", /20 ans/],
    [{ year: 2095 }, "REPONSE_INVALIDE", /futur/],
    [{ naissance: "1990-04-02", year: 1999 }, "REPONSE_INCOHERENTE", /date de naissance/],
    [{ naissance: "1990-04-02", experience: 40 }, "REPONSE_INCOHERENTE", /date de naissance/],
    [
      { autres_experiences: [{ poste: "Analyste", employeur: "Atlas", debut: 2020, fin: 2018 }] },
      "REPONSE_INVALIDE",
      /avant « Année de début »/,
    ],
    [
      { autres_experiences: [{ poste: "Analyste", employeur: "Atlas", debut: 2031 }] },
      "REPONSE_INVALIDE",
      /futur/,
    ],
  ]) {
    const refused = await api(a, path, {
      method: "PATCH",
      body: { revision: d.revision, answers },
      expected: 422,
    });
    assert.equal(refused.code, code, JSON.stringify(answers));
    assert.match(refused.message, pattern, JSON.stringify(answers));
  }
  // Une date de naissance enregistrée rend incohérente une année de diplôme saisie ensuite.
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { naissance: "1990-04-02", telephone: "06 12  34 56 78" } },
  });
  d = await api(a, path);
  assert.equal(d.answers.telephone, "06 12 34 56 78");
  const late = await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { year: 2001 } },
    expected: 422,
  });
  assert.equal(late.code, "REPONSE_INCOHERENTE");
  // Motivation trop courte : le brouillon l’accepte, le dépôt la refuse.
  const short = await api(a, path + "/depot", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: { revision: d.revision, confirmed: true },
    expected: 422,
  });
  assert.match(short.message, /au moins 100 caractères/);
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { motivation: MOTIVATION } },
  });
  d = await api(a, path);
  log(
    "Contrôles de saisie : téléphone, nom, dates de naissance et de validité, années futures, cohérence avec la naissance, fin avant début et motivation trop courte refusés.",
  );
  await api(a, path, {
    method: "PATCH",
    body: { revision: d.revision, answers: { numero_piece_identite: "x 1" } },
    expected: 422,
  });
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
  // Une pièce par catégorie obligatoire (CV, diplôme, justificatif de paiement).
  assert.equal(snapshot.pieces.length, d.categories.filter((c) => c.obligatoire).length);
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
    },
  });
  d = await api(a, path);
  assert.equal(d.editable, true);
  // Message et échéance facultatifs : texte générique et 14 jours par défaut.
  assert.match(d.complements[0].demande, /compléter/);
  assert.ok(new Date(d.complements[0].echeance) > new Date(Date.now() + 13 * 86400000));
  await api(a, path, {
    method: "PATCH",
    body: {
      revision: d.revision,
      answers: { motivation: MOTIVATION + " Complément transmis à la coordination." },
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
    },
  });
  d = await api(coord, path);
  assert.equal(d.statut, "recevable");
  assert.ok(d.history.length >= 6);
  log(
    "Coordination : dossier soumis retrouvé, pièces accessibles, complément sans message transmis puis recevabilité sans motif historisée.",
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
        body: { revision: bData.revision, answers: { nom: ["Concurrent", "Rival"][n] } },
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
  // Une même pièce d’identité ne sert qu’à une candidature par campagne, même avec un autre compte.
  const bIdentity = await api(b, "candidatures/" + bId);
  const taken = await api(b, "candidatures/" + bId, {
    method: "PATCH",
    body: {
      revision: bIdentity.revision,
      answers: { type_piece_identite: "CIN", numero_piece_identite: identityNumber.toLowerCase() },
    },
    expected: 409,
  });
  assert.equal(taken.code, "IDENTITE_DEJA_UTILISEE");
  log("Clé unique : un numéro de CIN déjà déposé est refusé sur un autre compte.");
  // CV d’abord : le CV est joint au dossier puis lu ; rien n’est enregistré sans confirmation.
  const PDFDocument = (await import("pdfkit")).default;
  const cvPdf = await new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    for (const line of [
      "Yasmine RECETTE",
      "Téléphone : +212 6 11 22 33 44",
      "Née le 02/05/1985",
      "EXPÉRIENCE",
      "2017 – aujourd’hui : Responsable des achats chez Entreprise Recette",
      "2010 - 2017 : Acheteuse chez Société Témoin",
      "FORMATION",
      "2009 : Master en logistique — Université Témoin de Rabat",
    ])
      doc.text(line);
    doc.end();
  });
  let bSession = await api(b, "candidatures/" + bId + "/assistant", {
    method: "PUT",
    body: {},
  });
  const cvForm = () => {
    const form = new FormData();
    form.set("revision", String(bIdentity.revision));
    form.set("fichier", new File([cvPdf], "CV-recette.pdf", { type: "application/pdf" }));
    return form;
  };
  await api(b, "assistant/" + bSession.id + "/cv", {
    method: "POST",
    body: cvForm(),
    expected: 409,
  });
  await api(b, "assistant/" + bSession.id + "/consentement", {
    method: "POST",
    body: { accepte: true },
  });
  await api(a, "assistant/" + bSession.id + "/cv", {
    method: "POST",
    body: cvForm(),
    expected: 404,
  });
  const read = await api(b, "assistant/" + bSession.id + "/cv", {
    method: "POST",
    body: cvForm(),
  });
  assert.ok(read.count >= 5, JSON.stringify(read));
  bSession = await api(b, "candidatures/" + bId + "/assistant", {
    method: "PUT",
    body: {},
  });
  const proposed = Object.fromEntries(bSession.proposals.map((p) => [p.code, p.valeur]));
  assert.equal(proposed.company, "Entreprise Recette");
  assert.equal(proposed.position, "Responsable des achats");
  assert.equal(proposed.year, 2009);
  const afterCv = await api(b, "candidatures/" + bId);
  assert.equal(afterCv.answers.company, undefined);
  assert.ok(afterCv.pieces.some((p) => p.nom_original === "CV-recette.pdf"));
  await api(b, "assistant/" + bSession.id + "/consentement", {
    method: "POST",
    body: { accepte: false },
  });
  assert.equal(
    (await api(b, "candidatures/" + bId + "/assistant", { method: "PUT", body: {} })).proposals.length,
    0,
  );
  log("CV lu après accord : propositions à confirmer, pièce jointe au dossier, retrait de l’accord sans trace.");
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
