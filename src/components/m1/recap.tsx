"use client";
import { useState, type ReactNode } from "react";
import type { Application, GroupField, Question } from "@/lib/m1-types";
import {
  alertFor,
  alertsOf,
  isEmptyAnswer,
  labelFor,
  missingRequired,
  sectionsOf,
} from "@/lib/dossier";
import { problemsOf } from "@/lib/controles";
import { QuestionField } from "./questions";
import { fileSize } from "./piece-upload";

const ICONS: Record<string, ReactNode> = {
  Identité: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  Études: (
    <>
      <path d="M2 9l10-5 10 5-10 5L2 9Z" />
      <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
    </>
  ),
  Expérience: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  Projet: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  Déclarations: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3Z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  Pièces: (
    <path d="M20.5 11.5l-8.1 8.1a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" />
  ),
};
function Icon({ name }: { name: string }) {
  return (
    <span className="recap-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name] ?? (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M9 8h6M9 12h6M9 16h4" />
          </>
        )}
      </svg>
    </span>
  );
}

const longDate = (iso: string) => {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
};
const isLong = (q: Question) =>
  q.type === "texte" && (q.options.maxLength ?? 0) >= 1000;
const items = (v: unknown) =>
  Array.isArray(v)
    ? (v.filter((x) => x && typeof x === "object") as Record<string, unknown>[])
    : [];
const filled = (v: unknown) => v !== undefined && v !== null && v !== "";

/** Un élément de rubrique répétable : « **Poste** · Employeur — 2018 → en poste ». */
function GroupItem({ fields, item }: { fields: GroupField[]; item: Record<string, unknown> }) {
  const texts = fields.filter((f) => f.type === "texte" && filled(item[f.code]));
  const start = fields.find((f) => f.code === "debut");
  const end = fields.find((f) => f.code === "fin");
  const others = fields.filter(
    (f) => f.type !== "texte" && f !== start && f !== end && filled(item[f.code]),
  );
  const period =
    start && filled(item[start.code])
      ? `${item[start.code]} → ${filled(item[end?.code ?? ""]) ? item[end!.code] : (end?.siVide ?? "…")}`
      : "";
  return (
    <li>
      <span className="recap-item-main">
        {texts[0] ? <strong>{String(item[texts[0].code])}</strong> : null}
        {texts.slice(1).map((f) => (
          <span key={f.code}> · {String(item[f.code])}</span>
        ))}
      </span>
      {(period || others.length > 0) && (
        <span className="recap-item-meta">
          {[period, ...others.map((f) => String(item[f.code]))].filter(Boolean).join(" · ")}
        </span>
      )}
    </li>
  );
}

function Value({
  q,
  value,
}: {
  q: Question;
  value: unknown;
}) {
  if (q.type === "groupe") {
    const list = items(value).filter((i) => Object.values(i).some(filled));
    if (!list.length) return <span className="recap-empty">Aucune</span>;
    return (
      <ol className="recap-items">
        {list.map((item, i) => (
          <GroupItem key={i} fields={q.options.champs ?? []} item={item} />
        ))}
      </ol>
    );
  }
  if (q.type === "booleen") {
    if (value === true)
      return <strong className="recap-yes">Oui</strong>;
    if (q.obligatoire) return <span className="recap-missing">À confirmer</span>;
    return value === false ? <strong>Non</strong> : <span className="recap-empty">Non renseigné</span>;
  }
  if (isEmptyAnswer(value))
    return q.obligatoire ? (
      <span className="recap-missing">À compléter</span>
    ) : (
      <span className="recap-empty">Non renseigné</span>
    );
  if (q.type === "date") return <strong>{longDate(String(value))}</strong>;
  if (isLong(q)) return <p className="recap-long">{String(value)}</p>;
  if (q.code === "experience" || /exp[ée]rience/i.test(q.libelle))
    return (
      <strong>
        {String(value)} an{Number(value) > 1 ? "s" : ""}
      </strong>
    );
  return <strong>{String(value)}</strong>;
}

/**
 * Récapitulatif du dossier : une carte par rubrique (informations personnelles,
 * études, expérience, motivation, déclarations, pièces), avec ce qui reste à
 * compléter, les alertes et un bouton « Modifier » qui ouvre la rubrique sur place.
 */
export function Recap({
  data,
  draft,
  setDraft,
  editable,
  busy,
  onSaveSection,
  onPieces,
}: {
  data: Application;
  draft: Record<string, unknown>;
  setDraft: (update: (current: Record<string, unknown>) => Record<string, unknown>) => void;
  editable: boolean;
  busy: boolean;
  /** Enregistre les réponses de ces questions ; renvoie vrai si c’est fait. */
  onSaveSection: (codes: string[]) => Promise<boolean>;
  onPieces: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const answers = data.answers;
  const sections = sectionsOf(data.questions);
  const missingQuestions = data.questions.filter((q) => missingRequired(q, answers[q.code]));
  const requiredPieces = data.categories.filter((c) => c.obligatoire);
  const pieceOf = (id: string) => data.pieces.find((p) => p.categorie_version_id === id);
  const missingPieces = requiredPieces.filter((c) => !pieceOf(c.id));
  const total = data.questions.filter((q) => q.obligatoire).length + requiredPieces.length;
  const done = total - missingQuestions.length - missingPieces.length;
  const pct = total ? Math.round((100 * done) / total) : 100;
  const alerts = alertsOf(data.questions, answers);
  // Réponses enregistrées que le dépôt refuserait (format, dates, cohérence).
  const problems = editable ? problemsOf(data.questions, answers) : [];
  const problemOf = (code: string) => problems.find((p) => p.code === code);
  const remaining = missingQuestions.length + missingPieces.length + problems.length;

  const cancel = (questions: Question[]) => {
    setDraft((current) => {
      const next = { ...current };
      for (const q of questions)
        if (q.code in answers) next[q.code] = answers[q.code];
        else delete next[q.code];
      return next;
    });
    setEditing(null);
  };

  return (
    <div className="recap">
      <header className={"recap-head" + (remaining ? "" : " complete")}>
        <div
          className="recap-ring"
          style={{ ["--p" as string]: pct }}
          role="img"
          aria-label={`Dossier complet à ${pct} %`}
        >
          <b>{pct}&nbsp;%</b>
        </div>
        <div>
          <h3>
            {remaining
              ? `Encore ${remaining} élément${remaining > 1 ? "s" : ""} à ${problems.length ? "compléter ou corriger" : "compléter"}`
              : "Votre dossier est complet"}
          </h3>
          <p>
            {remaining
              ? "Les éléments marqués « À compléter » ou « À corriger » doivent être réglés pour déposer le dossier."
              : editable
                ? "Relisez chaque rubrique, puis confirmez le dépôt en bas de page."
                : "Toutes les rubriques et pièces obligatoires sont renseignées."}
          </p>
          {remaining > 0 && (
            <ul className="recap-todo">
              {missingQuestions.map((q) => (
                <li key={q.id}>{labelFor(q, answers)}</li>
              ))}
              {missingPieces.map((c) => (
                <li key={c.id}>Pièce : {c.libelle}</li>
              ))}
              {problems.map((p) => (
                <li key={"p-" + p.code}>
                  À corriger · {p.libelle} : {p.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {alerts.map((a) => (
        <div className="recap-alert" role="alert" key={a.code}>
          <strong>Attention</strong>
          <p>{a.message}</p>
        </div>
      ))}

      {sections.map(({ rubrique, title, questions }) => {
        const missing = questions.filter(
          (q) => missingRequired(q, answers[q.code]) || problemOf(q.code),
        ).length;
        const open = editing === rubrique;
        return (
          <section className="recap-card" key={rubrique} aria-labelledby={"recap-" + rubrique}>
            <header>
              <Icon name={rubrique} />
              <h3 id={"recap-" + rubrique}>{title}</h3>
              <span className={"recap-state" + (missing ? " todo" : "")}>
                {missing
                  ? `${missing} à ${questions.some((q) => problemOf(q.code)) ? "reprendre" : "compléter"}`
                  : "Complet"}
              </span>
              {editable && !open && (
                <button
                  type="button"
                  className="recap-edit"
                  disabled={busy || (editing !== null && !open)}
                  onClick={() => setEditing(rubrique)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
                  </svg>
                  Modifier
                </button>
              )}
            </header>
            {open ? (
              <form
                className="recap-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void onSaveSection(questions.map((q) => q.code)).then((ok) => {
                    if (ok) setEditing(null);
                  });
                }}
                noValidate
              >
                <div className="question-grid">
                  {questions.map((q) => (
                    <QuestionField
                      key={q.id}
                      question={q}
                      value={draft[q.code]}
                      answers={draft}
                      disabled={busy}
                      onChange={(v) => setDraft((current) => ({ ...current, [q.code]: v }))}
                    />
                  ))}
                </div>
                <div className="form-actions">
                  <button className="primary" disabled={busy}>
                    Enregistrer cette rubrique
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    disabled={busy}
                    onClick={() => cancel(questions)}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              <dl className="recap-grid">
                {questions.map((q) => {
                  const wide = q.type === "groupe" || isLong(q) || q.type === "booleen";
                  const alert = alertFor(q, answers[q.code]);
                  return (
                    <div key={q.id} className={wide ? "wide" : undefined}>
                      <dt>{labelFor(q, answers)}</dt>
                      <dd>
                        <Value q={q} value={answers[q.code]} />
                        {alert && <span className="recap-flag">En dessous du minimum demandé</span>}
                        {problemOf(q.code) && (
                          <span className="recap-flag">À corriger : {problemOf(q.code)!.message}</span>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </section>
        );
      })}

      <section className="recap-card" aria-labelledby="recap-pieces">
        <header>
          <Icon name="Pièces" />
          <h3 id="recap-pieces">Pièces jointes</h3>
          <span className={"recap-state" + (missingPieces.length ? " todo" : "")}>
            {missingPieces.length ? `${missingPieces.length} à joindre` : "Complet"}
          </span>
          {editable && (
            <button type="button" className="recap-edit" disabled={busy} onClick={onPieces}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Ajouter ou remplacer
            </button>
          )}
        </header>
        <ul className="recap-pieces">
          {[...data.categories]
            .sort((a, b) => Number(b.obligatoire) - Number(a.obligatoire))
            .map((c) => {
              const p = pieceOf(c.id);
              return (
                <li key={c.id} className={p ? "ok" : c.obligatoire ? "todo" : "optional"}>
                  <span className="recap-dot" aria-hidden="true" />
                  <span className="recap-piece-name">
                    <strong>{c.libelle}</strong>
                    {c.obligatoire ? " (obligatoire)" : ""}
                  </span>
                  <span className="recap-piece-state">
                    {p
                      ? `${p.nom_original} · ${fileSize(Number(p.octets))}`
                      : c.obligatoire
                        ? "À joindre"
                        : "Facultative, non jointe"}
                  </span>
                </li>
              );
            })}
        </ul>
      </section>
    </div>
  );
}
