"use client";
import Link from "next/link";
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
  composeTurn,
  isAnswered,
  isNo,
  isSkip,
  isYes,
  looksLikeQuestion,
  naturalQuestion,
  nextQuestion,
  progressOf,
  yesLabel,
} from "@/lib/conversation";
import {
  alertFor,
  guessCategory,
  isEmptyAnswer,
  labelFor,
  sectionTitle,
} from "@/lib/dossier";
import { api, RequestError } from "./api";
import { displayValue, QuestionField } from "./questions";
import { fileSize, formatName } from "./piece-upload";

type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
  question?: string | null;
  unavailable?: boolean;
  /** Déclaration obligatoire refusée : la conversation passe à la suite. */
  declined?: boolean;
};
type CvReply = { revision: number; count: number; answer: string; file: string };

const CONFIRM = "Oui, c’est correct";
const SKIP = "Passer cette question";
const LATER = "Passer pour l’instant";
const BACK = "Reprendre les questions passées";
const PIECES = "Quelles pièces dois-je fournir ?";
const RECAP = "Aller vers le récapitulatif →";
const NO_CV = "Continuer sans CV";
const WITH_CV = "Préremplir avec mon CV";
const ACCEPTED = "application/pdf,image/png,image/jpeg";

const short = (s: string) => (s.length > 60 ? s.slice(0, 57) + "…" : s);
function Receipt({ entries }: { entries: { label: string; value: unknown }[] }) {
  return (
    <div className="cw-saved" aria-label="Enregistré dans votre dossier">
      {entries.map((e) => (
        <span key={e.label}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <b>{e.label}</b>
          <em>
            {short(
              Array.isArray(e.value)
                ? `${e.value.length} élément${e.value.length > 1 ? "s" : ""}`
                : displayValue(e.value),
            )}
          </em>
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
          <b>Vous gardez la main.</b> Je vous propose des réponses ; rien n’est
          enregistré dans votre dossier sans votre confirmation.
        </li>
        <li>
          <b>{ai[0]}</b> {ai[1]}
        </li>
        <li>
          <b>Aucun historique de conversation.</b> Le fil n’est pas conservé :
          seules les réponses que vous validez sont enregistrées, comme avec le
          formulaire.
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
        Je le lis et je prépare vos réponses : identité, diplômes, postes.
        Vous vérifiez tout avant l’enregistrement, et le CV est joint à votre
        dossier.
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
 * de commencer par le CV, puis pose les questions restantes une par une. Chaque
 * réponse comprise reste une proposition tant que le candidat ne l’a pas
 * confirmée. Les pièces glissées dans la conversation passent par le service M1.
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
  const [session, setSession] = useState<AssistantState | null>(null);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [replacements, setReplacements] = useState<Record<string, boolean>>({});
  /** Questions passées pendant cette visite (gardées à l’écran seulement). */
  const [skipped, setSkipped] = useState<string[]>([]);
  /** Code de la question que l’assistant vient de poser. */
  const [asked, setAsked] = useState<string | null>(null);
  /** Étape « CV » en cours : on attend un fichier ou « Continuer sans CV ». */
  const [cvStep, setCvStep] = useState(false);
  const turns = useRef(0);
  const greeted = useRef(false);
  /** Valeurs à jour pour les cartes déjà affichées dans le fil. */
  const latest = useRef({ dossier, session, cvStep, skipped });
  latest.current = { dossier, session, cvStep, skipped };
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

  async function resume() {
    const s = await api<AssistantState>(
      `candidatures/${dossier.id}/assistant`,
      { method: "PUT", body: "{}" },
    );
    setSession(s);
    setValues(Object.fromEntries(s.proposals.map((p) => [p.id, p.valeur])));
    setReplacements({});
    return s;
  }

  function finished(answers: Record<string, unknown>) {
    const { dossier } = latest.current;
    const missing = askable(questions).filter(
      (q) => q.obligatoire && !isAnswered(q, answers[q.code]),
    );
    if (missing.length)
      return (
        (missing.length === 1
          ? "Il reste une question obligatoire que vous avez passée : "
          : `Il reste ${missing.length} questions obligatoires que vous avez passées : `) +
        missing.map((q) => "« " + labelFor(q, answers) + " »").join(", ") +
        ". On y revient quand vous voulez."
      );
    const emptyGroups = questions.filter(
      (q) => q.type === "groupe" && isEmptyAnswer(answers[q.code]),
    );
    const pieces = dossier.categories.filter(
      (c) =>
        c.obligatoire &&
        !dossier.pieces.some((p) => p.categorie_version_id === c.id),
    );
    return (
      "Nous avons fait le tour des questions, bravo !" +
      (emptyGroups.length
        ? " Si vous le souhaitez, ajoutez aussi " +
          emptyGroups.map((g) => "« " + g.libelle.toLowerCase() + " »").join(" et ") +
          " depuis le récapitulatif (bouton « Modifier »)."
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
    const next = nextQuestion(questions, answers, skippedList);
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
    const { done, total } = progressOf(questions, dossier.answers);
    const pending = s.proposals.length
      ? "\n\nVous aviez des réponses en attente : vérifiez-les ci-dessous."
      : "";
    // Nouveau dossier : on commence par le CV, pour tout préremplir d’un coup.
    if (done === 0 && !s.proposals.length && cvCategory) {
      setAsked(null);
      setCvStep(true);
      setItems([
        {
          id: chatId(),
          role: "assistant",
          text:
            "Bonjour ! Je vais vous aider à remplir votre dossier. Le plus rapide : **importez votre CV à jour**, je prépare vos réponses à partir de celui-ci. Ensuite, je vous pose seulement les questions qui manquent." +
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
    const next = nextQuestion(questions, dossier.answers);
    setAsked(next?.code ?? null);
    const intro =
      done === 0
        ? "Bonjour ! Je vais vous poser les questions de votre dossier une par une. Répondez simplement, comme à un conseiller : avant d’enregistrer quoi que ce soit, je vous montre ce que j’ai compris.\n\nVous pouvez aussi me poser une question sur la candidature, ou glisser vos documents ici à tout moment."
        : `Bon retour ! Votre dossier est rempli à ${Math.round((100 * done) / Math.max(total, 1))} %. On reprend là où vous en étiez.`;
    setItems([
      {
        id: chatId(),
        role: "assistant",
        text:
          intro +
          pending +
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
        setValues(Object.fromEntries(s.proposals.map((p) => [p.id, p.valeur])));
        if (!greeted.current) {
          greeted.current = true;
          if (!s.enabled)
            setItems([
              {
                id: chatId(),
                role: "assistant",
                tone: "error",
                text: "L’assistant est désactivé pour le moment. Votre dossier reste complet dans le formulaire : cliquez sur « Le formulaire » en haut de la page.",
              },
            ]);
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

  /** Lit le CV (nouveau fichier ou CV déjà joint) et prépare les réponses à vérifier. */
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
      await resume();
      push({ role: "assistant", text: r.answer });
      if (!r.count) advance(dossier.answers, latest.current.skipped, "", null);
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
      q.obligatoire ? "D’accord, on y reviendra plus tard." : "Pas de souci, on passe.",
      q,
    );
  }

  async function send(text = message) {
    const clean = text.trim();
    if (!clean || !session || busy) return;
    push({ role: "user", text: clean });
    setMessage("");
    const pendingCard = session.proposals.length > 0;
    // Intentions traitées dans la page, sans appel au serveur.
    if (pendingCard && isYes(clean)) return void confirm();
    if (current && isSkip(clean)) return skip(current);
    if (pendingCard && isNo(clean) && current?.type !== "booleen") {
      push({
        role: "assistant",
        text: "D’accord : corrigez la valeur directement dans la carte ci-dessous, ou réécrivez votre réponse ici.",
      });
      return;
    }
    setBusy(true);
    try {
      const r = await api<Reply>(`assistant/${session.id}/messages`, {
        method: "POST",
        body: JSON.stringify({
          revision: dossier.revision,
          message: clean,
          ...(current ? { question: current.code } : {}),
        }),
      });
      push({
        role: "assistant",
        text: r.answer,
        sources: r.sources,
        tone: r.unavailable ? "error" : undefined,
      });
      const s = await resume();
      if (r.declined && current) {
        const list = [...skipped, current.code];
        setSkipped(list);
        advance(dossier.answers, list, "", current);
      } else if (
        current &&
        !r.unavailable &&
        !s.proposals.length &&
        looksLikeQuestion(clean)
      )
        push({
          role: "assistant",
          text:
            "Revenons à votre dossier. **" +
            naturalQuestion(current, dossier.answers) +
            "**",
        });
    } catch (e) {
      failed(e);
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!session?.proposals.length) return;
    setBusy(true);
    try {
      await api(`assistant/${session.id}/confirmations`, {
        method: "POST",
        body: JSON.stringify({
          revision: dossier.revision,
          confirmations: session.proposals.map((p) => ({
            id: p.id,
            value: values[p.id],
            replace: replacements[p.id] ?? false,
          })),
        }),
      });
      const saved = session.proposals.map((p) => {
        const q = questions.find((q) => q.code === p.code);
        return {
          code: p.code,
          label: q ? labelFor(q, { ...dossier.answers, ...valuesByCode() }) : p.libelle,
          value: values[p.id],
        };
      });
      await onSaved();
      await resume();
      const answers = {
        ...dossier.answers,
        ...Object.fromEntries(saved.map((e) => [e.code, e.value])),
      };
      const prenom = saved.find((e) => e.code === "prenom")?.value;
      const opening =
        typeof prenom === "string" && prenom.trim()
          ? `Enchanté, ${prenom.trim()} !`
          : saved.length > 1
            ? `${acknowledge(turns.current)} J’ai enregistré ces ${saved.length} informations.`
            : acknowledge(turns.current);
      warnFor(saved);
      advance(answers, skipped, opening, current, <Receipt entries={saved} />);
    } catch (e) {
      failed(e);
    } finally {
      setBusy(false);
    }
  }
  /** Valeurs proposées, par code de question (libellés adaptés dans la carte). */
  function valuesByCode() {
    return Object.fromEntries(
      (session?.proposals ?? []).map((p) => [p.code, values[p.id]]),
    );
  }

  function onSuggestion(label: string) {
    if (busy) return;
    if (label === CONFIRM) {
      push({ role: "user", text: label });
      void confirm();
    } else if (label === RECAP) onRecap();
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
        text: "Avec plaisir. Importez votre CV : je prépare les réponses qui manquent encore, et vous les vérifiez avant tout enregistrement.",
        content: (
          <CvCard
            existing={cvPiece?.nom_original ?? null}
            onFile={(file) => void analyse(file)}
            onExisting={() => void analyse(null)}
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
  const proposals = session?.proposals ?? [];
  const progress = progressOf(questions, dossier.answers);
  const skippedRequired = askable(questions).some(
    (q) =>
      q.obligatoire &&
      skipped.includes(q.code) &&
      !isAnswered(q, dossier.answers[q.code]),
  );
  let suggestions: Suggestion[] | undefined;
  if (enabled && session) {
    if (proposals.length) suggestions = [{ label: CONFIRM, kind: "main" }];
    else if (cvStep) suggestions = [{ label: NO_CV, kind: "soft" }];
    else if (current) {
      suggestions = [];
      if (current.type === "booleen") {
        suggestions.push({ label: yesLabel(current), kind: "main" });
        if (!current.obligatoire) suggestions.push("Non");
      }
      if (current.type === "choix")
        suggestions.push(...(current.options.choix ?? []).slice(0, 8));
      suggestions.push({ label: current.obligatoire ? LATER : SKIP, kind: "soft" });
      if (items.length <= 1) suggestions.push({ label: PIECES, kind: "soft" });
      if (cvCategory && progress.done < progress.total / 2 && items.length <= 3)
        suggestions.push({ label: WITH_CV, kind: "soft" });
    } else {
      suggestions = [{ label: RECAP, kind: "main" }];
      if (skippedRequired) suggestions.push({ label: BACK, kind: "soft" });
    }
  }

  // Carte de vérification : les propositions, rangées par rubrique s’il y en a beaucoup.
  const proposalAnswers = { ...dossier.answers, ...valuesByCode() };
  const byRubrique = new Map<string, typeof proposals>();
  for (const p of proposals) {
    const q = questions.find((q) => q.code === p.code);
    if (!q) continue;
    byRubrique.set(q.rubrique, [...(byRubrique.get(q.rubrique) ?? []), p]);
  }
  const card = proposals.length ? (
    <div className="cw-msg assistant cont">
      <span className="cw-avatar" aria-hidden="true" style={{ visibility: "hidden" }} />
      <div className="cw-body">
        <div className="cw-card">
          <h3>À vérifier avant d’enregistrer</h3>
          <p>
            Corrigez si besoin, puis enregistrez. Rien n’est écrit dans le dossier
            sans votre accord.
          </p>
          {[...byRubrique.entries()].map(([rubrique, list]) => (
            <div key={rubrique} className="proposal-group">
              {proposals.length > 3 && <h4>{sectionTitle(rubrique)}</h4>}
              {list.map((p) => {
                const q = questions.find((q) => q.code === p.code)!;
                const replacing =
                  !isEmptyAnswer(p.existing) &&
                  JSON.stringify(p.existing) !== JSON.stringify(values[p.id]);
                return (
                  <div key={p.id} className="proposal-item">
                    <QuestionField
                      question={q}
                      value={values[p.id]}
                      answers={proposalAnswers}
                      disabled={!enabled || busy}
                      onChange={(v) =>
                        setValues((current) => ({ ...current, [p.id]: v }))
                      }
                    />
                    {replacing && (
                      <>
                        <p className="small">
                          Déjà dans le dossier :{" "}
                          {Array.isArray(p.existing)
                            ? `${p.existing.length} élément(s)`
                            : displayValue(p.existing)}
                        </p>
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={replacements[p.id] ?? false}
                            onChange={(e) =>
                              setReplacements((current) => ({
                                ...current,
                                [p.id]: e.target.checked,
                              }))
                            }
                          />
                          Oui, remplacer l’ancienne valeur.
                        </label>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          <button
            className="primary"
            disabled={!enabled || busy}
            onClick={() => void confirm()}
          >
            Enregistrer dans mon dossier
          </button>
          <p className="cw-card-tip">
            Astuce : vous pouvez aussi répondre « oui » dans la discussion.
          </p>
        </div>
      </div>
    </div>
  ) : null;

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
      after={card}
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
          Rien n’est enregistré sans votre confirmation. Le fil n’est pas
          conservé après fermeture de la page.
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
