import { z } from "zod";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { AppError, ensure } from "./errors.ts";
import {
  answersFor,
  applyAnswers,
  audit,
  authorized,
  definitions,
  uploadPiece,
  writable,
} from "./m1.ts";
import { validatedAnswers } from "./validation.ts";
import {
  asksQuestion,
  assistantProvider,
  hasStatement,
  modelAnswer,
  modelCv,
  modelExtract,
  modelIsLocal,
  ModelUnavailable,
  preloadModel,
  questionLanguage,
  relevantPassages,
  type Passage,
} from "./assistant-model.ts";
import { cvAnswers, minimizeCv, ruleCv, type CvProfile } from "../lib/cv.ts";
import { isEmptyAnswer } from "../lib/dossier.ts";
import { cvText } from "./pdf-text.ts";
import {
  answerHint,
  directAnswer,
  naturalQuestion,
} from "../lib/conversation.ts";
import type { Question } from "../lib/m1-types.ts";

/** Relance quand rien n’a été compris : la question reformulée et son aide. */
function reask(q: Question | null | undefined, intro: string) {
  if (!q) return intro;
  const hint = answerHint(q);
  return intro + " " + naturalQuestion(q) + (hint ? "\n\n" + hint : "");
}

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
const NOT_FOUND = {
  fr: "Je ne trouve pas cette information dans les documents officiels publiés pour cette campagne. Contactez la coordination Executive MBA : elle pourra vous répondre.",
  en: "I can’t find this information in the official documents published for this campaign. Please contact the Executive MBA coordination team, who will be able to help you.",
};
export async function questionAnswer(
  campaignId: string,
  message: string,
  demo = false,
) {
  const sources = (await query(
    "SELECT titre,reference,version,contenu FROM source_assistant WHERE campagne_id=$1 AND approuve AND publie_le<=now() ORDER BY reference",
    [campaignId],
  )) as Passage[];
  if (assistantProvider(demo) === "ollama") {
    try {
      // Seuls les extraits utiles des sources approuvées et publiées sont transmis.
      const r = await modelAnswer(message, relevantPassages(sources, message));
      return {
        simulation: false,
        answer: r.found ? r.answer : NOT_FOUND[questionLanguage(message)],
        sources: r.found
          ? r.references.map((ref) => {
              const s = sources.find((x) => x.reference === ref)!;
              return {
                title: s.titre,
                reference: s.reference,
                version: s.version,
              };
            })
          : [],
      };
    } catch (e) {
      // Modèle indisponible : on revient aux réponses du référentiel sans modèle.
      if (!(e instanceof ModelUnavailable)) throw e;
    }
  }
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
export async function resumeAssistant(actor: Actor, id: string, demo = false) {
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
      DO UPDATE SET question_courante=EXCLUDED.question_courante,modifie_le=now(),expire_le=now()+interval '24 hours' RETURNING id,consentement_le`,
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
    preloadModel(demo);
    return {
      id: session.id,
      revision: row.revision,
      question: next?.libelle || null,
      proposals,
      enabled: assistantEnabled(),
      provider: assistantProvider(demo),
      consent: !!session.consentement_le,
      local: modelIsLocal(),
    };
  });
}
/** Session du candidat propriétaire, après lecture de l’information sur ses données. */
async function consentedSession(actor: Actor, sessionId: string) {
  return transaction(async (client) => {
    const session = (
      await client.query(
        "SELECT candidature_id,consentement_le FROM session_assistee WHERE id=$1",
        [sessionId],
      )
    ).rows[0];
    ensure(session, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    const row = await authorized(client, actor, session.candidature_id);
    ensure(
      actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
      404,
      "SESSION_INTROUVABLE",
      "Session introuvable.",
    );
    ensure(
      session.consentement_le,
      409,
      "INFORMATION_A_ACCEPTER",
      "Lisez d’abord l’information sur la protection de vos données, puis acceptez-la pour utiliser l’assistant. Le formulaire reste disponible.",
    );
    return row;
  });
}
/**
 * Le candidat accepte (ou retire) l’information sur le traitement de ses données
 * par l’assistant. Seule la date est conservée, avec une trace d’audit.
 */
export async function assistantConsent(
  actor: Actor,
  sessionId: string,
  accept: boolean,
) {
  return transaction(async (client) => {
    const session = (
      await client.query(
        "SELECT candidature_id FROM session_assistee WHERE id=$1 FOR UPDATE",
        [sessionId],
      )
    ).rows[0];
    ensure(session, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    const row = await authorized(client, actor, session.candidature_id);
    ensure(
      actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
      404,
      "SESSION_INTROUVABLE",
      "Session introuvable.",
    );
    await client.query(
      "UPDATE session_assistee SET consentement_le=CASE WHEN $2 THEN COALESCE(consentement_le,now()) END WHERE id=$1",
      [sessionId, accept],
    );
    if (!accept)
      await client.query(
        "UPDATE proposition_assistee SET etat='rejetee' WHERE session_id=$1 AND etat='a_confirmer'",
        [sessionId],
      );
    await audit(
      client,
      actor,
      accept ? "assistant_information_acceptee" : "assistant_information_retiree",
      row.id,
    );
    return { consent: accept };
  });
}

/**
 * « Commencer par mon CV » : le fichier est joint au dossier par le service M1
 * (mêmes contrôles que le formulaire), puis son texte est lu pour proposer des
 * réponses. Rien n’est écrit dans les réponses sans la confirmation du candidat.
 * Le texte du CV n’est transmis qu’à un modèle installé sur le serveur, sans
 * e-mail ni lien, et n’est ni conservé ni journalisé.
 */
export async function analyseCv(
  actor: Actor,
  sessionId: string,
  revision: number,
  file: File | null,
  demo = false,
) {
  ensure(
    assistantEnabled(),
    503,
    "ASSISTANT_DESACTIVE",
    "Assistant désactivé. Le formulaire reste disponible.",
  );
  await rateLimit("assistant-cv:" + actor.id, 6);
  const owned = await consentedSession(actor, sessionId);
  let current = revision;
  if (file) {
    const [category] = await query<{ id: string }>(
      "SELECT id FROM categorie_piece_version WHERE formulaire_version_id=$1 AND code='cv'",
      [owned.formulaire_version_id],
    );
    ensure(
      category,
      422,
      "CATEGORIE_INTERDITE",
      "Ce dossier n’a pas de rubrique « CV ».",
    );
    current = (await uploadPiece(actor, owned.id, revision, category.id, file))
      .revision;
  }
  const ctx = await transaction(async (client) => {
    const row = await authorized(client, actor, owned.id);
    await writable(client, actor, row, current);
    const piece = (
      await client.query(
        `SELECT p.mime,p.contenu,p.nom_original FROM piece p JOIN categorie_piece_version c ON c.id=p.categorie_version_id
        WHERE p.candidature_id=$1 AND c.code='cv' AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id)`,
        [row.id],
      )
    ).rows[0];
    ensure(piece, 422, "CV_MANQUANT", "Joignez d’abord votre CV (PDF).");
    return {
      row,
      piece,
      questions: await definitions(client, row.formulaire_version_id),
      answers: await answersFor(client, row.id),
    };
  });
  const text = await cvText(ctx.piece.contenu, ctx.piece.mime);
  const base = { revision: current, file: ctx.piece.nom_original as string };
  if (text.replace(/\s+/g, "").length < 40)
    return {
      ...base,
      count: 0,
      answer:
        "Votre CV est bien joint au dossier, mais je n’arrive pas à lire son texte (image ou document scanné). Pas de souci : continuons avec quelques questions.",
    };
  let profile: CvProfile | null = null;
  // Le texte n’est confié qu’à un modèle installé sur le serveur.
  if (assistantProvider(demo) === "ollama" && modelIsLocal())
    try {
      profile = await modelCv(minimizeCv(text));
    } catch (e) {
      if (!(e instanceof ModelUnavailable)) throw e;
    }
  profile ??= ruleCv(text);
  // Chaque valeur passe les contrôles M1 ; une valeur invalide est simplement écartée.
  const values: Record<string, unknown> = {};
  const fromCv = cvAnswers(profile, ctx.questions);
  for (const [code, value] of Object.entries(fromCv))
    try {
      Object.assign(
        values,
        validatedAnswers(ctx.questions, { [code]: value }, false, {
          ...ctx.answers,
          ...fromCv,
        }),
      );
    } catch {
      // Hors format ou hors bornes : non proposée.
    }
  const count = Object.keys(values).length;
  if (count)
    await transaction(async (client) => {
      const row = await authorized(client, actor, owned.id, true);
      await writable(client, actor, row, current);
      await storeProposals(
        client,
        sessionId,
        row.formulaire_version_id,
        ctx.questions,
        current,
        values,
      );
    });
  return {
    ...base,
    count,
    answer: count
      ? `J’ai lu votre CV et préparé **${count} réponse${count > 1 ? "s" : ""}**. Vérifiez-les ci-dessous, corrigez si besoin, puis enregistrez : rien n’est écrit dans votre dossier sans votre accord.`
      : "Votre CV est bien joint au dossier, mais je n’y ai pas trouvé d’information assez sûre pour préremplir vos réponses. Continuons avec quelques questions.",
  };
}
export async function assistantMessage(
  actor: Actor,
  sessionId: string,
  revision: number,
  message: string,
  demo = false,
  asked?: string,
) {
  ensure(
    assistantEnabled(),
    503,
    "ASSISTANT_DESACTIVE",
    "Assistant désactivé. Le formulaire reste disponible.",
  );
  await rateLimit("assistant:" + actor.id, 30);
  await consentedSession(actor, sessionId);
  const simulation = assistantProvider(demo) !== "ollama";
  if (asked) {
    const direct = await directMessage(
      actor,
      sessionId,
      revision,
      message,
      asked,
      simulation,
    );
    if (direct) return direct;
  }
  return simulation
    ? simulatedMessage(actor, sessionId, revision, message, asked)
    : modelMessage(actor, sessionId, revision, message, asked);
}
type Questions = Awaited<ReturnType<typeof definitions>>;
/** La question affichée par la page doit appartenir à la version du formulaire du dossier. */
function askedQuestion(questions: Questions, code?: string) {
  if (!code) return undefined;
  const q = questions.find((q) => q.code === code);
  ensure(
    q,
    422,
    "QUESTION_INTERDITE",
    "Ce champ n’appartient pas au formulaire.",
  );
  return q;
}
/**
 * Réponse courte à la question posée (« oui », « 8 ans », « 14/03/1988 », « Alaoui ») :
 * lue sans modèle, validée par les règles M1, puis proposée au candidat comme les
 * autres valeurs. Renvoie null si le message doit être analysé autrement.
 */
async function directMessage(
  actor: Actor,
  sessionId: string,
  revision: number,
  message: string,
  code: string,
  simulation: boolean,
) {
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
    const questions = await definitions(client, row.formulaire_version_id);
    const q = askedQuestion(questions, code)!;
    if (q.type === "groupe" || asksQuestion(message)) return null;
    const direct = directAnswer(q, message);
    if (!direct) return null;
    if (q.type === "booleen" && direct.value === false && q.obligatoire)
      return {
        answer:
          "Pas de problème. Sachez seulement que cette déclaration est obligatoire pour déposer votre dossier : vous pourrez la confirmer plus tard, ici ou dans la rubrique « " +
          q.rubrique +
          " » du formulaire.",
        sources: [],
        simulation,
        declined: true,
        question: q.libelle,
      };
    let values: Record<string, unknown>;
    try {
      values = validatedAnswers(
        questions,
        { [q.code]: direct.value },
        false,
        await answersFor(client, row.id),
      );
    } catch (e) {
      // Le message de la règle M1 explique quoi corriger (« la date doit être… »).
      const rule =
        e instanceof AppError && e.code.startsWith("REPONSE_") ? e.message : "";
      const bounds =
        q.type === "nombre" &&
        q.options.min !== undefined &&
        q.options.max !== undefined
          ? " (entre " + q.options.min + " et " + q.options.max + ")"
          : "";
      return {
        answer: reask(
          q,
          rule
            ? "Cette valeur ne convient pas. " + rule
            : "Cette valeur ne convient pas pour « " + q.libelle + " »" + bounds + ".",
        ),
        sources: [],
        simulation,
        question: q.libelle,
      };
    }
    await storeProposals(
      client,
      sessionId,
      row.formulaire_version_id,
      questions,
      revision,
      values,
    );
    await client.query(
      "UPDATE session_assistee SET question_courante=$1,modifie_le=now() WHERE id=$2",
      [q.id, sessionId],
    );
    return {
      answer:
        "C’est bien ça ? Vérifiez ci-dessous, puis enregistrez — ou répondez simplement « oui ».",
      sources: [],
      simulation,
      question: q.libelle,
    };
  });
}
/** Insère les propositions à confirmer, fusionnées avec celles de la même révision. */
async function storeProposals(
  client: import("pg").PoolClient,
  sessionId: string,
  versionId: string,
  questions: Questions,
  revision: number,
  values: Record<string, unknown>,
) {
  const previous = (
    await client.query(
      `SELECT q.code,p.valeur FROM proposition_assistee p JOIN question_version q ON q.id=p.question_id
      WHERE p.session_id=$1 AND p.etat='a_confirmer' AND p.revision_base=$2 AND p.expire_le>now() AND q.formulaire_version_id=$3`,
      [sessionId, revision, versionId],
    )
  ).rows;
  const merged = validatedAnswers(questions, {
    ...Object.fromEntries(previous.map((p) => [p.code, p.valeur])),
    ...values,
  });
  await client.query(
    "UPDATE proposition_assistee SET etat='rejetee' WHERE session_id=$1 AND etat='a_confirmer'",
    [sessionId],
  );
  for (const [code, value] of Object.entries(merged))
    await client.query(
      "INSERT INTO proposition_assistee(session_id,question_id,valeur,revision_base) VALUES($1,$2,$3::jsonb,$4)",
      [
        sessionId,
        questions.find((q) => q.code === code)!.id,
        JSON.stringify(value),
        revision,
      ],
    );
}
/**
 * Chemin « modèle local » : contrôles d’accès, appel au modèle sans verrou sur le
 * dossier (il peut répondre en plusieurs secondes), puis enregistrement des
 * propositions après une nouvelle vérification de la révision.
 */
async function modelMessage(
  actor: Actor,
  sessionId: string,
  revision: number,
  message: string,
  asked?: string,
) {
  const ctx = await transaction(async (client) => {
    const session = (
      await client.query(
        "SELECT candidature_id FROM session_assistee WHERE id=$1",
        [sessionId],
      )
    ).rows[0];
    ensure(session, 404, "SESSION_INTROUVABLE", "Session introuvable.");
    const row = await authorized(client, actor, session.candidature_id);
    await writable(client, actor, row, revision);
    const questions = await definitions(client, row.formulaire_version_id);
    // La question affichée par la page, sinon la première rubrique obligatoire vide.
    const pending =
      askedQuestion(questions, asked) ??
      (await updatePending(client, row.id, row.formulaire_version_id));
    return { row, questions, pending, answers: await answersFor(client, row.id) };
  });
  // La syntaxe exacte « code: valeur » reste traitée sans modèle.
  const explicit = message.split(/\n|;/).some((part) => {
    const pair = part.match(/^\s*([a-z_]+)\s*:/i);
    return !!pair && ctx.questions.some((q) => q.code === pair[1]);
  });
  if (explicit)
    return simulatedMessage(actor, sessionId, revision, message, asked);
  const pendingLabel = ctx.pending?.libelle || null;
  const asks = asksQuestion(message);
  let info: Awaited<ReturnType<typeof questionAnswer>> | null = null;
  let extraction = {
    values: {} as Record<string, unknown>,
    ambiguous: [] as string[],
  };
  try {
    if (asks) info = await questionAnswer(ctx.row.campagne_id, message);
    if (!asks || hasStatement(message))
      extraction = await modelExtract(
        message,
        ctx.questions,
        ctx.pending ?? null,
      );
  } catch (e) {
    if (!(e instanceof ModelUnavailable)) throw e;
    return {
      answer:
        "L’assistant ne répond pas pour le moment. Vos réponses déjà enregistrées sont conservées : continuez avec le formulaire ou réessayez dans un instant.",
      sources: [],
      simulation: false,
      unavailable: true,
      question: pendingLabel,
    };
  }
  // Dernier contrôle M1 champ par champ : une valeur invalide est simplement écartée.
  const values: Record<string, unknown> = {};
  for (const [code, value] of Object.entries(extraction.values))
    try {
      Object.assign(
        values,
        validatedAnswers(ctx.questions, { [code]: value }, false, {
          ...ctx.answers,
          ...extraction.values,
        }),
      );
    } catch {
      // Valeur hors format ou hors bornes : non proposée.
    }
  if (Object.keys(values).length)
    await transaction(async (client) => {
      const row = await authorized(client, actor, ctx.row.id, true);
      await writable(client, actor, row, revision);
      await storeProposals(
        client,
        sessionId,
        row.formulaire_version_id,
        ctx.questions,
        revision,
        values,
      );
    });
  const parts: string[] = [];
  if (info) parts.push(info.answer);
  if (Object.keys(values).length)
    parts.push(
      "Voici ce que j’ai compris. C’est bien ça ? Corrigez si besoin, puis enregistrez — ou répondez simplement « oui ».",
    );
  if (extraction.ambiguous.length)
    parts.push(
      "Plusieurs valeurs sont possibles pour : " +
        extraction.ambiguous.join(", ") +
        ". Pouvez-vous préciser laquelle est la bonne ?",
    );
  if (!parts.length)
    parts.push(
      asked
        ? reask(ctx.pending, "Je n’ai pas bien saisi votre réponse.")
        : "Je n’ai trouvé aucune information à enregistrer dans votre message." +
            (pendingLabel
              ? " Pour avancer, répondez à : « " + pendingLabel + " »."
              : ""),
    );
  return {
    answer: parts.join("\n\n"),
    sources: info?.sources ?? [],
    simulation: false,
    question: pendingLabel,
  };
}
/** Chemin simulé, déterministe : utilisé par défaut et par les recettes automatiques. */
async function simulatedMessage(
  actor: Actor,
  sessionId: string,
  revision: number,
  message: string,
  asked?: string,
) {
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
        ...(await questionAnswer(row.campagne_id, message, true)),
        question:
          (await updatePending(client, row.id, row.formulaire_version_id))
            ?.libelle || null,
      };
    const questions = await definitions(client, row.formulaire_version_id);
    const askedQ = askedQuestion(questions, asked);
    const proposed: Record<string, unknown> = {};
    // « Je m’appelle Salma Alaoui » : prénom puis nom.
    const named = message.match(
      /je m['’]appelle\s+([\p{L}'’-]+)\s+([\p{L}'’ -]+?)\s*(?:[.,!]|$)/iu,
    );
    if (named) {
      if (questions.some((q) => q.code === "prenom")) proposed.prenom = named[1];
      if (questions.some((q) => q.code === "nom")) proposed.nom = named[2].trim();
    }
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
        answer: askedQ
          ? reask(askedQ, "Je n’ai pas bien saisi votre réponse.")
          : "Je n’ai pas pu extraire de valeur. Exemple : « Un master en finance à l’Université Atlas en 2024. » Vous pouvez aussi écrire « degree: Master en finance ». Utilisez le formulaire pour les autres rubriques.",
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
          : "Voici ce que j’ai compris. C’est bien ça ? Corrigez si besoin, puis enregistrez — ou répondez simplement « oui ».",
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
        isEmptyAnswer(existing[p.code]) ||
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
