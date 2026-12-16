"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type {
  Application,
  AssistantState,
  Category,
  Question,
} from "@/lib/m1-types";
import {
  ChatWindow,
  chatId,
  type ChatItem,
  type Suggestion,
} from "@/components/chat/chat";
import {
  acknowledge,
  askable,
  AUTOMATIQUES,
  composeTurn,
  isAnswered,
  isRequired,
  isSkip,
  looksLikeQuestion,
  naturalQuestion,
  nextQuestion,
  noneLabel,
  progressOf,
  yesLabel,
} from "@/lib/conversation";
import { itemSummary } from "@/lib/groupes";
import { alertFor, guessCategory, isEmptyAnswer, labelFor } from "@/lib/dossier";
import { api, RequestError } from "./api";
import { displayValue } from "./questions";
import { fileProblem, fileSize, formatName } from "./piece-upload";

type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
  question?: string | null;
  unavailable?: boolean;
  /** Déclaration obligatoire refusée : la conversation passe à la suite. */
  declined?: boolean;
};
type CvReply = { revision: number; count: number; answer: string; file: string };
/** Réponse enregistrée, telle qu’affichée dans le reçu. */
type Saved = { code: string; label: string; value: unknown; text: string };

const SKIP = "Passer cette question";
const LATER = "Passer pour l’instant";
const BACK = "Reprendre les questions passées";
const PIECES = "Quelles pièces dois-je fournir ?";
const RECAP = "Aller vers le récapitulatif →";
const NO_CV = "Continuer sans CV";
const WITH_CV = "Préremplir avec mon CV";
const LETTER = "Je joins plutôt ma lettre";
const ACCEPTED = "application/pdf,image/png,image/jpeg";

const short = (s: string, max = 60) =>
  s.length > max ? s.slice(0, max - 3) + "…" : s;
/** Valeur lisible pour le reçu : une liste est résumée élément par élément. */
function shown(q: Question | undefined, value: unknown) {
  if (q?.type === "groupe" && Array.isArray(value))
    return value.length
      ? short(
          value
            .map((item) => itemSummary(q.options.champs ?? [], item as Record<string, unknown>))
            .join(" ; "),
          160,
        )
      : "Aucune";
  return short(displayValue(value));
}
function Receipt({ entries }: { entries: Saved[] }) {
  if (!entries.length) return null;
  return (
    <div className="cw-saved" aria-label="Enregistré dans votre dossier">
      {entries.map((e) => (
        <span key={e.code}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <b>
            {e.label}
            {AUTOMATIQUES.includes(e.code) ? " (déduit)" : ""}
          </b>
          <em>{e.text}</em>
        </span>
      ))}
    </div>
  );
}

/** Information sur la protection des données, à accepter avant la première utilisation. */
function ConsentCard({
  provider,
  local,
  formHref,
  onAccept,
}: {
  provider?: "simule" | "ollama";
  local?: boolean;
  formHref: string;
  onAccept: () => Promise<void>;
}) {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const ai =
    provider !== "ollama"
      ? [
          "Réponses programmées.",
          "Dans ce mode, aucune intelligence artificielle ne lit vos messages.",
        ]
      : local
        ? [
            "Une IA installée chez l’ISCAE.",
            "Vos messages et votre CV sont traités sur les serveurs de l’application : rien n’est envoyé à un service extérieur.",
          ]
        : [
            "Un service d’IA choisi par l’ISCAE.",
            "Seuls vos messages lui sont transmis, uniquement pour vous répondre. Votre CV n’est lu que sur nos serveurs.",
          ];
  return (
    <div className="cw-card consent-card">
      <h3>Avant de commencer : vos données sont protégées</h3>
      <ul className="consent-list">
        <li>
          <b>Vous gardez la main.</b> J’enregistre les réponses que je comprends
          et je vous montre chaque enregistrement. Tout reste modifiable dans le
          récapitulatif, avant le dépôt.
        </li>
        <li>
          <b>{ai[0]}</b> {ai[1]}
        </li>
        <li>
          <b>Aucun historique de conversation.</b> Le fil n’est pas conservé :
          seules les réponses enregistrées dans votre dossier sont gardées, comme
          avec le formulaire.
        </li>
        <li>
          <b>Votre CV reste dans votre dossier.</b> Si vous l’importez, il est
          joint à votre candidature et seul son texte est lu pour préparer vos
          réponses.
        </li>
        <li>
          <b>Vos droits.</b> Vos données servent uniquement à l’examen de votre
          candidature, dans le respect de la loi n° 09-08 relative à la
          protection des données personnelles, sous le contrôle de la CNDP. Vous
          pouvez y accéder, les faire rectifier ou vous opposer à leur
          traitement en contactant la coordination.
        </li>
      </ul>
      {done ? (
        <p className="consent-done">Merci, c’est noté.</p>
      ) : (
        <div className="consent-actions">
          <button
            type="button"
            className="primary"
            disabled={sending}
            onClick={() => {
              setSending(true);
              onAccept()
                .then(() => setDone(true))
                .finally(() => setSending(false));
            }}
          >
            J’ai compris, je commence
          </button>
          <Link className="cw-ghost" href={formHref}>
            Je préfère le formulaire
          </Link>
        </div>
      )}
    </div>
  );
}

/** Première étape proposée : importer son CV pour préremplir le dossier. */
function CvCard({
  existing,
  onFile,
  onExisting,
}: {
  existing: string | null;
  onFile: (file: File) => void;
  onExisting: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="cw-card cv-card">
      <h3>Commencez par votre CV à jour</h3>
      <p>
        Je le lis et j’enregistre vos réponses : identité, diplômes, postes.
        Le CV est joint à votre dossier, et vous pourrez tout relire dans le
        récapitulatif.
      </p>
      <button
        type="button"
        className="cv-pick"
        onClick={() => input.current?.click()}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5" />
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <span>
          <strong>Importer mon CV</strong>
          <small>PDF de préférence · 5 Mo maximum · ou glissez-le ici</small>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />
      {existing && (
        <button type="button" className="cw-ghost" onClick={onExisting}>
          Lire le CV déjà joint ({short(existing)})
        </button>
      )}
    </div>
  );
}

/** Motivation : joindre sa lettre au lieu d’écrire le texte (l’un ou l’autre suffit). */
function LetterCard({
  category,
  onFile,
}: {
  category: Category;
  onFile: (file: File) => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const name = category.libelle.replace(/\s*\(.*\)\s*$/, "");
  return (
    <div className="cw-card cv-card">
      <h3>Joindre votre {name.toLowerCase()}</h3>
      <p>
        Elle remplace le texte de motivation : l’un ou l’autre suffit pour
        déposer le dossier.
      </p>
      <button
        type="button"
        className="cv-pick"
        disabled={state !== "idle"}
        onClick={() => input.current?.click()}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5" />
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <span>
          <strong>
            {state === "sending" ? "Envoi…" : state === "done" ? "Lettre jointe" : "Choisir ma lettre"}
          </strong>
          <small>PDF de préférence · {fileSize(category.max_octets)} maximum</small>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept={category.formats.join(",") || ACCEPTED}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const problem = fileProblem(category, file);
          if (problem) return setError(problem);
          setError("");
          setState("sending");
          onFile(file)
            .then(() => setState("done"))
            .catch((err: Error) => {
              setError(err.message);
              setState("idle");
            });
        }}
      />
      {error && (
        <p className="pu-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Un fichier joint dans la conversation : l’assistant propose où le ranger. */
function AttachCard({
  file,
  categories,
  initial,
  onAttach,
}: {
  file: File;
  categories: Category[];
  initial: string;
  onAttach: (file: File, category: Category) => Promise<void>;
}) {
  const [cat, setCat] = useState(initial);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const chosen = categories.find((c) => c.id === cat);
  const format = formatName(file.type || "");
  if (state === "done" && chosen)
    return (
      <p className="attach-done">
        <b>{short(file.name)}</b> est rangé dans « {chosen.libelle} ».
      </p>
    );
  return (
    <div className="cw-card attach-card">
      <div className="attach-file">
        <span className={"pu-icon " + (file.type === "application/pdf" ? "pdf" : "img")} aria-hidden="true">
          {format || "?"}
        </span>
        <span>
          <strong>{short(file.name)}</strong>
          <small>{fileSize(file.size)}</small>
        </span>
      </div>
      <label className="attach-label">
        Où dois-je ranger ce document ?
        <select
          value={cat}
          disabled={state === "sending"}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="">Choisir la pièce…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.libelle}
              {c.obligatoire ? " (obligatoire)" : ""}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="pu-error">{error}</p>}
      <button
        type="button"
        className="primary"
        disabled={!chosen || state === "sending"}
        onClick={() => {
          if (!chosen) return;
          if (!chosen.formats.includes(file.type))
            return setError(
              "Format non accepté pour cette pièce : choisissez un PDF, PNG ou JPEG.",
            );
          if (file.size > chosen.max_octets)
            return setError(
              `Fichier trop lourd : ${fileSize(chosen.max_octets)} maximum.`,
            );
          setError("");
          setState("sending");
          onAttach(file, chosen)
            .then(() => setState("done"))
            .catch((e: Error) => {
              setError(e.message);
              setState("idle");
            });
        }}
      >
        {state === "sending"
          ? "Envoi…"
          : chosen?.code === "cv"
            ? "Joindre et préremplir mon dossier"
            : "Joindre au dossier"}
      </button>
    </div>
  );
}

/**
 * Mode conversation du dossier M1 : même dossier et même version de formulaire
 * que le mode formulaire. Après l’information sur les données, l’assistant propose
 * de commencer par le CV, puis pose les questions restantes une par une, dont les
 * listes (autres formations, autres expériences). Chaque réponse comprise est
 * enregistrée aussitôt par la route de confirmation du serveur (révision,
 * transaction, rejeu) et affichée dans un reçu : pas d’étape « c’est bien ça ? »
 * (choix de l’ISCAE à valider). Sexe et secteur ne sont pas demandés : le serveur
 * les déduit. Les pièces glissées dans la conversation passent par le service M1.
 * Le fil n’est gardé qu’à l’écran (aucune transcription côté serveur).
 */
export function AssistantPanel({
  application: dossier,
  onSaved,
  onRecap,
}: {
  application: Application;
  onSaved: () => Promise<void>;
  onRecap: () => void;
}) {
  const router = useRouter();
  const [session, setSession] = useState<AssistantState | null>(null);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  /** Questions passées pendant cette visite (gardées à l’écran seulement). */
  const [skipped, setSkipped] = useState<string[]>([]);
  /** Code de la question que l’assistant vient de poser. */
  const [asked, setAsked] = useState<string | null>(null);
  /** Étape « CV » en cours : on attend un fichier ou « Continuer sans CV ». */
  const [cvStep, setCvStep] = useState(false);
  const turns = useRef(0);
  const greeted = useRef(false);
  /** Valeurs à jour pour les cartes déjà affichées dans le fil. */
  const latest = useRef({ dossier, session, cvStep, skipped, asked });
  latest.current = { dossier, session, cvStep, skipped, asked };
  /** Pièces jointes pendant cette visite (codes de catégorie), avant le rechargement du dossier. */
  const attached = useRef<string[]>([]);
  const revision = useRef(dossier.revision);
  useEffect(() => {
    revision.current = dossier.revision;
  }, [dossier.revision]);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const questions = dossier.questions;
  const current = questions.find((q) => q.code === asked) ?? null;
  const formHref = `/candidatures/${dossier.id}`;
  const cvCategory = dossier.categories.find((c) => c.code === "cv");
  const cvPiece = cvCategory
    ? dossier.pieces.find((p) => p.categorie_version_id === cvCategory.id)
    : undefined;
  const push = (item: Omit<ChatItem, "id">) =>
    setItems((list) => [...list, { id: chatId(), ...item }]);
  /** Questions « écrite ou jointe » couvertes par la pièce jointe (lettre de motivation). */
  function covered(d: Application = latest.current.dossier) {
    return questions
      .filter((q) => {
        const code = q.options?.ouPiece;
        if (!code) return false;
        if (attached.current.includes(code)) return true;
        const c = d.categories.find((c) => c.code === code);
        return !!c && d.pieces.some((p) => p.categorie_version_id === c.id);
      })
      .map((q) => q.code);
  }

  async function resume() {
    const s = await api<AssistantState>(
      `candidatures/${dossier.id}/assistant`,
      { method: "PUT", body: "{}" },
    );
    setSession(s);
    return s;
  }

  function finished(answers: Record<string, unknown>) {
    const { dossier } = latest.current;
    const done = covered(dossier);
    const missing = askable(questions).filter(
      (q) => isRequired(q) && !done.includes(q.code) && !isAnswered(q, answers[q.code]),
    );
    if (missing.length)
      return (
        (missing.length === 1
          ? "Il reste une question obligatoire : "
          : `Il reste ${missing.length} questions obligatoires : `) +
        missing.map((q) => "« " + labelFor(q, answers) + " »").join(", ") +
        (missing.some((q) => q.options?.ouPiece)
          ? ". Pour la motivation, écrivez-la ou joignez votre lettre."
          : "") +
        " On y revient quand vous voulez."
      );
    // Réponses déduites (sexe, secteur) restées vides : à compléter au récapitulatif.
    const undeduced = questions.filter(
      (q) =>
        AUTOMATIQUES.includes(q.code) &&
        q.obligatoire &&
        isEmptyAnswer(answers[q.code]),
    );
    const pieces = dossier.categories.filter(
      (c) =>
        c.obligatoire &&
        !dossier.pieces.some((p) => p.categorie_version_id === c.id),
    );
    return (
      "Nous avons fait le tour des questions, bravo !" +
      (undeduced.length
        ? " Il reste " +
          undeduced.map((q) => "« " + q.libelle + " »").join(" et ") +
          " : je n’ai pas pu le déduire de vos réponses, choisissez-le depuis le récapitulatif (bouton « Modifier »)."
        : "") +
      "\n\n" +
      (pieces.length
        ? `Il manque encore ${pieces.length === 1 ? "une pièce obligatoire" : pieces.length + " pièces obligatoires"} : **${pieces.map((c) => c.libelle).join(", ")}**. Glissez les fichiers ici ou cliquez sur le trombone : je les range au bon endroit.`
        : "Toutes les pièces obligatoires sont jointes.") +
      "\n\nCliquez sur **« Aller vers le récapitulatif »** pour relire tout votre dossier, corriger si besoin et le déposer."
    );
  }

  /** Enchaîne sur la question suivante, avec un mot d’accueil et un reçu éventuel. */
  function advance(
    answers: Record<string, unknown>,
    skippedList: string[],
    opening: string,
    previous: Question | null,
    before?: ReactNode,
  ) {
    const next = nextQuestion(questions, answers, [...skippedList, ...covered()]);
    turns.current += 1;
    setAsked(next?.code ?? null);
    push({
      role: "assistant",
      before,
      tone: next ? undefined : "success",
      text: next
        ? composeTurn({
            opening,
            previous,
            next,
            n: turns.current,
            answers,
            // La réponse portait sur d’autres rubriques : on revient à la question posée.
            ...(next.code === previous?.code
              ? { lead: "Revenons à ma question : " }
              : {}),
          })
        : [opening, finished(answers)].filter(Boolean).join(" "),
    });
  }

  function greet(s: AssistantState) {
    const { dossier } = latest.current;
    const { done, total } = progressOf(questions, dossier.answers, covered(dossier));
    // Nouveau dossier : on commence par le CV, pour tout préremplir d’un coup.
    if (done === 0 && cvCategory) {
      setAsked(null);
      setCvStep(true);
      setItems([
        {
          id: chatId(),
          role: "assistant",
          text:
            "Bonjour ! Je vais vous aider à remplir votre dossier. Le plus rapide : **importez votre CV à jour**, j’en tire vos réponses. Ensuite, je vous pose seulement les questions qui manquent." +
            "\n\nVous pouvez aussi me poser une question sur la candidature à tout moment.",
          content: (
            <CvCard
              existing={cvPiece?.nom_original ?? null}
              onFile={(file) => void analyse(file)}
              onExisting={() => void analyse(null)}
            />
          ),
        },
      ]);
      return;
    }
    setCvStep(false);
    const next = nextQuestion(questions, dossier.answers, covered(dossier));
    setAsked(next?.code ?? null);
    const intro =
      done === 0
        ? "Bonjour ! Je vais vous poser les questions de votre dossier une par une. Répondez simplement, comme à un conseiller : j’enregistre chaque réponse au fur et à mesure, et vous pourrez tout relire dans le récapitulatif.\n\nVous pouvez aussi me poser une question sur la candidature, ou glisser vos documents ici à tout moment."
        : `Bon retour ! Votre dossier est rempli à ${Math.round((100 * done) / Math.max(total, 1))} %. On reprend là où vous en étiez.`;
    setItems([
      {
        id: chatId(),
        role: "assistant",
        text:
          intro +
          "\n\n" +
          (next
            ? composeTurn({
                next,
                n: 0,
                lead: done === 0 ? "C’est parti : " : "",
                answers: dossier.answers,
              })
            : finished(dossier.answers)),
      },
    ]);
  }

  function showConsent(s: AssistantState) {
    setAsked(null);
    setCvStep(false);
    setItems([
      {
        id: chatId(),
        role: "assistant",
        text: "Bonjour ! Avant de remplir votre dossier avec moi, prenez une minute pour lire comment vos données sont traitées.",
        content: (
          <ConsentCard
            provider={s.provider}
            local={s.local}
            formHref={formHref}
            onAccept={async () => {
              const { session } = latest.current;
              if (!session) return;
              try {
                await api(`assistant/${session.id}/consentement`, {
                  method: "POST",
                  body: JSON.stringify({ accepte: true }),
                });
                const next = { ...session, consent: true };
                setSession(next);
                greet(next);
              } catch (e) {
                push({ role: "assistant", tone: "error", text: (e as Error).message });
                throw e;
              }
            }}
          />
        ),
      },
    ]);
  }

  useEffect(() => {
    let active = true;
    api<AssistantState>(`candidatures/${dossier.id}/assistant`, {
      method: "PUT",
      body: "{}",
    })
      .then((s) => {
        if (!active) return;
        setSession(s);
        latest.current.session = s;
        if (!greeted.current) {
          greeted.current = true;
          if (!s.enabled) {
            setItems([
              {
                id: chatId(),
                role: "assistant",
                tone: "error",
                text: "L’assistant est désactivé pour le moment : j’ouvre le formulaire, qui contient tout votre dossier.",
              },
            ]);
            // Le formulaire reste toujours accessible : on y emmène le candidat.
            router.replace(formHref);
          }
          else if (!s.consent) showConsent(s);
          else greet(s);
        }
      })
      .catch((e) => {
        if (active)
          setItems([
            { id: chatId(), role: "assistant", tone: "error", text: e.message },
          ]);
      });
    return () => {
      active = false;
    };
    // greet() lit le dossier courant : seul un changement de dossier ou de révision relance.
  }, [dossier.id, dossier.revision]);

  /** Erreur d’un appel : l’information sur les données doit être relue si l’accord a été retiré. */
  function failed(e: unknown) {
    if (e instanceof RequestError && e.code === "INFORMATION_A_ACCEPTER" && session) {
      const s = { ...session, consent: false };
      setSession(s);
      showConsent(s);
      return;
    }
    push({ role: "assistant", tone: "error", text: (e as Error).message });
  }

  /** Alerte après enregistrement (par exemple moins de 5 ans d’expérience). */
  function warnFor(saved: { code: string; value: unknown }[]) {
    for (const e of saved) {
      const q = questions.find((q) => q.code === e.code);
      const message = q && alertFor(q, e.value);
      if (message) push({ role: "assistant", tone: "warn", text: "**Attention.** " + message });
    }
  }

  /**
   * Enregistre aussitôt les réponses comprises, par la route de confirmation du
   * serveur (révision, transaction, rejeu sans doublon). Une réponse déjà présente
   * n’est remplacée que si le candidat vient de répondre à sa question ; sinon elle
   * est gardée telle quelle (un CV ne remplace pas une saisie du formulaire).
   */
  async function save(s: AssistantState, from: "message" | "cv", askedCode: string | null) {
    const { dossier } = latest.current;
    const kept: string[] = [];
    const confirmations = s.proposals.map((p) => {
      const differs =
        !isEmptyAnswer(p.existing) &&
        JSON.stringify(p.existing) !== JSON.stringify(p.valeur);
      const replace = differs && from === "message" && p.code === askedCode;
      if (differs && !replace) kept.push(p.code);
      return { id: p.id, value: differs && !replace ? p.existing : p.valeur, replace };
    });
    const r = await api<{ revision: number }>(`assistant/${s.id}/confirmations`, {
      method: "POST",
      body: JSON.stringify({ revision: s.revision, confirmations }),
    });
    revision.current = r.revision;
    setSession({ ...s, proposals: [], revision: r.revision });
    // Reçu dans l’ordre du formulaire (l’employeur avant le secteur déduit, par exemple).
    const rank = (code: string) => questions.findIndex((q) => q.code === code);
    const written = s.proposals
      .filter((p) => !kept.includes(p.code))
      .sort((a, b) => rank(a.code) - rank(b.code));
    const answers = {
      ...dossier.answers,
      ...Object.fromEntries(written.map((p) => [p.code, p.valeur])),
    };
    const entries: Saved[] = written.map((p) => {
      const q = questions.find((q) => q.code === p.code);
      return {
        code: p.code,
        label: q ? labelFor(q, answers) : p.libelle,
        value: p.valeur,
        text: shown(q, p.valeur),
      };
    });
    await onSaved();
    warnFor(entries);
    return {
      entries,
      answers,
      kept: kept.map((code) => {
        const q = questions.find((q) => q.code === code);
        return q ? labelFor(q, answers) : code;
      }),
    };
  }
  /** Mot d’accueil après un enregistrement : prénom, nombre d’informations, réponses gardées. */
  function openingFor(saved: { entries: Saved[]; kept: string[] }) {
    const prenom = saved.entries.find((e) => e.code === "prenom")?.value;
    const asked = saved.entries.filter((e) => !AUTOMATIQUES.includes(e.code));
    const base =
      typeof prenom === "string" && prenom.trim()
        ? `Enchanté, ${prenom.trim()} !`
        : asked.length > 1
          ? `${acknowledge(turns.current)} J’ai enregistré ces ${asked.length} informations.`
          : acknowledge(turns.current);
    return (
      base +
      (saved.kept.length
        ? ` J’ai gardé vos réponses déjà enregistrées pour : ${saved.kept.join(", ")} (modifiables dans le récapitulatif).`
        : "")
    );
  }

  /** Lit le CV (nouveau fichier ou CV déjà joint) et enregistre les réponses trouvées. */
  async function analyse(file: File | null) {
    const { session, dossier } = latest.current;
    if (!session) return false;
    if (file && !["application/pdf", "image/png", "image/jpeg"].includes(file.type)) {
      push({
        role: "assistant",
        tone: "error",
        text: "Ce format n’est pas accepté : choisissez un PDF (de préférence), un PNG ou un JPEG.",
      });
      return false;
    }
    setCvStep(false);
    push({
      role: "user",
      text: file ? `📎 Mon CV : ${file.name}` : "Lis le CV déjà joint à mon dossier.",
    });
    setBusy(true);
    try {
      let body: BodyInit;
      if (file) {
        const form = new FormData();
        form.set("revision", String(revision.current));
        form.set("fichier", file);
        body = form;
      } else body = JSON.stringify({ revision: revision.current });
      const r = await api<CvReply>(`assistant/${session.id}/cv`, {
        method: "POST",
        body,
      });
      revision.current = r.revision;
      await onSaved();
      const s = await resume();
      const saved = s.proposals.length ? await save(s, "cv", null) : null;
      push({ role: "assistant", text: r.answer });
      advance(
        saved?.answers ?? dossier.answers,
        latest.current.skipped,
        saved ? openingFor(saved) : "",
        null,
        saved ? <Receipt entries={saved.entries} /> : undefined,
      );
      return true;
    } catch (e) {
      failed(e);
      if (!file) setCvStep(true);
      return false;
    } finally {
      setBusy(false);
    }
  }

  /** Range une pièce glissée dans la conversation (même service que le formulaire). */
  function attach(file: File, category: Category) {
    if (category.code === "cv")
      return analyse(file).then((ok) => {
        if (!ok) throw new Error("Le CV n’a pas pu être joint : réessayez.");
      });
    const run = async () => {
      const { dossier } = latest.current;
      setBusy(true);
      try {
        const form = new FormData();
        form.set("revision", String(revision.current));
        form.set("categorieId", category.id);
        form.set("fichier", file);
        const r = await api<{ id: string; revision: number }>(
          `candidatures/${dossier.id}/pieces`,
          { method: "POST", body: form },
        );
        revision.current = r.revision;
        attached.current = [...attached.current, category.code];
        await onSaved();
        const left = dossier.categories.filter(
          (c) =>
            c.obligatoire &&
            c.id !== category.id &&
            !dossier.pieces.some((p) => p.categorie_version_id === c.id),
        );
        push({
          role: "assistant",
          tone: "success",
          text:
            `C’est joint : **${category.libelle}**.` +
            (left.length
              ? ` Il reste ${left.length === 1 ? "une pièce obligatoire" : left.length + " pièces obligatoires"} : ${left.map((c) => c.libelle).join(", ")}.`
              : " Toutes les pièces obligatoires sont jointes."),
        });
        // La lettre de motivation répond à la question posée : on passe à la suivante.
        const asked = questions.find((q) => q.code === latest.current.asked);
        if (asked?.options?.ouPiece === category.code)
          advance(latest.current.dossier.answers, latest.current.skipped, "", asked);
      } finally {
        setBusy(false);
      }
    };
    const next = queue.current.then(run, run);
    queue.current = next.catch(() => undefined);
    return next;
  }

  function onFiles(files: File[]) {
    const { dossier, cvStep } = latest.current;
    // Pendant l’étape CV, un seul fichier déposé est lu comme le CV.
    if (cvStep && files.length === 1) return void analyse(files[0]);
    const codes = dossier.categories.map((c) => c.code);
    for (const file of files.slice(0, 10)) {
      const guess = guessCategory(file.name, codes);
      const category = dossier.categories.find((c) => c.code === guess);
      push({ role: "user", text: "📎 " + file.name });
      push({
        role: "assistant",
        text: category
          ? `On dirait **${category.libelle.toLowerCase()}**. Je le range ici ?`
          : "Merci ! Dites-moi de quelle pièce il s’agit :",
        content: (
          <AttachCard
            file={file}
            categories={dossier.categories}
            initial={category?.id ?? ""}
            onAttach={attach}
          />
        ),
      });
    }
  }

  function skip(q: Question) {
    const list = [...skipped, q.code];
    setSkipped(list);
    advance(
      dossier.answers,
      list,
      isRequired(q) ? "D’accord, on y reviendra plus tard." : "Pas de souci, on passe.",
      q,
    );
  }

  async function send(text = message) {
    const clean = text.trim();
    if (!clean || !session || busy) return;
    push({ role: "user", text: clean });
    setMessage("");
    // Intention traitée dans la page, sans appel au serveur.
    if (current && isSkip(clean)) return skip(current);
    setBusy(true);
    try {
      const asked = current;
      const r = await api<Reply>(`assistant/${session.id}/messages`, {
        method: "POST",
        body: JSON.stringify({
          revision: revision.current,
          message: clean,
          ...(asked ? { question: asked.code } : {}),
        }),
      });
      // Ce que le serveur a compris est enregistré tout de suite, puis affiché dans un reçu.
      const s = await resume();
      const saved = s.proposals.length
        ? await save(s, "message", asked?.code ?? null)
        : null;
      const reply = r.answer
        ? {
            role: "assistant" as const,
            text: r.answer,
            sources: r.sources,
            tone: r.unavailable ? ("error" as const) : undefined,
          }
        : null;
      const receipt = saved ? <Receipt entries={saved.entries} /> : undefined;
      if (r.declined && asked) {
        if (reply) push(reply);
        const list = [...skipped, asked.code];
        setSkipped(list);
        advance(saved?.answers ?? dossier.answers, list, "", asked, receipt);
      } else if (saved) {
        // La question posée reste sans réponse (valeur à préciser) : le reçu précède la relance.
        if (asked && reply && !isAnswered(asked, saved.answers[asked.code]))
          push({ ...reply, before: receipt });
        else {
          if (reply) push(reply);
          advance(saved.answers, skipped, openingFor(saved), asked, receipt);
        }
      } else {
        if (reply) push(reply);
        if (asked && !r.unavailable && looksLikeQuestion(clean))
          push({
            role: "assistant",
            text:
              "Revenons à votre dossier. **" +
              naturalQuestion(asked, dossier.answers) +
              "**",
          });
      }
    } catch (e) {
      failed(e);
    } finally {
      setBusy(false);
    }
  }

  function onSuggestion(label: string) {
    if (busy) return;
    if (label === RECAP) onRecap();
    else if (label === NO_CV) {
      push({ role: "user", text: label });
      setCvStep(false);
      advance(dossier.answers, skipped, "Très bien, je vous pose les questions une par une.", null);
    } else if (label === WITH_CV) {
      push({ role: "user", text: label });
      setAsked(null);
      setCvStep(true);
      push({
        role: "assistant",
        text: "Avec plaisir. Importez votre CV : j’enregistre les réponses qui manquent encore, sans toucher à celles que vous avez déjà données.",
        content: (
          <CvCard
            existing={cvPiece?.nom_original ?? null}
            onFile={(file) => void analyse(file)}
            onExisting={() => void analyse(null)}
          />
        ),
      });
    } else if (label === LETTER && current) {
      const category = dossier.categories.find((c) => c.code === current.options?.ouPiece);
      if (!category) return;
      push({ role: "user", text: label });
      push({
        role: "assistant",
        text: "Très bien. Choisissez votre lettre : je la joins au dossier et je passe à la suite.",
        content: (
          <LetterCard
            category={category}
            onFile={async (file) => {
              push({ role: "user", text: "📎 " + file.name });
              try {
                await attach(file, category);
              } catch (e) {
                failed(e);
                throw e;
              }
            }}
          />
        ),
      });
    } else if ((label === SKIP || label === LATER) && current) {
      push({ role: "user", text: label });
      skip(current);
    } else if (label === BACK) {
      push({ role: "user", text: label });
      setSkipped([]);
      advance(dossier.answers, [], "Très bien, reprenons.", null);
    } else void send(label);
  }

  const consent = !!session?.consent;
  const enabled = !!session?.enabled && dossier.editable && consent;
  const ollama = session?.provider === "ollama";
  const done = covered(dossier);
  const progress = progressOf(questions, dossier.answers, done);
  const skippedRequired = askable(questions).some(
    (q) =>
      isRequired(q) &&
      !done.includes(q.code) &&
      skipped.includes(q.code) &&
      !isAnswered(q, dossier.answers[q.code]),
  );
  let suggestions: Suggestion[] | undefined;
  if (enabled && session) {
    if (cvStep) suggestions = [{ label: NO_CV, kind: "soft" }];
    else if (current) {
      suggestions = [];
      if (current.type === "booleen") {
        suggestions.push({ label: yesLabel(current), kind: "main" });
        if (!current.obligatoire) suggestions.push("Non");
      }
      if (current.type === "groupe")
        suggestions.push({ label: noneLabel(current), kind: "main" });
      if (current.type === "choix")
        suggestions.push(...(current.options.choix ?? []).slice(0, 8));
      if (current.options?.ouPiece) suggestions.push({ label: LETTER, kind: "main" });
      suggestions.push({ label: isRequired(current) ? LATER : SKIP, kind: "soft" });
      if (items.length <= 1) suggestions.push({ label: PIECES, kind: "soft" });
      if (cvCategory && progress.done < progress.total / 2 && items.length <= 3)
        suggestions.push({ label: WITH_CV, kind: "soft" });
    } else {
      suggestions = [{ label: RECAP, kind: "main" }];
      if (skippedRequired) suggestions.push({ label: BACK, kind: "soft" });
    }
  }

  return (
    <ChatWindow
      title="Assistant de candidature"
      status={
        !session
          ? "Connexion…"
          : !session.enabled
            ? "Désactivé · utilisez le formulaire"
            : ollama
              ? session.local
                ? "IA locale · vos données restent sur le serveur"
                : "IA · données limitées au strict nécessaire"
              : "Mode démonstration · réponses simulées"
      }
      statusTone={!session?.enabled ? "off" : ollama ? "live" : "demo"}
      progress={{
        ...progress,
        label: `Dossier : ${progress.done} réponse${progress.done > 1 ? "s" : ""} sur ${progress.total}`,
      }}
      items={items}
      busy={busy}
      busyHint={
        ollama ? "Le premier message peut prendre jusqu’à une minute." : undefined
      }
      suggestions={suggestions}
      quick
      onSuggestion={onSuggestion}
      value={message}
      onChange={setMessage}
      onSend={() => void send()}
      disabled={!enabled}
      onFiles={enabled ? onFiles : undefined}
      accept={ACCEPTED}
      attachLabel="Joindre un document (CV, diplôme, pièce d’identité…)"
      placeholder={
        !session
          ? "Chargement…"
          : !session.enabled
            ? "L’assistant est désactivé : continuez avec le formulaire."
            : !dossier.editable
              ? "Dossier en lecture seule."
              : !consent
                ? "Lisez et acceptez l’information ci-dessus pour commencer."
                : current
                  ? "Votre réponse… (ou posez une question)"
                  : "Écrivez un message, posez une question ou joignez un document…"
      }
      actions={
        <>
          <button
            type="button"
            className="cw-ghost"
            disabled={busy || !enabled}
            onClick={() => {
              setSkipped([]);
              turns.current = 0;
              if (session) greet(session);
            }}
          >
            Recommencer le fil
          </button>
          <button type="button" className="cw-ghost" onClick={onRecap}>
            Récapitulatif
          </button>
          <Link className="cw-ghost" href={formHref}>
            Voir le formulaire
          </Link>
        </>
      }
      footer={
        <>
          Chaque réponse comprise est enregistrée aussitôt ; relisez tout au
          récapitulatif avant le dépôt. Le fil n’est pas conservé après
          fermeture de la page.
          {consent && (
            <>
              {" · "}
              <button
                type="button"
                className="cw-link"
                disabled={busy}
                onClick={() => {
                  if (!session) return;
                  void api(`assistant/${session.id}/consentement`, {
                    method: "POST",
                    body: JSON.stringify({ accepte: false }),
                  })
                    .then(() => {
                      const s = { ...session, consent: false, proposals: [] };
                      setSession(s);
                      showConsent(s);
                    })
                    .catch(failed);
                }}
              >
                Retirer mon accord
              </button>
            </>
          )}
        </>
      }
    />
  );
}
