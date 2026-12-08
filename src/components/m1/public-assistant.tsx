"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChatWindow, chatId, type ChatItem } from "@/components/chat/chat";
import { api } from "./api";
type Campaign = { id: string; libelle: string };
type Reply = {
  answer: string;
  sources: { title: string; reference: string; version: string }[];
};
const SUGGESTIONS = [
  "Quelles pièces dois-je fournir ?",
  "Quelles sont les conditions d’accès ?",
  "Comment se passe la sélection ?",
  "Quels sont les frais de scolarité ?",
];
export function PublicAssistant() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaign, setCampaign] = useState("");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<ChatItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<"simule" | "ollama" | null>(null);
  const push = (item: Omit<ChatItem, "id">) =>
    setItems((current) => [...current, { id: chatId(), ...item }]);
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
        if (!abort.signal.aborted)
          push({ role: "assistant", tone: "error", text: e.message });
      });
    return () => abort.abort();
  }, []);
  async function send(text = message) {
    const clean = text.trim();
    if (!clean || !campaign) return;
    push({ role: "user", text: clean });
    setMessage("");
    setBusy(true);
    try {
      const r = await api<Reply>("assistant/questions", {
        method: "POST",
        body: JSON.stringify({ campagneId: campaign, message: clean }),
      });
      push({ role: "assistant", text: r.answer, sources: r.sources });
    } catch (e) {
      push({ role: "assistant", tone: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }
  const ollama = provider === "ollama";
  return (
    <ChatWindow
      title="Une question sur la candidature ?"
      status={
        ollama
          ? "IA locale · répond avec les documents officiels de la campagne"
          : "Mode démonstration · réponses simulées"
      }
      statusTone={ollama ? "live" : "demo"}
      items={items}
      busy={busy}
      busyHint={
        ollama ? "Le premier message peut prendre jusqu’à une minute." : undefined
      }
      empty={{
        title: "Bonjour, comment puis-je vous aider ?",
        text: "Je réponds à partir des documents publiés pour la campagne, en citant mes sources. Si je ne sais pas, je vous oriente vers la coordination.",
      }}
      suggestions={items.length ? undefined : SUGGESTIONS}
      onSuggestion={(s) => void send(s)}
      value={message}
      onChange={setMessage}
      onSend={() => void send()}
      disabled={!campaign}
      placeholder={
        campaign
          ? "Posez votre question…"
          : "Aucune campagne ouverte pour le moment."
      }
      actions={
        <>
          {campaigns.length > 1 && (
            <select
              aria-label="Campagne"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
            >
              {campaigns.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          )}
          {!!items.length && (
            <button
              type="button"
              className="cw-ghost"
              disabled={busy}
              onClick={() => setItems([])}
            >
              Nouvelle discussion
            </button>
          )}
        </>
      }
      footer={
        <>
          Pour remplir votre dossier avec l’assistant,{" "}
          <Link href="/espace">connectez-vous à votre espace</Link>. Les échanges
          ne sont pas conservés ; n’écrivez pas ici de données personnelles
          (numéro de pièce d’identité, adresse…). Vos données sont protégées
          conformément à la loi n° 09-08.
        </>
      }
    />
  );
}
