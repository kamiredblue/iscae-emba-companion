import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { Pool } from "pg";
import ExcelJS from "exceljs";
import { fetchForTest } from "./test-http.mjs";
if (
  process.env.DEMO_SEED_ENABLED !== "true" ||
  process.env.NODE_ENV === "production"
)
  throw new Error("Recette M2 réservée aux données fictives.");
const base =
  process.env.M2_TEST_BASE_URL ||
  process.env.BETTER_AUTH_URL ||
  "http://localhost:3000";
const pool = new Pool({
  connectionString: process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL,
});
const run = randomUUID().slice(0, 8),
  password = "00000000";
function client() {
  const cookies = new Map();
  return {
    async request(
      path,
      { method = "GET", body, expected = 200, raw = false } = {},
    ) {
      const headers = new Headers({ Origin: new URL(base).origin });
      if (cookies.size)
        headers.set(
          "Cookie",
          [...cookies].map(([k, v]) => k + "=" + v).join("; "),
        );
      if (body !== undefined) {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(body);
      }
      const response = await fetchForTest(base + path, {
        method,
        body,
        headers,
        redirect: "manual",
      });
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(";")[0],
          i = pair.indexOf("=");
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
const api = (c, p, o) => c.request("/api/v1/" + p, o),
  post = (c, p, body, expected = 200) =>
    api(c, p, { method: "POST", body, expected }),
  patch = (c, p, body, expected = 200) =>
    api(c, p, { method: "PATCH", body, expected });
const login = (c, email) =>
  c.request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email, password },
  });
const log = (s) => console.log("OK · " + s);
const admin = client(),
  af = client(),
  co = client(),
  e = client(),
  other = client(),
  candidate = client(),
  outside = client(),
  draftCandidate = client();
try {
  for (const [c, email] of [
    [admin, "admin@example.test"],
    [af, "fonctionnel@example.test"],
    [co, "coordination@example.test"],
    [other, "evaluateur2@example.test"],
    [candidate, "concours@example.test"],
  ])
    await login(c, email);
  const campaigns = await api(co, "concours/options"),
    campaign = campaigns.campagnes.find((c) => ["2026-2027", "ESSAI-M1"].includes(c.code));
  assert.ok(campaign);
  const evaluator = await post(
    admin,
    "admin/comptes",
    {
      name: "=Évaluateur recette " + run,
      email: `eval-${run}@example.test`,
      password,
      roles: ["evaluateur"],
      campagneIds: [],
    },
    201,
  );
  await login(e, `eval-${run}@example.test`);
  await post(
    admin,
    "admin/comptes",
    {
      name: "Coordination hors périmètre " + run,
      email: `co-m2-${run}@example.test`,
      password,
      roles: ["coordination"],
      campagneIds: [],
    },
    201,
  );
  await login(outside, `co-m2-${run}@example.test`);
  await post(
    admin,
    "admin/comptes",
    {
      name: "Candidat brouillon " + run,
      email: `draft-m2-${run}@example.test`,
      password,
      roles: ["candidat"],
      campagneIds: [],
    },
    201,
  );
  await login(draftCandidate, `draft-m2-${run}@example.test`);
  const draft = await post(
    draftCandidate,
    "candidatures",
    { campagneId: campaign.id },
    201,
  );
  const fixture = (await api(candidate, "candidatures")).items[0];
  assert.equal(fixture.statut, "recevable");
  const sequence = Number(
    (await pool.query("SELECT count(*) AS n FROM session_concours")).rows[0].n,
  );
  const start = new Date(Date.UTC(2027, 2, 2 + sequence, 9)),
    end = new Date(start.getTime() + 3600000),
    day = start.toISOString().slice(0, 10);
  const criteria = [
    {
      code: "analyse",
      libelle: "Analyse écrite",
      noteMin: 0,
      noteMax: 20,
      coefficient: 2,
      commentaireRequis: true,
    },
    {
      code: "expression",
      libelle: "Expression",
      noteMin: 0,
      noteMax: 10,
      coefficient: 1,
      commentaireRequis: false,
    },
  ];
  let grid = await post(
    af,
    "grilles",
    {
      code: "RECETTE-" + run,
      libelle: "Grille de recette " + run,
      criteres: criteria,
    },
    201,
  );
  grid = await post(af, `grilles/${grid.id}/publication`, {
    revision: grid.revision,
  });
  await post(
    admin,
    "grilles",
    { code: "INTERDIT", libelle: "Interdit", criteres: criteria },
    403,
  );
  await patch(
    af,
    "grilles/" + grid.id,
    {
      revision: grid.revision,
      code: grid.code,
      libelle: "Modification interdite",
      criteres: criteria,
    },
    409,
  );
  const session = await post(
    co,
    "sessions-concours",
    {
      campagneId: campaign.id,
      libelle: "Recette M2 " + run,
      debuteLe: day,
      finitLe: day,
    },
    201,
  );
  await api(outside, "sessions-concours/" + session.id, { expected: 404 });
  await api(admin, "sessions-concours/" + session.id, { expected: 403 });
  const exam = await post(
    co,
    `sessions-concours/${session.id}/epreuves`,
    { libelle: "Écrit " + run, type: "ecrit", grilleVersionId: grid.id },
    201,
  );
  const commission = await post(
    co,
    `sessions-concours/${session.id}/commissions`,
    { libelle: "Commission " + run, evaluateurIds: [evaluator.id] },
    201,
  );
  const slot = await post(
    co,
    `epreuves/${exam.id}/creneaux`,
    {
      commissionId: commission.id,
      lieu: "Salle fictive " + run,
      debut: start.toISOString(),
      fin: end.toISOString(),
    },
    201,
  );
  await post(
    co,
    `epreuves/${exam.id}/creneaux`,
    {
      commissionId: commission.id,
      lieu: "Hors dates",
      debut: "2027-04-02T09:00:00Z",
      fin: "2027-04-02T10:00:00Z",
    },
    422,
  );
  await post(
    co,
    `epreuves/${exam.id}/creneaux`,
    {
      commissionId: commission.id,
      lieu: "Chevauchement",
      debut: new Date(start.getTime() + 1800000).toISOString(),
      fin: new Date(end.getTime() + 1800000).toISOString(),
    },
    422,
  );
  const assignBody = {
    candidatureId: fixture.id,
    creneauId: slot.id,
    evaluateurIds: [evaluator.id],
  };
  const otherActor = await api(other, "me");
  await post(
    co,
    `epreuves/${exam.id}/affectations`,
    { ...assignBody, evaluateurIds: [otherActor.id] },
    422,
  );
  await post(
    co,
    `epreuves/${exam.id}/affectations`,
    { ...assignBody, creneauId: randomUUID() },
    422,
  );
  await post(
    co,
    `epreuves/${exam.id}/affectations`,
    { ...assignBody, candidatureId: draft.id },
    422,
  );
  const assignment = await post(
    co,
    `epreuves/${exam.id}/affectations`,
    assignBody,
    201,
  );
  assert.equal(
    (await post(co, `epreuves/${exam.id}/affectations`, assignBody, 201)).id,
    assignment.id,
  );
  const plan = await api(co, "sessions-concours/" + session.id);
  assert.equal(plan.debute_le, day);
  assert.equal(plan.finit_le, day);
  assert.equal(plan.affectations.length, 1);
  assert.equal(plan.affectations[0].candidature_id, fixture.id);
  let evaluation = (await api(e, "evaluations")).items.find(
    (v) => v.candidature_id === fixture.id && v.session_id === session.id,
  );
  assert.ok(evaluation);
  await api(other, "evaluations/" + evaluation.id, { expected: 404 });
  assert.ok(
    !(await api(other, "evaluations")).items.some(
      (v) => v.id === evaluation.id,
    ),
  );
  await api(candidate, "evaluations/" + evaluation.id, { expected: 403 });
  log(
    "Compte évaluateur créé par l’administration, grille publiée, session/commission/créneau et affectation M1 recevable ; doublon, droits et incohérences refusés.",
  );
  let detail = await api(e, "evaluations/" + evaluation.id);
  const [c1, c2] = detail.criteres;
  const note1 = {
    critereId: c1.id,
    valeur: 15,
    commentaire: "Analyse étayée · essai fictif",
  };
  await patch(
    e,
    "evaluations/" + evaluation.id,
    { revision: detail.revision, notes: [{ ...note1, valeur: 21 }] },
    422,
  );
  await patch(
    e,
    "evaluations/" + evaluation.id,
    {
      revision: detail.revision,
      notes: [{ ...note1, critereId: randomUUID() }],
    },
    422,
  );
  await patch(e, "evaluations/" + evaluation.id, {
    revision: detail.revision,
    notes: [note1],
  });
  await e.request("/api/auth/sign-out", { method: "POST", body: {} });
  await login(e, `eval-${run}@example.test`);
  detail = await api(e, "evaluations/" + evaluation.id);
  assert.equal(Number(detail.notes[0].valeur), 15);
  await post(
    e,
    `evaluations/${evaluation.id}/validation`,
    { revision: detail.revision },
    422,
  );
  await patch(
    e,
    "evaluations/" + evaluation.id,
    { revision: 0, notes: [note1] },
    409,
  );
  // Modifier une note déjà enregistrée : la raison est facultative.
  await patch(e, "evaluations/" + evaluation.id, {
    revision: detail.revision,
    notes: [{ ...note1, valeur: 14 }],
  });
  detail = await api(e, "evaluations/" + evaluation.id);
  assert.equal(Number(detail.notes[0].valeur), 14);
  await patch(e, "evaluations/" + evaluation.id, {
    revision: detail.revision,
    motif: "Correction de la saisie fictive",
    notes: [
      { ...note1, valeur: 16 },
      { critereId: c2.id, valeur: 8, commentaire: "" },
    ],
  });
  detail = await api(e, "evaluations/" + evaluation.id);
  assert.ok(
    detail.historique.some(
      (h) => h.motif === "Correction de la saisie fictive",
    ),
  );
  const validated = await post(e, `evaluations/${evaluation.id}/validation`, {
    revision: detail.revision,
  });
  assert.equal(validated.etat, "validee");
  const review = await api(co, `affectations/${assignment.id}/evaluations`);
  assert.equal(review.items.length, 1);
  assert.equal(
    Number(review.items[0].criteres.find((c) => c.id === c1.id).valeur),
    16,
  );
  assert.ok(
    review.items[0].historique.some(
      (h) => h.motif === "Correction de la saisie fictive",
    ),
  );
  await api(outside, `affectations/${assignment.id}/evaluations`, {
    expected: 404,
  });
  await api(other, `affectations/${assignment.id}/evaluations`, {
    expected: 403,
  });
  await api(af, `affectations/${assignment.id}/evaluations`, { expected: 403 });
  await patch(
    co,
    "evaluations/" + evaluation.id,
    { revision: validated.revision, notes: [note1] },
    403,
  );
  assert.equal(
    (
      await post(e, `evaluations/${evaluation.id}/validation`, {
        revision: detail.revision,
      })
    ).revision,
    validated.revision,
  );
  await patch(
    e,
    "evaluations/" + evaluation.id,
    {
      revision: validated.revision,
      motif: "Tentative interdite",
      notes: [note1],
    },
    409,
  );
  await assert.rejects(
    pool.query("UPDATE note_critere SET valeur=1 WHERE evaluation_id=$1", [
      evaluation.id,
    ]),
    /verrouillee/,
  );
  log(
    "Brouillon retrouvé après reconnexion, barème/complétude/révision contrôlés, raison de modification facultative, validation idempotente et verrouillage API + PostgreSQL.",
  );
  const next = await post(
    af,
    "grilles",
    { code: grid.code, libelle: grid.libelle, sourceId: grid.id, criteres: [] },
    201,
  );
  await post(af, `grilles/${next.id}/publication`, { revision: next.revision });
  detail = await api(e, "evaluations/" + evaluation.id);
  assert.equal(detail.grille_version_id, grid.id);
  assert.equal(detail.grille_numero, 1);
  const conv = await post(
    co,
    `affectations/${assignment.id}/convocations`,
    {},
    201,
  );
  assert.equal(
    (await post(co, `affectations/${assignment.id}/convocations`, {}, 201)).id,
    conv.id,
  );
  assert.ok(
    (await api(candidate, "convocations")).items.some((v) => v.id === conv.id),
  );
  await api(draftCandidate, `convocations/${conv.id}/pdf`, { expected: 404 });
  const cvpdf = await api(candidate, `convocations/${conv.id}/pdf`, {
    raw: true,
  });
  assert.equal(cvpdf.subarray(0, 4).toString(), "%PDF");
  const queued = await post(co, `convocations/${conv.id}/envoi`, {});
  assert.equal(
    (await post(co, `convocations/${conv.id}/envoi`, {})).id,
    queued.id,
  );
  // Adresse d’essai : l’e-mail n’est jamais envoyé, et un second clic ne renvoie rien.
  assert.equal(queued.etat, "adresse_fictive");
  await api(co, `affectations/${assignment.id}/presence`, {
    method: "PUT",
    body: { statut: "present" },
  });
  await post(
    co,
    `affectations/${assignment.id}/incidents`,
    { description: "Incident fictif sans conséquence automatique." },
    201,
  );
  // Description facultative : un texte générique est enregistré.
  await post(co, `affectations/${assignment.id}/incidents`, {}, 201);
  let res = await api(co, `sessions-concours/${session.id}/resultats`);
  await api(af, `sessions-concours/${session.id}/resultats`, { expected: 403 });
  assert.equal(res.items[0].etat, "en_attente");
  assert.match(res.items[0].motifs.join(" "), /Règle/);
  await post(
    af,
    `sessions-concours/${session.id}/regles`,
    {
      nature: "fictive",
      reference: "Recette fictive, aucune règle officielle ISCAE",
      confirmation: true,
      algorithmeCode: "moyenne_ponderee_sur20",
      coefficients: { [exam.id]: 1 },
      decimales: 2,
    },
    201,
  );
  res = await post(co, `sessions-concours/${session.id}/resultats`, {});
  assert.equal(res.items[0].note, 16);
  const snapshot = res.items[0].instantane_id;
  assert.ok(snapshot);
  assert.equal(
    (await post(co, `sessions-concours/${session.id}/resultats`, {})).items[0]
      .instantane_id,
    snapshot,
  );
  await api(co, `affectations/${assignment.id}/presence`, {
    method: "PUT",
    body: { statut: "absent", motif: "Essai de règle absence" },
  });
  res = await api(co, `sessions-concours/${session.id}/resultats`);
  assert.equal(res.items[0].note, null);
  assert.equal(res.items[0].instantane_id, null);
  assert.match(res.items[0].motifs.join(" "), /absence/);
  await api(co, `affectations/${assignment.id}/presence`, {
    method: "PUT",
    // Correction d’une présence déjà enregistrée, sans raison : acceptée.
    body: { statut: "present" },
  });
  const oral = await post(
    co,
    `sessions-concours/${session.id}/epreuves`,
    { libelle: "Oral " + run, type: "oral", grilleVersionId: next.id },
    201,
  );
  const oralSlot = await post(
    co,
    `epreuves/${oral.id}/creneaux`,
    {
      commissionId: commission.id,
      lieu: "Salle orale fictive",
      debut: new Date(end.getTime() + 3600000).toISOString(),
      fin: new Date(end.getTime() + 7200000).toISOString(),
    },
    201,
  );
  const oralAssignment = await post(
    co,
    `epreuves/${oral.id}/affectations`,
    {
      candidatureId: fixture.id,
      creneauId: oralSlot.id,
      evaluateurIds: [evaluator.id],
    },
    201,
  );
  res = await api(co, `sessions-concours/${session.id}/resultats`);
  assert.equal(res.items[0].note, null);
  assert.match(res.items[0].motifs.join(" "), /ne couvre pas/);
  await post(
    af,
    `sessions-concours/${session.id}/regles`,
    {
      nature: "fictive",
      reference: "Écrit coefficient 2 et oral coefficient 1 · essai fictif",
      confirmation: true,
      algorithmeCode: "moyenne_ponderee_sur20",
      coefficients: { [exam.id]: 2, [oral.id]: 1 },
      decimales: 2,
    },
    201,
  );
  res = await api(co, `sessions-concours/${session.id}/resultats`);
  assert.equal(res.items[0].note, null);
  assert.match(res.items[0].motifs.join(" "), /non validée/);
  const oralEvaluation = (await api(e, "evaluations")).items.find(
    (v) => v.epreuve === "Oral " + run,
  );
  let oralDetail = await api(e, "evaluations/" + oralEvaluation.id);
  const oralNotes = oralDetail.criteres.map((c, i) => ({
    critereId: c.id,
    valeur: i === 0 ? 12 : 6,
    commentaire: "",
  }));
  await patch(e, "evaluations/" + oralEvaluation.id, {
    revision: oralDetail.revision,
    notes: oralNotes,
  });
  oralDetail = await api(e, "evaluations/" + oralEvaluation.id);
  // Commentaire conseillé sur ce critère, mais jamais obligatoire pour valider.
  await post(e, `evaluations/${oralEvaluation.id}/validation`, {
    revision: oralDetail.revision,
  });
  await api(co, `affectations/${oralAssignment.id}/presence`, {
    method: "PUT",
    body: { statut: "present" },
  });
  res = await post(co, `sessions-concours/${session.id}/resultats`, {});
  assert.equal(res.items[0].note, 14.67);
  const filtered = await api(
    co,
    `sessions-concours/${session.id}/resultats?epreuveId=${oral.id}&commissionId=${commission.id}&candidatureId=${fixture.id}`,
  );
  assert.equal(filtered.items.length, 1);
  log(
    "Écrit + oral, commentaire conseillé non bloquant, règle devenue incomplète et moyenne fictive pondérée 14,67/20 vérifiés.",
  );
  const csv = await api(
    co,
    `sessions-concours/${session.id}/export?format=csv`,
    { raw: true },
  );
  assert.match(csv.toString("utf8"), /Note finale \/20/);
  assert.match(csv.toString("utf8"), /14,67/);
  assert.match(csv.toString("utf8"), /Amal/);
  const xlsx = await api(
    co,
    `sessions-concours/${session.id}/export?format=xlsx`,
    { raw: true },
  );
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(xlsx);
  const sheet = book.getWorksheet("Résultats");
  const finalColumn = sheet
    .getRow(5)
    .values.findIndex((v) => String(v).startsWith("Note finale"));
  assert.ok(finalColumn > 0);
  assert.equal(sheet.getRow(6).getCell(finalColumn).value, 14.67);
  assert.ok(book.getWorksheet("Détail par épreuve"));
  assert.ok(book.getWorksheet("Synthèse"));
  const pdf = await api(
    co,
    `sessions-concours/${session.id}/export?format=pdf`,
    { raw: true },
  );
  assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
  await api(outside, `sessions-concours/${session.id}/export?format=csv`, {
    expected: 404,
  });
  await api(other, `sessions-concours/${session.id}/export?format=csv`, {
    expected: 403,
  });
  // Admissions : décision cochée par la coordination, lettre figée, aucun e-mail
  // vers une adresse d’essai, pas de doublon et lettre réservée au candidat.
  const admitted = await post(co, `sessions-concours/${session.id}/admissions`, {
    candidatureIds: [fixture.id],
  });
  const admission = admitted.items.find((x) => x.candidature_id === fixture.id);
  assert.ok(admission?.reference.startsWith("EMBA-ADM-"));
  assert.equal(admission.envoi, "adresse_fictive");
  const again = await post(co, `sessions-concours/${session.id}/admissions`, {
    candidatureIds: [fixture.id],
  });
  assert.equal(
    again.items.filter((x) => x.candidature_id === fixture.id).length,
    1,
  );
  // Une décision prise ne change pas : « non retenu » après l’admission est ignoré.
  const changed = await post(co, `sessions-concours/${session.id}/admissions`, {
    candidatureIds: [fixture.id],
    decision: "non_admis",
  });
  assert.equal(
    changed.items.find((x) => x.candidature_id === fixture.id).decision,
    "admis",
  );
  await post(
    co,
    `sessions-concours/${session.id}/admissions`,
    { candidatureIds: [draft.id] },
    422,
  );
  await api(outside, `sessions-concours/${session.id}/admissions`, {
    expected: 404,
  });
  assert.ok(
    (await api(candidate, "me/admissions")).items.some(
      (x) => x.id === admission.id,
    ),
  );
  const letter = await api(candidate, `admissions/${admission.id}/lettre`, {
    raw: true,
  });
  assert.equal(letter.subarray(0, 4).toString(), "%PDF");
  await api(draftCandidate, `admissions/${admission.id}/lettre`, {
    expected: 403,
  });
  log(
    "Admission cochée par la coordination, lettre PDF du candidat, adresse d’essai jamais contactée, doublon et accès étranger refusés.",
  );
  await mkdir(".local/qa-m2", { recursive: true });
  await writeFile(".local/qa-m2/lettre-acceptation.pdf", letter);
  await writeFile(".local/qa-m2/convocation.pdf", cvpdf);
  await writeFile(".local/qa-m2/resultats.pdf", pdf);
  await writeFile(".local/qa-m2/resultats.xlsx", xlsx);
  log(
    "Version de grille conservée ; convocations PDF privées et file dédupliquée ; présence/incidents ; attente sans règle, calcul fictif 16/20, invalidation après absence ; exports PDF/CSV/Excel et droits vérifiés.",
  );
  console.log("Session de recette : " + base + "/concours/" + session.id);
  console.log(
    "Compte évaluateur de recette : " +
      `eval-${run}@example.test` +
      " / " +
      password,
  );
} finally {
  await pool.end();
}
