"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  useResource,
  useAction,
  Loading,
  Feedback,
  Field,
  Help,
  Badge,
  labels,
  label,
  send,
  grade,
  dateTime,
  slotWhen,
  time,
  type Criterion,
} from "./common";
import { History, type HistoryItem } from "./review";
type Evaluation = {
  id: string;
  revision: number;
  etat: string;
  candidat: string;
  candidat_code: string;
  candidature_id: string;
  session: string;
  epreuve: string;
  /** « ecrit » (une note sur 20) ou « oral » (grille en points). */
  type: string;
  commission: string | null;
  points?: string | number | null;
  lieu: string;
  debut: string;
  fin: string;
  grille: string;
  grille_code: string;
  grille_numero: number;
  validee_le: string | null;
  criteres: Criterion[];
  notes: { critere_id: string; valeur: string | null; commentaire: string }[];
  historique: HistoryItem[];
};

export function EvaluationsPage({ initialId }: { initialId?: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState(initialId || "");
  const open = (id: string) => {
    setSelected(id);
    router.replace(id ? "/evaluations?id=" + id : "/evaluations", {
      scroll: false,
    });
    window.scrollTo({ top: 0 });
  };
  return selected ? (
    <EvaluationDetail key={selected} id={selected} back={() => open("")} />
  ) : (
    <EvaluationList onOpen={open} />
  );
}

/** « samedi 16 janv. 2027 · 09:00 – 12:00 » pour l’écrit, « … · passage à 10:30 » pour l’oral. */
const when = (e: { type: string; debut: string; fin: string }) =>
  e.type === "oral"
    ? slotWhen(e.debut, e.fin).split(" · ")[0] + " · passage à " + time(e.debut)
    : slotWhen(e.debut, e.fin);

function EvaluationList({ onOpen }: { onOpen: (id: string) => void }) {
  const [q, setQ] = useState(""),
    [etat, setEtat] = useState("");
  const r = useResource<{ items: Evaluation[] }>(
    "evaluations?q=" + encodeURIComponent(q) + "&etat=" + etat,
  );
  const items = r.data?.items || [];
  return (
    <>
      <p className="eyebrow">NOTES DU CONCOURS</p>
      <h1>Mes notes à saisir</h1>
      <ol className="mini-steps lead-steps">
        <li>
          Cliquez sur « Noter » à côté d’un candidat (épreuve écrite : une note
          sur 20 ; entretien oral : les points de la grille, total sur 20).
        </li>
        <li>
          Saisissez les notes et enregistrez : vous pouvez revenir plus tard.
        </li>
        <li>
          Quand tout est prêt, validez : les notes sont alors verrouillées.
        </li>
      </ol>
      <section className="panel">
        <div className="filter-bar">
          <Field
            label="Rechercher"
            help="Tapez le nom d’un candidat ou d’une session pour filtrer la liste."
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              maxLength={100}
              placeholder="Nom du candidat ou de la session"
            />
          </Field>
          <Field
            label="Afficher"
            help="« À terminer » : notes pas encore validées. « Validées » : notes verrouillées, en lecture seule."
          >
            <select value={etat} onChange={(e) => setEtat(e.target.value)}>
              <option value="">Tout</option>
              <option value="brouillon">À terminer</option>
              <option value="validee">Validées</option>
            </select>
          </Field>
        </div>
        <Loading loading={r.loading && !r.data} error={r.error} />
        {r.data && items.length === 0 && (
          <p className="muted empty-state">
            {q || etat
              ? "Aucune évaluation ne correspond à ces filtres."
              : "Aucun candidat ne vous est confié pour l’instant. Si vous présidez un jury, vos candidats apparaîtront quand la Coordination Concours aura planifié l’oral ; si vous corrigez l’écrit, quand elle aura inscrit les candidats."}
          </p>
        )}
        {items.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Candidat</th>
                  <th>Épreuve</th>
                  <th>Quand et où</th>
                  <th>État</th>
                  <th>
                    <span className="visually-hidden">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.candidat}</strong>
                      <small>{e.candidat_code}</small>
                    </td>
                    <td>
                      {e.epreuve}
                      <small>{e.session}</small>
                    </td>
                    <td>
                      {when(e)}
                      <small>
                        {e.lieu}
                        {e.commission ? " · " + e.commission : ""}
                      </small>
                    </td>
                    <td>
                      <Badge tone={e.etat === "validee" ? "ok" : "wait"}>
                        {label(labels.evaluation, e.etat)}
                      </Badge>
                    </td>
                    <td>
                      <button
                        className={
                          e.etat === "validee" ? "secondary" : "primary"
                        }
                        onClick={() => onOpen(e.id)}
                      >
                        {e.etat === "validee" ? "Voir" : "Noter"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function EvaluationDetail({ id, back }: { id: string; back: () => void }) {
  const r = useResource<Evaluation>("evaluations/" + id);
  // Les messages vivent ici : le formulaire est recréé à chaque nouvelle révision.
  const saving = useAction(),
    validating = useAction();
  return (
    <>
      <button className="back-link text-button" onClick={back}>
        ← Retour à ma liste
      </button>
      <p className="eyebrow">
        {r.data?.type === "ecrit" ? "ÉPREUVE ÉCRITE" : "ENTRETIEN ORAL"}
      </p>
      <h1>{r.data ? "Noter " + r.data.candidat : "Évaluation"}</h1>
      <Loading loading={r.loading && !r.data} error={r.error} />
      {r.data && (
        <EvaluationForm
          key={id + ":" + r.data.revision}
          evaluation={r.data}
          refresh={r.refresh}
          back={back}
          saving={saving}
          validating={validating}
        />
      )}
    </>
  );
}

const num = (v: string | null) => (v === "" || v === null ? null : Number(v));
function EvaluationForm({
  evaluation: e,
  refresh,
  back,
  saving: a,
  validating: v,
}: {
  evaluation: Evaluation;
  refresh: () => Promise<unknown>;
  back: () => void;
  saving: ReturnType<typeof useAction>;
  validating: ReturnType<typeof useAction>;
}) {
  const saved = (critereId: string) =>
    e.notes.find((n) => n.critere_id === critereId);
  const [notes, setNotes] = useState(
    e.criteres.map((c) => {
      const n = saved(c.id);
      return {
        critereId: c.id,
        valeur: n?.valeur == null ? "" : String(Number(n.valeur)),
        commentaire: n?.commentaire || "",
      };
    }),
  );
  const [motif, setMotif] = useState(""),
    [confirmed, setConfirmed] = useState(false);
  const locked = e.etat === "validee";
  const changed = (n: (typeof notes)[number]) => {
    const before = saved(n.critereId);
    return (
      num(before?.valeur ?? null) !== num(n.valeur) ||
      (before?.commentaire || "") !== n.commentaire
    );
  };
  const dirty = notes.some(changed);
  // Corriger une valeur déjà enregistrée : une raison peut être donnée (facultative).
  const needsReason = notes.some((n) => {
    const before = saved(n.critereId);
    return (
      before &&
      (before.valeur !== null || before.commentaire.trim()) &&
      changed(n)
    );
  });
  const filled = notes.filter((n) => n.valeur !== "").length;
  const written = e.type === "ecrit";
  // Total des points saisis (oral : la note est la somme des points de la grille).
  const total = notes.reduce((t, n) => t + (n.valeur === "" ? 0 : Number(n.valeur) || 0), 0);
  const scale = e.criteres.reduce((t, c) => t + Number(c.note_max) - Number(c.note_min), 0);
  const update = (i: number, key: "valeur" | "commentaire", value: string) =>
    setNotes((old) =>
      old.map((n, index) => (index === i ? { ...n, [key]: value } : n)),
    );
  async function save() {
    return send<{ revision: number }>("evaluations/" + e.id, "PATCH", {
      revision: e.revision,
      motif,
      notes: notes.map((n) => ({ ...n, valeur: num(n.valeur) })),
    });
  }
  return (
    <>
      <section className="panel eval-summary">
        <div>
          <h2>{e.candidat}</h2>
          <p className="muted">{e.candidat_code}</p>
        </div>
        <dl className="facts">
          <div>
            <dt>Épreuve</dt>
            <dd>
              {e.epreuve} · {e.session}
            </dd>
          </div>
          <div>
            <dt>Quand et où</dt>
            <dd>
              {when(e)} · {e.lieu}
              {e.commission ? " · " + e.commission : ""}
            </dd>
          </div>
          {!written && (
            <div>
              <dt>Grille</dt>
              <dd>
                {e.grille} (version {e.grille_numero})
              </dd>
            </div>
          )}
          <div>
            <dt>État</dt>
            <dd>
              <Badge tone={locked ? "ok" : "wait"}>
                {locked
                  ? "Validée le " + dateTime(e.validee_le!)
                  : filled +
                    " note(s) sur " +
                    e.criteres.length +
                    " remplie(s)"}
              </Badge>
            </dd>
          </div>
        </dl>
      </section>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void a.run(async () => {
            await save();
            await refresh();
          }, "Notes enregistrées. Vous pouvez revenir plus tard pour terminer.");
        }}
      >
        <section className="panel">
          <h2 className="with-help">
            {written ? "Note de l’épreuve écrite" : "Points de la grille"}
            <Help
              text={
                written
                  ? "Une seule note sur 20 pour la copie. Les demi-points et les décimales sont acceptés (ex. 14,5)."
                  : "Donnez des points pour chaque critère, entre 0 et le maximum indiqué. La note de l’oral est la somme des points (sur 20)."
              }
            />
          </h2>
          {e.criteres.map((c, i) => (
            <fieldset key={c.id} className="m2-criterion" disabled={locked}>
              <legend>
                {written ? "Note sur 20" : c.libelle + " (sur " + grade(Number(c.note_max) - Number(c.note_min)) + " points)"}
                {Number(c.coefficient) !== 1 && (
                  <small className="m2-muted inline">
                    {" "}
                    · poids {grade(Number(c.coefficient))}
                  </small>
                )}
              </legend>
              <div className="note-grid">
                <Field
                  label={
                    (written ? "Note" : "Points") +
                    " (de " +
                    grade(Number(c.note_min)) +
                    " à " +
                    grade(Number(c.note_max)) +
                    ")"
                  }
                  help={
                    "Écrivez un nombre entre " +
                    grade(Number(c.note_min)) +
                    " et " +
                    grade(Number(c.note_max)) +
                    ". Les décimales sont acceptées (ex. 14,5)."
                  }
                >
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={c.note_min}
                    max={c.note_max}
                    value={notes[i].valeur}
                    onChange={(event) =>
                      update(i, "valeur", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label={
                    "Commentaire (facultatif" +
                    (c.commentaire_requis ? ", conseillé)" : ")")
                  }
                  help={
                    c.commentaire_requis
                      ? "Facultatif mais conseillé pour ce critère : quelques mots qui justifient la note."
                      : "Facultatif : une remarque utile pour la coordination."
                  }
                >
                  <textarea
                    maxLength={4000}
                    rows={2}
                    value={notes[i].commentaire}
                    onChange={(event) =>
                      update(i, "commentaire", event.target.value)
                    }
                  />
                </Field>
              </div>
            </fieldset>
          ))}
          {!written && (
            <p className="grid-total ok" role="status">
              Note de l’oral : <strong>{grade(total, 2)} / {grade(scale)}</strong>
              {filled < e.criteres.length ? " (incomplète)" : ""}
            </p>
          )}
          {!locked && needsReason && (
            <Field
              label="Raison de la modification (facultatif)"
              help="Une note ou un commentaire déjà enregistré a changé. Si vous indiquez une raison, elle est gardée dans l’historique avec l’ancienne et la nouvelle valeur."
            >
              <textarea
                value={motif}
                maxLength={2000}
                rows={2}
                placeholder="Ex. erreur de saisie"
                onChange={(event) => setMotif(event.target.value)}
              />
            </Field>
          )}
          <Feedback {...a} />
          {!locked && (
            <div className="form-actions">
              <button className="secondary" disabled={a.busy || !dirty}>
                Enregistrer (je termine plus tard)
              </button>
            </div>
          )}
          {locked && <Feedback {...v} />}
          {locked && (
            <p className="notice">
              Ces notes sont validées et verrouillées. La procédure de
              correction après validation reste à définir avec l’ISCAE.
            </p>
          )}
        </section>
      </form>
      {!locked && (
        <section className="panel validate-panel">
          <h2 className="with-help">
            Valider l’évaluation
            <Help text="Valider envoie vos notes à la coordination et les verrouille : vous ne pourrez plus les modifier. Les modifications non enregistrées sont enregistrées automatiquement avant." />
          </h2>
          <label className="m2-check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            J’ai vérifié mes notes. Je comprends qu’elles ne pourront plus être
            modifiées.
          </label>
          <Feedback {...v} />
          <div className="form-actions">
            <button
              className="primary"
              disabled={
                !confirmed || v.busy || a.busy
              }
              onClick={() =>
                void v.run(async () => {
                  const revision = dirty ? (await save()).revision : e.revision;
                  await send("evaluations/" + e.id + "/validation", "POST", {
                    revision,
                  });
                  await refresh();
                }, "Évaluation validée et verrouillée. Merci !")
              }
            >
              Valider définitivement
            </button>
            {filled < e.criteres.length && (
              <small className="m2-muted inline">
                Il manque encore {e.criteres.length - filled} note(s).
              </small>
            )}
          </div>
        </section>
      )}
      {locked && (
        <button className="secondary" onClick={back}>
          ← Revenir à ma liste
        </button>
      )}
      <History items={e.historique} criteria={e.criteres} />
    </>
  );
}
