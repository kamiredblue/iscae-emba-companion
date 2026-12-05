"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Application, AssistantState, Question } from "@/lib/m1-types";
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
import { api } from "./api";
import { displayValue, QuestionField } from "./questions";

type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
  question?: string | null;
  unavailable?: boolean;
  /** Déclaration obligatoire refusée : la conversation passe à la suite. */
  declined?: boolean;
};
const CONFIRM = "Oui, c’est correct";
const SKIP = "Passer cette question";
const LATER = "Passer pour l’instant";
const BACK = "Reprendre les questions passées";
const PIECES = "Quelles pièces dois-je fournir ?";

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
          <em>{short(displayValue(e.value))}</em>
        </span>
      ))}
    </div>
  );
}

/**
 * Mode conversation du dossier M1 : même dossier et même version de formulaire
 * que le mode formulaire. L’assistant pose les questions une par une ; chaque
 * réponse comprise reste une proposition tant que le candidat ne l’a pas
 * confirmée. Le fil n’est gardé qu’à l’écran (aucune transcription côté serveur).
 */
export function AssistantPanel({
  application: dossier,
  onSaved,
}: {
  application: Application;
  onSaved: () => Promise<void>;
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
  const turns = useRef(0);
  const greeted = useRef(false);
  const questions = dossier.questions;
  const current = questions.find((q) => q.code === asked) ?? null;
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
    const missing = askable(questions).filter(
      (q) => q.obligatoire && !isAnswered(q, answers[q.code]),
    );
    if (missing.length)
      return (
        (missing.length === 1
          ? "Il reste une question obligatoire que vous avez passée : "
          : `Il reste ${missing.length} questions obligatoires que vous avez passées : `) +
        missing.map((q) => "« " + q.libelle + " »").join(", ") +
        ". On y revient quand vous voulez."
      );
    const groups = questions.filter((q) => q.type === "groupe");
    const pieces = dossier.categories.filter(
      (c) =>
        c.obligatoire &&
        !dossier.pieces.some((p) => p.categorie_version_id === c.id),
    );
    return (
      "Nous avons fait le tour des questions, bravo !" +
      (groups.length
        ? " Si vous le souhaitez, complétez aussi dans le formulaire : " +
          groups.map((g) => "« " + g.libelle + " »").join(" et ") +
          "."
        : "") +
      "\n\n" +
      (pieces.length
        ? `Il manque encore ${pieces.length === 1 ? "une pièce obligatoire" : pieces.length + " pièces obligatoires"} : ${pieces.map((c) => c.libelle).join(", ")}. Joignez-les dans « Remplir le formulaire » → « Pièces », puis déposez le dossier dans « Vérifier et déposer ».`
        : "Il ne reste plus qu’à vérifier et déposer votre dossier : cliquez sur « Vérifier et déposer » en haut de la page.")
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
            // La réponse portait sur d’autres rubriques : on revient à la question posée.
            ...(next.code === previous?.code
              ? { lead: "Revenons à ma question : " }
              : {}),
          })
        : [opening, finished(answers)].filter(Boolean).join(" "),
    });
  }

  function greet(s: AssistantState) {
    const { done, total } = progressOf(questions, dossier.answers);
    const next = nextQuestion(questions, dossier.answers);
    setAsked(next?.code ?? null);
    const intro =
      done === 0
        ? "Bonjour ! Je vais vous poser les questions de votre dossier une par une. Répondez simplement, comme à un conseiller : avant d’enregistrer quoi que ce soit, je vous montre ce que j’ai compris.\n\nVous pouvez aussi me poser une question sur la candidature à tout moment."
        : `Bon retour ! Votre dossier est rempli à ${Math.round((100 * done) / Math.max(total, 1))} %. On reprend là où vous en étiez.`;
    const pending = s.proposals.length
      ? "\n\nVous aviez des réponses en attente : vérifiez-les ci-dessous."
      : "";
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
              })
            : finished(dossier.answers)),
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
        setValues(Object.fromEntries(s.proposals.map((p) => [p.id, p.valeur])));
        if (!greeted.current) {
          greeted.current = true;
          if (s.enabled) greet(s);
          else
            setItems([
              {
                id: chatId(),
                role: "assistant",
                tone: "error",
                text: "L’assistant est désactivé pour le moment. Votre dossier reste complet dans le formulaire : cliquez sur « Remplir le formulaire » en haut de la page.",
              },
            ]);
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
          text: "Revenons à votre dossier. **" + naturalQuestion(current) + "**",
        });
    } catch (e) {
      push({ role: "assistant", tone: "error", text: (e as Error).message });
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
      const saved = session.proposals.map((p) => ({
        code: p.code,
        label: p.libelle,
        value: values[p.id],
      }));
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
      advance(answers, skipped, opening, current, <Receipt entries={saved} />);
    } catch (e) {
      push({ role: "assistant", tone: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  function onSuggestion(label: string) {
    if (busy) return;
    if (label === CONFIRM) {
      push({ role: "user", text: label });
      void confirm();
    } else if ((label === SKIP || label === LATER) && current) {
      push({ role: "user", text: label });
      skip(current);
    } else if (label === BACK) {
      push({ role: "user", text: label });
      setSkipped([]);
      advance(dossier.answers, [], "Très bien, reprenons.", null);
    } else void send(label);
  }

  const enabled = !!session?.enabled && dossier.editable;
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
    } else if (skippedRequired) suggestions = [{ label: BACK, kind: "main" }];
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
          {proposals.map((p) => {
            const q = questions.find((q) => q.code === p.code);
            if (!q) return null;
            const replacing =
              p.existing !== null &&
              p.existing !== undefined &&
              p.existing !== "" &&
              JSON.stringify(p.existing) !== JSON.stringify(values[p.id]);
            return (
              <div key={p.id} className="proposal-item">
                <QuestionField
                  question={q}
                  value={values[p.id]}
                  disabled={!enabled || busy}
                  onChange={(v) =>
                    setValues((current) => ({ ...current, [p.id]: v }))
                  }
                />
                {replacing && (
                  <>
                    <p className="small">
                      Déjà dans le dossier : {displayValue(p.existing)}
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
              ? "IA locale · vos données restent sur le serveur"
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
      placeholder={
        !session
          ? "Chargement…"
          : !session.enabled
            ? "L’assistant est désactivé : continuez avec le formulaire."
            : !dossier.editable
              ? "Dossier en lecture seule."
              : current
                ? "Votre réponse… (ou posez une question)"
                : "Écrivez un message ou posez une question…"
      }
      actions={
        <>
          <button
            type="button"
            className="cw-ghost"
            disabled={busy || !session?.enabled}
            onClick={() => {
              setSkipped([]);
              turns.current = 0;
              if (session) greet(session);
            }}
          >
            Recommencer le fil
          </button>
          <Link className="cw-ghost" href={`/candidatures/${dossier.id}`}>
            Voir le formulaire
          </Link>
        </>
      }
      footer={
        <>
          Rien n’est enregistré sans votre confirmation. Le fil n’est pas
          conservé après fermeture de la page.
        </>
      }
    />
  );
}
