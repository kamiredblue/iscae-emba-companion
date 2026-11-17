"use client";
import { useState } from "react";
import {
  useResource,
  Loading,
  Badge,
  dateTime,
  type Criterion,
} from "./common";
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
  historique: {
    id: string;
    date_action: string;
    action: string;
    auteur: string;
    avant: unknown;
    apres: unknown;
    motif: string | null;
  }[];
};
export function AssignmentReview({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const r = useResource<{ items: Review[] }>(
    open ? "affectations/" + id + "/evaluations" : null,
  );
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Notes et historique</summary>
      <Loading {...r} />
      {r.data?.items.map((ev) => (
        <div key={ev.id}>
          <h3>
            {ev.evaluateur} · <Badge>{ev.etat}</Badge>
          </h3>
          <p>
            {ev.grille_code} v{ev.grille_numero}
          </p>
          <dl className="answers-list">
            {ev.criteres.map((c) => (
              <div key={c.id}>
                <dt>
                  {c.libelle} · coefficient {c.coefficient}
                </dt>
                <dd>
                  {c.valeur === null ? "Non renseignée" : c.valeur} /{" "}
                  {c.note_max} (minimum {c.note_min})<br />
                  {c.commentaire || "Aucun commentaire"}
                </dd>
              </div>
            ))}
          </dl>
          {ev.historique.map((h) => (
            <details key={h.id}>
              <summary>
                {dateTime(h.date_action)} · {h.auteur} · {h.action}
              </summary>
              <p>Motif : {h.motif || "Première saisie / validation"}</p>
              <div className="m2-audit">
                <pre>{JSON.stringify(h.avant, null, 2)}</pre>
                <span>→</span>
                <pre>{JSON.stringify(h.apres, null, 2)}</pre>
              </div>
            </details>
          ))}
        </div>
      ))}
    </details>
  );
}
