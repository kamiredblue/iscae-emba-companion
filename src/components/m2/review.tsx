"use client";
import { useState } from "react";
import {
  useResource,
  Loading,
  Badge,
  labels,
  label,
  grade,
  dateTime,
  type Criterion,
} from "./common";
export type HistoryItem = {
  id: string;
  date_action: string;
  action: string;
  auteur: string;
  avant: unknown;
  apres: unknown;
  motif: string | null;
};
type Review = {
  id: string;
  etat: string;
  evaluateur: string;
  grille_code: string;
  grille_numero: number;
  criteres: (Criterion & {
    valeur: number | null;
    commentaire: string | null;
  })[];
  historique: HistoryItem[];
};
type NoteTrace = {
  critere_id?: string;
  valeur?: number | string | null;
  commentaire?: string;
} | null;

/** Historique des notes en phrases simples (auteur, date, ancienne → nouvelle valeur, motif). */
export function History({
  items,
  criteria,
}: {
  items: HistoryItem[];
  criteria: { id: string; libelle: string }[];
}) {
  if (!items.length) return null;
  const value = (n: NoteTrace) =>
    n?.valeur === null || n?.valeur === undefined
      ? "vide"
      : grade(Number(n.valeur), 3);
  return (
    <details className="history">
      <summary>Historique des modifications ({items.length})</summary>
      <ul>
        {items.map((h) => {
          const before = h.avant as NoteTrace,
            after = h.apres as NoteTrace;
          const name =
            criteria.find(
              (c) => c.id === (after?.critere_id || before?.critere_id),
            )?.libelle || "critère";
          let text = h.action;
          if (h.action === "note_enregistree") {
            const parts: string[] = [];
            const num = (n: NoteTrace) =>
              n?.valeur === null || n?.valeur === undefined
                ? null
                : Number(n.valeur);
            if (!before || num(before) !== num(after))
              parts.push(
                "note « " +
                  name +
                  " » : " +
                  (before ? value(before) + " → " : "") +
                  value(after),
              );
            if ((before?.commentaire || "") !== (after?.commentaire || ""))
              parts.push("commentaire « " + name + " » modifié");
            text = parts.join(" · ") || "note « " + name + " » enregistrée";
          } else if (h.action === "evaluation_validee")
            text = "Évaluation validée et verrouillée";
          return (
            <li key={h.id}>
              <span className="m2-muted inline">
                {dateTime(h.date_action)} · {h.auteur}
              </span>{" "}
              — {text}
              {h.motif && <em> (raison : {h.motif})</em>}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/** Notes et historique d’une inscription, en lecture seule pour la coordination. */
export function AssignmentReview({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const r = useResource<{ items: Review[] }>(
    open ? "affectations/" + id + "/evaluations" : null,
  );
  return (
    <details className="review" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Voir les notes</summary>
      <Loading {...r} />
      {r.data?.items.length === 0 && (
        <p className="muted small">Aucun évaluateur désigné.</p>
      )}
      {r.data?.items.map((ev) => (
        <div key={ev.id} className="review-block">
          <p>
            <strong>{ev.evaluateur}</strong>{" "}
            <Badge tone={ev.etat === "validee" ? "ok" : "wait"}>
              {label(labels.evaluation, ev.etat)}
            </Badge>
          </p>
          <table className="mini">
            <tbody>
              {ev.criteres.map((c) => (
                <tr key={c.id}>
                  <td>{c.libelle}</td>
                  <td>
                    {c.valeur === null ? "—" : grade(Number(c.valeur), 3)} /{" "}
                    {grade(Number(c.note_max))}
                  </td>
                  <td>{c.commentaire || ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <History items={ev.historique} criteria={ev.criteres} />
        </div>
      ))}
    </details>
  );
}
