"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Application, AssistantState } from "@/lib/m1-types";
import { api } from "./api";
import { displayValue, QuestionField } from "./questions";
type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
  question?: string | null;
};
export function AssistantPanel({
  application: dossier,
  onSaved,
}: {
  application: Application;
  onSaved: () => Promise<void>;
}) {
  const [session, setSession] = useState<AssistantState | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [replacements, setReplacements] = useState<Record<string, boolean>>({});
  const history = useRef<HTMLDivElement>(null);
  async function resume() {
    const s = await api<AssistantState>(
      `candidatures/${dossier.id}/assistant`,
      { method: "PUT", body: "{}" },
    );
    setSession(s);
    setValues(Object.fromEntries(s.proposals.map((p) => [p.id, p.valeur])));
    setReplacements({});
  }
  useEffect(() => {
    let active = true;
    api<AssistantState>(`candidatures/${dossier.id}/assistant`, {
      method: "PUT",
      body: "{}",
    })
      .then((s) => {
        if (active) {
          setSession(s);
          setValues(
            Object.fromEntries(s.proposals.map((p) => [p.id, p.valeur])),
          );
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [dossier.id, dossier.revision]);
  useEffect(() => {
    history.current?.scrollTo({ top: history.current.scrollHeight });
  }, [reply, session]);
  async function send() {
    if (!message.trim()) return;
    setBusy(true);
    setError("");
    try {
      const r = await api<Reply>(`assistant/${session!.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ revision: dossier.revision, message }),
      });
      setReply(r);
      setMessage("");
      await resume();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const enabled = session?.enabled && dossier.editable;
  return (
    <section className="panel chat-panel">
      <header className="chat-header">
        <div>
          <h2>Assistant de candidature</h2>
          <p className="muted">
            {session?.provider === "ollama"
              ? "Modèle d’IA local · vos réponses ne quittent pas le serveur"
              : "Simulation · aucun fournisseur IA connecté"}
          </p>
        </div>
        <div className="actions">
          <button
            className="text-button"
            onClick={() =>
              history.current?.scrollTo({ top: 0, behavior: "smooth" })
            }
          >
            Début du fil
          </button>
          <button
            className="text-button"
            onClick={() =>
              history.current?.scrollTo({
                top: history.current.scrollHeight,
                behavior: "smooth",
              })
            }
          >
            Dernier échange
          </button>
        </div>
      </header>
      <div
        className="chat-history"
        ref={history}
        tabIndex={0}
        aria-label="Échanges de candidature"
      >
        <div className="chat-bubble">
          <small>
            ASSISTANT ISCAE
            {session?.provider === "ollama" ? "" : " · SIMULÉ"}
          </small>
          <p>
            Le formulaire et cette conversation complètent le même dossier. Les
            valeurs proposées sont enregistrées uniquement après votre
            confirmation.
          </p>
          <p>
            <strong>
              {session?.question
                ? "Question en attente : " + session.question
                : "Les rubriques obligatoires sont renseignées. Vérifiez également vos pièces avant le dépôt."}
            </strong>
          </p>
        </div>
        {busy && (
          <div className="chat-bubble thinking" role="status">
            <p>
              L’assistant réfléchit…
              {session?.provider === "ollama" &&
                " (quelques secondes, jusqu’à une minute au premier message)"}
            </p>
          </div>
        )}
        {reply && !busy && (
          <div className="chat-bubble" aria-live="polite">
            <p>{reply.answer}</p>
            {reply.sources.map((s) => (
              <p className="small muted" key={s.reference}>
                Source : {s.title} · {s.reference} · {s.version}
              </p>
            ))}
          </div>
        )}
        {session?.proposals.length ? (
          <div className="proposal-box">
            <h3>Valeurs à confirmer</h3>
            <p className="muted small">
              Corrigez la proposition avant de l’enregistrer. Elle n’est pas
              encore une réponse du dossier.
            </p>
            {session.proposals.map((p) => {
              const q = dossier.questions.find((q) => q.code === p.code)!;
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
                        Valeur enregistrée : {displayValue(p.existing)}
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
                        Je confirme le remplacement de cette valeur.
                      </label>
                    </>
                  )}
                </div>
              );
            })}
            <button
              className="primary"
              disabled={!enabled || busy}
              onClick={async () => {
                setBusy(true);
                setError("");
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
                  setReply({
                    answer:
                      "Les valeurs confirmées ont été enregistrées dans votre dossier. Vous les retrouverez dans le formulaire après rechargement.",
                    sources: [],
                  });
                  await onSaved();
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Confirmer et enregistrer les valeurs
            </button>
          </div>
        ) : null}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!enabled && (
        <p className="notice">
          {session?.enabled === false
            ? "L’assistant est désactivé. Vous pouvez continuer avec le formulaire."
            : !dossier.editable
              ? "Ce dossier est en lecture seule. Le formulaire reste consultable."
              : "Chargement de l’assistant…"}
        </p>
      )}
      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label htmlFor="chat-message" className="visually-hidden">
          Message à l’assistant
        </label>
        <textarea
          id="chat-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Un master en finance à l’Université Atlas en 2024."
          maxLength={4000}
          rows={2}
          disabled={!enabled || busy}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <button
          className="primary"
          disabled={!enabled || busy || !message.trim()}
        >
          Envoyer
        </button>
      </form>
      <p className="small muted">
        Seules les propositions temporaires sont conservées pendant 24 h ; aucun
        historique brut de conversation n’est stocké.{" "}
        <Link href={`/candidatures/${dossier.id}`}>Ouvrir le formulaire</Link>
      </p>
    </section>
  );
}
