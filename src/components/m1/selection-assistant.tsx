"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChatWindow, Spark, chatId, type ChatItem } from "@/components/chat/chat";
import { api } from "./api";

type Condition = {
  champ: string;
  operateur: "contient" | "ne_contient_pas" | "min" | "max";
  valeurs: (string | number)[];
};
type Filter = { conditions: Condition[]; tri: string; limite: number | null };
type Candidate = {
  id: string;
  nom: string;
  code: string;
  statut: string;
  statutLibelle: string;
  campagne: string;
  formation: string;
  etablissement: string;
  annee: number | null;
  experience: number | null;
  poste: string;
  employeur: string;
  raisons: string[];
};
type Result = {
  provider: "ollama" | "regles";
  filtre: Filter;
  etiquettes: string[];
  total: number;
  analyses: number;
  remarques: string[];
  items: Candidate[];
};
const SUGGESTIONS = [
  "Formation en finance avec au moins 5 ans d’expérience",
  "Les ingénieurs, classés par expérience",
  "Les 5 plus expérimentés parmi les recevables",
  "CV qui mentionne la gestion de projet",
];

function csv(items: Candidate[]) {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ["Code", "Nom", "Statut", "Formation", "Établissement", "Année", "Expérience (ans)", "Poste", "Employeur", "Pourquoi"];
  const rows = items.map((c) =>
    [c.code, c.nom, c.statutLibelle, c.formation, c.etablissement, c.annee ?? "", c.experience ?? "", c.poste, c.employeur, c.raisons.join(" | ")]
      .map(cell)
      .join(";"),
  );
  const blob = new Blob(["﻿" + [head.join(";"), ...rows].join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "selection-candidats.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Results({
  result,
  onRemove,
  busy,
}: {
  result: Result;
  onRemove: (index: number) => void;
  busy: boolean;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? result.items : result.items.slice(0, 6);
  return (
    <div className="sa-result">
      {!!result.etiquettes.length && (
        <div className="sa-chips" aria-label="Critères compris">
          {result.etiquettes.map((label, i) => (
            <span key={label + i} className="sa-chip">
              {label}
              <button
                type="button"
                aria-label={`Retirer le critère ${label}`}
                disabled={busy}
                onClick={() => onRemove(i)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      {result.remarques.map((r) => (
        <p key={r} className="sa-note">
          {r}
        </p>
      ))}
      {shown.map((c) => (
        <article key={c.id} className="sa-card">
          <header>
            <Link href={`/coordination/${c.id}`}>{c.nom}</Link>
            <span className={`sa-status s-${c.statut}`}>{c.statutLibelle}</span>
          </header>
          <p className="sa-meta">
            {[c.formation, c.etablissement, c.annee].filter(Boolean).join(" · ") || "Formation non renseignée"}
          </p>
          <p className="sa-meta">
            {[c.poste && c.employeur ? `${c.poste} chez ${c.employeur}` : c.poste || c.employeur, c.experience !== null ? `${c.experience} an${c.experience > 1 ? "s" : ""} d’expérience` : ""]
              .filter(Boolean)
              .join(" · ") || "Expérience non renseignée"}
          </p>
          {!!c.raisons.length && (
            <ul className="sa-why">
              {c.raisons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
          <footer>
            <span>{c.code}</span>
            <Link href={`/coordination/${c.id}`}>Ouvrir le dossier →</Link>
          </footer>
        </article>
      ))}
      {result.items.length > 6 && (
        <button type="button" className="cw-ghost" onClick={() => setAll(!all)}>
          {all ? "Afficher moins" : `Afficher les ${result.items.length} résultats`}
        </button>
      )}
      {!!result.items.length && (
        <div className="sa-actions">
          <button type="button" className="cw-ghost" onClick={() => csv(result.items)}>
            Télécharger la liste (CSV)
          </button>
          <button
            type="button"
            className="cw-ghost"
            onClick={() =>
              void navigator.clipboard?.writeText(
                result.items.map((c) => `${c.code} — ${c.nom}`).join("\n"),
              )
            }
          >
            Copier les noms
          </button>
        </div>
      )}
    </div>
  );
}

/** Bulle flottante de l’assistant de sélection (coordination uniquement). */
export function SelectionAssistant() {
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<Filter | null>(null);
  const [provider, setProvider] = useState<"simule" | "ollama" | null>(null);
  useEffect(() => {
    if (!open || provider) return;
    api<{ provider: "simule" | "ollama" }>("assistant/statut")
      .then((s) => setProvider(s.provider))
      .catch(() => setProvider("simule"));
  }, [open, provider]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const push = (item: Omit<ChatItem, "id">) =>
    setItems((current) => [...current, { id: chatId(), ...item }]);

  async function run(body: { message?: string; filtre?: Filter }, userText?: string) {
    if (userText) push({ role: "user", text: userText });
    setMessage("");
    setBusy(true);
    try {
      const r = await api<Result>("selection/assistant", {
        method: "POST",
        body: JSON.stringify({ ...body, precedent: filter }),
      });
      setFilter(r.filtre);
      const head = r.total
        ? `J’ai trouvé **${r.total} dossier${r.total > 1 ? "s" : ""}** sur ${r.analyses} qui correspond${r.total > 1 ? "ent" : ""} à votre demande.`
        : `Aucun dossier sur ${r.analyses} ne correspond à votre demande. Essayez d’élargir un critère.`;
      push({
        role: "assistant",
        text:
          head +
          (r.total > r.items.length ? ` Voici les ${r.items.length} premiers.` : ""),
        content: (
          <Results
            result={r}
            busy={busy}
            onRemove={(index) => {
              const next = {
                ...r.filtre,
                conditions: r.filtre.conditions.filter((_, i) => i !== index),
              };
              void run({ filtre: next }, `Retirer « ${r.etiquettes[index]} »`);
            }}
          />
        ),
      });
    } catch (e) {
      push({ role: "assistant", tone: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }
  const send = (text = message) => {
    const clean = text.trim();
    if (clean) void run({ message: clean }, clean);
  };

  return (
    <>
      {open && (
        <div
          className={"sa-panel" + (wide ? " wide" : "")}
          role="dialog"
          aria-label="Assistant de sélection"
        >
          <ChatWindow
            title="Assistant de sélection"
            status={
              provider === "ollama"
                ? "IA locale · lit votre demande, pas les dossiers"
                : "Lecture simplifiée (sans IA)"
            }
            statusTone={provider === "ollama" ? "live" : "demo"}
            items={items}
            busy={busy}
            busyHint={provider === "ollama" ? "Lecture des dossiers et des CV…" : undefined}
            empty={{
              title: "Quel profil cherchez-vous ?",
              text: "Décrivez-le comme à un collègue, même avec des fautes. Je trie les dossiers déposés de votre périmètre (formulaire, CV et lettres en PDF) et j’explique chaque résultat. Je ne prends aucune décision.",
            }}
            suggestions={items.length ? undefined : SUGGESTIONS}
            onSuggestion={send}
            value={message}
            onChange={setMessage}
            onSend={() => send()}
            placeholder="Ex. : les ingés avec plus de 5 ans d’xp chez un industriel"
            style={{ ["--cw-height" as string]: "100%" }}
            actions={
              <>
                {!!items.length && (
                  <button
                    type="button"
                    className="cw-ghost"
                    disabled={busy}
                    onClick={() => {
                      setItems([]);
                      setFilter(null);
                    }}
                  >
                    Nouvelle recherche
                  </button>
                )}
                <button
                  type="button"
                  className="cw-ghost sa-hide-mobile"
                  onClick={() => setWide(!wide)}
                  aria-label={wide ? "Réduire" : "Agrandir"}
                >
                  {wide ? "Réduire" : "Agrandir"}
                </button>
                <button
                  type="button"
                  className="cw-ghost"
                  aria-label="Fermer l’assistant"
                  onClick={() => setOpen(false)}
                >
                  ✕
                </button>
              </>
            }
            footer="L’IA ne reçoit que votre demande, jamais les dossiers. Vérifiez chaque dossier avant toute décision."
          />
        </div>
      )}
      <button
        type="button"
        className={"sa-launcher" + (open ? " open" : "")}
        aria-expanded={open}
        aria-label={open ? "Fermer l’assistant de sélection" : "Ouvrir l’assistant de sélection"}
        onClick={() => setOpen(!open)}
      >
        <span className="sa-launcher-icon">
          {open ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <Spark />
          )}
        </span>
        {!open && <span className="sa-launcher-label">Assistant de sélection</span>}
      </button>
    </>
  );
}
