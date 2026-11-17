"use client";
import Link from "next/link";
import { useState } from "react";
import {
  useResource,
  useAction,
  Loading,
  Feedback,
  Field,
  Badge,
  send,
  dateTime,
  type Criterion,
} from "./common";
type Evaluation = {
  id: string;
  revision: number;
  etat: string;
  candidat: string;
  candidat_code: string;
  candidature_id: string;
  session: string;
  epreuve: string;
  commission: string;
  lieu: string;
  debut: string;
  fin: string;
  grille: string;
  grille_code: string;
  grille_numero: number;
  validee_le: string | null;
  criteres: Criterion[];
  notes: { critere_id: string; valeur: string | null; commentaire: string }[];
  historique: {
    id: string;
    action: string;
    date_action: string;
    auteur: string;
    motif: string | null;
    avant: unknown;
    apres: unknown;
  }[];
};
export function Evaluations() {
  const [q, setQ] = useState(""),
    [etat, setEtat] = useState("");
  const r = useResource<{ items: Evaluation[] }>(
    "evaluations?q=" + encodeURIComponent(q) + "&etat=" + etat,
  );
  return (
    <>
      <p className="eyebrow">ESPACE ÉVALUATEUR</p>
      <h1>Mes évaluations</h1>
      <p>
        Seules les affectations qui vous sont désignées sont accessibles. Les
        pièces privées M1 ne sont pas partagées dans cet espace.
      </p>
      <div className="filter-bar">
        <Field label="Candidat ou session">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={100}
          />
        </Field>
        <Field label="État">
          <select value={etat} onChange={(e) => setEtat(e.target.value)}>
            <option value="">Tous</option>
            <option value="brouillon">Brouillons</option>
            <option value="validee">Validées</option>
          </select>
        </Field>
      </div>
      <Loading {...r} />
      <section className="panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Session / épreuve</th>
                <th>Créneau</th>
                <th>Grille</th>
                <th>État</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((e) => (
                <tr key={e.id}>
                  <td>
                    {e.candidat}
                    <small className="m2-muted">{e.candidat_code}</small>
                  </td>
                  <td>
                    {e.session}
                    <br />
                    {e.epreuve}
                  </td>
                  <td>
                    {dateTime(e.debut)}
                    <br />
                    {e.lieu} · {e.commission}
                  </td>
                  <td>
                    {e.grille_code} v{e.grille_numero}
                  </td>
                  <td>
                    <Badge>{e.etat}</Badge>
                  </td>
                  <td>
                    <Link href={"/evaluations/" + e.id}>
                      Ouvrir l’évaluation
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {r.data?.items.length === 0 && <p>Aucune évaluation affectée.</p>}
        </div>
      </section>
    </>
  );
}
function EvaluationForm({
  evaluation: e,
  refresh,
}: {
  evaluation: Evaluation;
  refresh: () => Promise<unknown>;
}) {
  const a = useAction();
  const [notes, setNotes] = useState(
    e.criteres.map((c) => {
      const n = e.notes.find((n) => n.critere_id === c.id);
      return {
        critereId: c.id,
        valeur: n?.valeur == null ? "" : String(n.valeur),
        commentaire: n?.commentaire || "",
      };
    }),
  );
  const [motif, setMotif] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [dirty, setDirty] = useState(false);
  const locked = e.etat === "validee";
  const update = (i: number, key: "valeur" | "commentaire", value: string) => {
    setDirty(true);
    setNotes((old) =>
      old.map((n, index) => (index === i ? { ...n, [key]: value } : n)),
    );
  };
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <div className="actions">
          <Badge>{locked ? "Validée · verrouillée" : "Brouillon"}</Badge>
          {e.validee_le && <span>{dateTime(e.validee_le)}</span>}
        </div>
        <p>
          {e.candidat} · {e.candidat_code}
          <br />
          {e.epreuve} · {e.session}
          <br />
          {dateTime(e.debut)} · {e.lieu} · {e.commission}
          <br />
          Grille : {e.grille_code} v{e.grille_numero} · {e.grille}
        </p>
        <p className="m2-muted">Dossier M1 : {e.candidature_id}</p>
      </section>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void a.run(async () => {
            await send("evaluations/" + e.id, "PATCH", {
              revision: e.revision,
              motif,
              notes: notes.map((n) => ({
                ...n,
                valeur: n.valeur === "" ? null : Number(n.valeur),
              })),
            });
            await refresh();
            setDirty(false);
          }, "Brouillon enregistré. Vous pouvez reprendre après reconnexion.");
        }}
      >
        <section className="panel">
          <h2>Notes par critère</h2>
          {e.criteres.map((c, i) => (
            <fieldset key={c.id} className="m2-criterion" disabled={locked}>
              <legend>
                {c.libelle} · coefficient {c.coefficient}
              </legend>
              <Field label={"Note de " + c.note_min + " à " + c.note_max}>
                <input
                  aria-label={"Note " + c.libelle}
                  type="number"
                  step="any"
                  min={c.note_min}
                  max={c.note_max}
                  value={notes[i].valeur}
                  onChange={(event) => update(i, "valeur", event.target.value)}
                />
              </Field>
              <Field
                label={
                  "Commentaire" +
                  (c.commentaire_requis ? " (obligatoire à la validation)" : "")
                }
              >
                <textarea
                  maxLength={4000}
                  value={notes[i].commentaire}
                  onChange={(event) =>
                    update(i, "commentaire", event.target.value)
                  }
                />
              </Field>
            </fieldset>
          ))}
          {!locked && (
            <>
              <Field label="Motif de correction (obligatoire pour modifier une valeur déjà enregistrée)">
                <textarea
                  value={motif}
                  maxLength={2000}
                  onChange={(event) => setMotif(event.target.value)}
                />
              </Field>
              <button className="primary" disabled={a.busy}>
                Enregistrer le brouillon
              </button>
            </>
          )}
          {locked && (
            <p>
              Les notes sont verrouillées. La procédure officielle de correction
              après validation reste à valider par l’ISCAE.
            </p>
          )}
        </section>
      </form>
      {!locked && (
        <section className="panel">
          <h2>Valider l’évaluation</h2>
          <p>
            Enregistrez le brouillon avant validation. Toutes les notes et les
            commentaires configurés obligatoires doivent être présents.
          </p>
          <label className="m2-check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />{" "}
            Je confirme les notes enregistrées et leur verrouillage.
          </label>
          <button
            className="primary"
            disabled={!confirmed || dirty || a.busy}
            onClick={() =>
              void a.run(async () => {
                await send("evaluations/" + e.id + "/validation", "POST", {
                  revision: e.revision,
                });
                await refresh();
              }, "Évaluation validée et verrouillée.")
            }
          >
            Valider définitivement
          </button>
          {dirty && (
            <p>Enregistrez vos changements pour activer la validation.</p>
          )}
        </section>
      )}
      <section className="panel">
        <h2>Historique des modifications</h2>
        {e.historique.map((h) => (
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
      </section>
    </>
  );
}
export function EvaluationDetail({ id }: { id: string }) {
  const r = useResource<Evaluation>("evaluations/" + id);
  return (
    <>
      <Link href="/evaluations">← Mes évaluations</Link>
      <h1>Évaluation</h1>
      <Loading {...r} />
      {r.data && (
        <EvaluationForm
          key={id + ":" + r.data.revision}
          evaluation={r.data}
          refresh={r.refresh}
        />
      )}
    </>
  );
}
