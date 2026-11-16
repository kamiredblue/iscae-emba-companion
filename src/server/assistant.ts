import { z } from "zod";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import {
  answersFor,
  applyAnswers,
  audit,
  authorized,
  definitions,
  writable,
} from "./m1.ts";
import { validatedAnswers } from "./validation.ts";

export const assistantEnabled = () => process.env.ASSISTANT_ENABLED !== "false";
export async function rateLimit(key: string, max = 30) {
  const minute = Math.floor(Date.now() / 60000);
  await query('DELETE FROM "rateLimit" WHERE "lastRequest"<$1', [
    Date.now() - 86400000,
  ]);
  const [row] = await query(
    `INSERT INTO "rateLimit"(key,count,"lastRequest") VALUES($1,1,$2)
    ON CONFLICT(key) DO UPDATE SET count="rateLimit".count+1 RETURNING count`,
    [key + ":" + minute, Date.now()],
  );
  ensure(
    row.count <= max,
    429,
    "TROP_DE_REQUETES",
    "Trop de demandes. Réessayez dans une minute.",
  );
}
export async function questionAnswer(campaignId: string, message: string) {
  const sources = await query(
    "SELECT titre,reference,version,contenu FROM source_assistant WHERE campagne_id=$1 AND approuve AND publie_le<=now() ORDER BY reference",
    [campaignId],
  );
  const text = message
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const source = /piece|document|joindre/.test(text)
    ? sources.find((s) => s.reference === "demo:pieces")
    : /depot|etape|candidater|formulaire/.test(text)
      ? sources.find((s) => s.reference === "demo:parcours")
      : undefined;
  return {
    simulation: true,
    answer:
      source?.contenu ||
      "Cette information n’est pas disponible dans le référentiel publié. Contactez la coordination EMBA. Aucune condition d’admission n’est déduite par cet assistant simulé.",
    sources: source
      ? [
          {
            title: source.titre,
            reference: source.reference,
            version: source.version,
          },
        ]
      : [],
  };
}
async function updatePending(
  client: import("pg").PoolClient,
  id: string,
  version: string,
) {
  const questions = await definitions(client, version);
  const answers = await answersFor(client, id);
  const next = questions.find(
    (q) =>
      q.obligatoire &&
      (answers[q.code] === undefined ||
        answers[q.code] === null ||
        answers[q.code] === "" ||
        (q.type === "booleen" && answers[q.code] !== true)),
  );
  return next;
}
export async function resumeAssistant(actor: Actor, id: string) {
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    ensure(
      actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
      404,
      "SESSION_INTROUVABLE",
      "Session introuvable.",
    );
    await client.query(
      "DELETE FROM proposition_assistee WHERE expire_le<=now()",
      [],
    );
    const next = await updatePending(client, id, row.formulaire_version_id);
    const session = (
      await client.query(
        `INSERT INTO session_assistee(candidature_id,question_courante) VALUES($1,$2) ON CONFLICT(candidature_id)
      DO UPDATE SET question_courante=EXCLUDED.question_courante,modifie_le=now(),expire_le=now()+interval '24 hours' RETURNING id`,
        [id, next?.id || null],
      )
    ).rows[0];
    const proposals = (
      await client.query(
        `SELECT p.id,q.code,q.libelle,p.valeur,p.revision_base,p.etat,r.valeur AS existing FROM proposition_assistee p
      JOIN question_version q ON q.id=p.question_id LEFT JOIN reponse r ON r.question_version_id=q.id AND r.candidature_id=$2
      WHERE p.session_id=$1 AND p.etat='a_confirmer' AND p.expire_le>now() ORDER BY p.cree_le,p.id`,
        [session.id, id],
      )
    ).rows;
    return {
      id: session.id,
      revision: row.revision,
      question: next?.libelle || null,
      proposals,
      enabled: assistantEnabled(),
    };
  });
}
export async function assistantMessage(
  actor: Actor,
  sessionId: string,
  revision: number,
  message: string,
) {
  ensure(
    assistantEnabled(),
    503,
    "ASSISTANT_DESACTIVE",
    "Assistant désactivé. Le formulaire reste disponible.",
  );
  await rateLimit("assistant:" + actor.id, 30);
  return transaction(async (client) => {
    const session = (
      await client.query(
        "SELECT candidature_id FROM session_assistee WHERE id=$1",
        [sessionId],
      )
    ).rows[0];
    ensure(session, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    const row = await authorized(client, actor, session.candidature_id, true);
    await writable(client, actor, row, revision);
    const text = message
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    if (/\?|quelles pieces|quel tarif|quels documents/.test(text))
      return {
        ...(await questionAnswer(row.campagne_id, message)),
        question:
          (await updatePending(client, row.id, row.formulaire_version_id))
            ?.libelle || null,
      };
    const questions = await definitions(client, row.formulaire_version_id);
    const proposed: Record<string, unknown> = {};
    const years = [...message.matchAll(/\b(?:19|20)\d{2}\b/g)].map(
      (match) => match[0],
    );
    const ambiguousYear = new Set(years).size > 1;
    const year = ambiguousYear ? undefined : years[0];
    const degree = message.match(
      /\b(master|licence|mba|doctorat|diplôme)\s*([^.,à]*?)(?=\s+à\s+|\s+en\s+(?:19|20)\d{2}|[.!?,]|$)/i,
    );
    const school = message.match(
      /universit[ée]\s+(.+?)(?=\s+en\s+(?:19|20)\d{2}|[.!?,]|$)/i,
    );
    const job = message.match(
      /(?:je suis\s+)?(.+?)\s+chez\s+(.+?)\s+et\s+.*?(\d+)\s+ans/i,
    );
    if (degree) proposed.degree = (degree[1] + " " + degree[2]).trim();
    if (school) proposed.school = "Université " + school[1].trim();
    if (year) proposed.year = Number(year);
    if (job) {
      proposed.position = job[1].trim();
      proposed.company = job[2].trim();
      proposed.experience = Number(job[3]);
    }
    // Explicitly named fields are useful for deterministic, testable corrections.
    for (const part of message.split(/\n|;/)) {
      const pair = part.match(/^\s*([a-z_]+)\s*:\s*(.+)\s*$/i);
      if (!pair) continue;
      const q = questions.find((q) => q.code === pair[1]);
      ensure(
        q,
        422,
        "QUESTION_INTERDITE",
        "Ce champ n’appartient pas au formulaire.",
      );
      proposed[q.code] =
        q.type === "nombre"
          ? Number(pair[2])
          : q.type === "booleen"
            ? pair[2].trim() === "true"
            : pair[2].trim();
    }
    const previous = (
      await client.query(
        `SELECT q.code,p.valeur FROM proposition_assistee p JOIN question_version q ON q.id=p.question_id
      WHERE p.session_id=$1 AND p.etat='a_confirmer' AND p.revision_base=$2 AND p.expire_le>now() AND q.formulaire_version_id=$3`,
        [sessionId, revision, row.formulaire_version_id],
      )
    ).rows;
    const merged = {
      ...Object.fromEntries(previous.map((p) => [p.code, p.valeur])),
      ...proposed,
    };
    if (ambiguousYear) delete merged.year;
    const values = validatedAnswers(questions, merged);
    if (!Object.keys(values).length)
      return {
        answer:
          "Je n’ai pas pu extraire de valeur. Exemple : « Un master en finance à l’Université Atlas en 2024. » Vous pouvez aussi écrire « degree: Master en finance ». Utilisez le formulaire pour les autres rubriques.",
        sources: [],
        simulation: true,
      };
    await client.query(
      "UPDATE proposition_assistee SET etat='rejetee' WHERE session_id=$1 AND etat='a_confirmer'",
      [sessionId],
    );
    for (const [code, value] of Object.entries(values))
      await client.query(
        "INSERT INTO proposition_assistee(session_id,question_id,valeur,revision_base) VALUES($1,$2,$3::jsonb,$4)",
        [
          sessionId,
          questions.find((q) => q.code === code)!.id,
          JSON.stringify(value),
          revision,
        ],
      );
    const missing = ["degree", "school", "year"].filter(
      (code) => questions.some((q) => q.code === code) && !(code in values),
    );
    return {
      answer: ambiguousYear
        ? "Plusieurs années sont mentionnées. Quelle est l’année d’obtention ? Confirmez uniquement les valeurs certaines ci-dessous et précisez l’année avec « year: 2024 » ou dans le formulaire."
        : degree && missing.length
          ? "Proposition partielle : vous pouvez corriger les valeurs ci-dessous, puis compléter l’établissement et l’année dans le formulaire ou au prochain message. Rien n’est encore enregistré dans les réponses."
          : "Voici les valeurs proposées. Corrigez-les si nécessaire, puis confirmez leur enregistrement. Rien n’est modifié avant confirmation.",
      sources: [],
      simulation: true,
    };
  });
}
export const confirmationSchema = z
  .object({
    revision: z.number().int().min(0),
    confirmations: z
      .array(
        z
          .object({ id: z.uuid(), value: z.unknown(), replace: z.boolean() })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict();
export async function confirmAssistant(
  actor: Actor,
  sessionId: string,
  revision: number,
  confirmations: { id: string; value: unknown; replace: boolean }[],
) {
  ensure(
    assistantEnabled(),
    503,
    "ASSISTANT_DESACTIVE",
    "Assistant désactivé. Le formulaire reste disponible.",
  );
  return transaction(async (client) => {
    const session = (
      await client.query(
        "SELECT candidature_id FROM session_assistee WHERE id=$1",
        [sessionId],
      )
    ).rows[0];
    ensure(session, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    const row = await authorized(client, actor, session.candidature_id, true);
    ensure(
      actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
      404,
      "SESSION_INTROUVABLE",
      "Session introuvable.",
    );
    const ids = confirmations.map((c) => c.id);
    ensure(
      new Set(ids).size === ids.length,
      422,
      "DOUBLON",
      "Proposition en double.",
    );
    const proposals = (
      await client.query(
        `SELECT p.*,q.code FROM proposition_assistee p JOIN question_version q ON q.id=p.question_id
      WHERE p.session_id=$1 AND p.id=ANY($2::uuid[]) AND q.formulaire_version_id=$3 AND p.expire_le>now() FOR UPDATE OF p`,
        [sessionId, ids, row.formulaire_version_id],
      )
    ).rows;
    ensure(
      proposals.length === confirmations.length,
      422,
      "PROPOSITION_INVALIDE",
      "Proposition expirée, inconnue ou hors formulaire.",
    );
    if (proposals.every((p) => p.etat === "appliquee")) {
      ensure(
        proposals.every(
          (p) =>
            JSON.stringify(p.valeur) ===
            JSON.stringify(confirmations.find((c) => c.id === p.id)!.value),
        ),
        409,
        "CONFIRMATION_DIFFERENTE",
        "Une proposition déjà appliquée ne peut pas être rejouée avec une autre valeur.",
      );
      return { id: row.id, revision: row.revision, replayed: true };
    }
    await writable(client, actor, row, revision);
    ensure(
      proposals.every(
        (p) => p.etat === "a_confirmer" && p.revision_base === revision,
      ),
      409,
      "REVISION_INVALIDE",
      "Ces propositions sont périmées. Relisez le dossier et proposez à nouveau les valeurs.",
    );
    const existing = await answersFor(client, row.id);
    const values: Record<string, unknown> = {};
    for (const p of proposals) {
      const confirmation = confirmations.find((c) => c.id === p.id)!;
      ensure(
        existing[p.code] === undefined ||
          existing[p.code] === null ||
          existing[p.code] === "" ||
          JSON.stringify(existing[p.code]) ===
            JSON.stringify(confirmation.value) ||
          confirmation.replace,
        422,
        "REMPLACEMENT_A_CONFIRMER",
        "Confirmez explicitement le remplacement de la valeur existante : " +
          p.code,
      );
      values[p.code] = confirmation.value;
    }
    const next = await applyAnswers(
      client,
      row,
      await definitions(client, row.formulaire_version_id),
      values,
    );
    for (const p of proposals)
      await client.query(
        "UPDATE proposition_assistee SET etat='appliquee',valeur=$1::jsonb WHERE id=$2",
        [JSON.stringify(values[p.code]), p.id],
      );
    const pending = await updatePending(
      client,
      row.id,
      row.formulaire_version_id,
    );
    await client.query(
      "UPDATE session_assistee SET question_courante=$1,modifie_le=now() WHERE id=$2",
      [pending?.id || null, sessionId],
    );
    await audit(client, actor, "assistant_confirmation", row.id);
    return { id: row.id, revision: next };
  });
}
