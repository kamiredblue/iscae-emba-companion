"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "./api";
type Campaign = { id: string; libelle: string };
type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
};
export function PublicAssistant() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaign, setCampaign] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<"simule" | "ollama" | null>(null);
  useEffect(() => {
    api<{ provider: "simule" | "ollama" }>("assistant/statut")
      .then((s) => setProvider(s.provider))
      .catch(() => setProvider("simule"));
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    api<{ items: Campaign[] }>("campagnes/ouvertes", { signal: abort.signal })
      .then((r) => {
        setCampaigns(r.items);
        setCampaign(r.items[0]?.id || "");
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      });
    return () => abort.abort();
  }, []);
  return (
    <section className="panel public-assistant">
      <p className="eyebrow">UNE QUESTION AVANT DE CANDIDATER ?</p>
      <h2>
        {provider === "ollama"
          ? "Assistant de candidature"
          : "Assistant simulé"}
      </h2>
      <p className="muted">
        {provider === "ollama"
          ? "Réponses rédigées par un modèle d’IA local, uniquement à partir des documents officiels publiés pour la campagne, avec leurs références. Si l’information n’y figure pas, contactez la coordination."
          : "Réponses issues du référentiel fictif publié pour les essais. Aucun fournisseur IA connecté."}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            setReply(
              await api<Reply>("assistant/questions", {
                method: "POST",
                body: JSON.stringify({ campagneId: campaign, message }),
              }),
            );
            setMessage("");
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Campagne
          <select
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            required
          >
            <option value="" disabled>
              Sélectionner une campagne
            </option>
            {campaigns.map((c) => (
              <option value={c.id} key={c.id}>
                {c.libelle}
              </option>
            ))}
          </select>
        </label>
        <label>
          Votre question
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Quelles pièces dois-je joindre ?"
            maxLength={4000}
            required
            rows={2}
          />
        </label>
        <button className="primary" disabled={busy || !campaign}>
          Poser la question
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {busy && (
        <div className="chat-bubble thinking" role="status">
          <p>L’assistant réfléchit…</p>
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
      <p className="small muted">
        Pour renseigner votre dossier avec l’assistant,{" "}
        <Link href="/espace">connectez-vous à votre espace</Link>.
      </p>
    </section>
  );
}
