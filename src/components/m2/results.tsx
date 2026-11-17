"use client";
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
  type Plan,
  type Session,
  type Exam,
} from "./common";
import type { ResultRow } from "@/server/m2-results";
type Rule = {
  id: string;
  numero: number;
  nature: string;
  reference: string;
  etat: string;
  parametres: { coefficients: Record<string, number>; decimales: number };
};
export function Results({ plan }: { plan: Plan }) {
  const [exam, setExam] = useState(""),
    [commission, setCommission] = useState(""),
    [candidate, setCandidate] = useState("");
  const params = new URLSearchParams();
  if (exam) params.set("epreuveId", exam);
  if (commission) params.set("commissionId", commission);
  if (candidate) params.set("candidatureId", candidate);
  const path =
    "sessions-concours/" + plan.id + "/resultats?" + params.toString();
  const r = useResource<{ items: ResultRow[]; regle: Rule | null }>(path),
    a = useAction();
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <h2>Suivi des résultats</h2>
        <p>
          Le calcul reste en attente si une présence, une note validée, une
          affectation ou une règle publiée manque. Une absence ne devient pas
          automatiquement un zéro. Aucune décision d’admission n’est déduite.
        </p>
        {r.data?.regle && (
          <p className="notice">
            <strong>
              {r.data.regle.nature === "fictive"
                ? "RÈGLE FICTIVE · ESSAIS UNIQUEMENT"
                : "Règle configurée comme officielle"}{" "}
              · v{r.data.regle.numero}
            </strong>
            <br />
            {r.data.regle.reference}
          </p>
        )}
        <div className="question-grid">
          <Field label="Épreuve">
            <select value={exam} onChange={(e) => setExam(e.target.value)}>
              <option value="">Toutes</option>
              {plan.epreuves.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Commission">
            <select
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
            >
              <option value="">Toutes</option>
              {plan.commissions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Candidat">
            <select
              value={candidate}
              onChange={(e) => setCandidate(e.target.value)}
            >
              <option value="">Tous</option>
              {[
                ...new Map(
                  plan.affectations.map((a) => [a.candidature_id, a]),
                ).values(),
              ].map((a) => (
                <option key={a.candidature_id} value={a.candidature_id}>
                  {a.candidat} · {a.candidat_code}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="actions">
          <button
            className="primary"
            disabled={a.busy || plan.etat === "cloturee"}
            onClick={() =>
              void a.run(async () => {
                await send(path, "POST", {});
                await r.refresh();
              }, "Calcul et motifs d’attente archivés dans un instantané traçable.")
            }
          >
            Calculer et archiver
          </button>
          {["csv", "xlsx", "pdf"].map((format) => (
            <a
              key={format}
              className="secondary"
              href={
                "/api/v1/sessions-concours/" +
                plan.id +
                "/export?" +
                params.toString() +
                "&format=" +
                format
              }
            >
              Exporter {format.toUpperCase()}
            </a>
          ))}
        </div>
      </section>
      <Loading {...r} />
      {r.data?.items.map((row) => (
        <section className="panel" key={row.candidature_id}>
          <h2>
            {row.candidat} · {row.candidat_code}
          </h2>
          <div className="actions">
            <Badge>
              {row.etat === "calcule"
                ? "Calcul disponible"
                : "Calcul en attente"}
            </Badge>
            {row.note !== null && <strong>{row.note} /20</strong>}
          </div>
          {row.motifs.length > 0 && (
            <ul>
              {row.motifs.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
          <p className="m2-muted">
            {row.calcule_le
              ? "Instantané courant archivé le " + dateTime(row.calcule_le)
              : "Les sources actuelles ne sont pas encore archivées. Les anciennes valeurs ne sont jamais réutilisées si les sources changent."}
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Épreuve</th>
                  <th>Commission / présence</th>
                  <th>Évaluations</th>
                  <th>Note selon la règle</th>
                </tr>
              </thead>
              <tbody>
                {row.epreuves
                  .filter(
                    (e) =>
                      (!exam || e.id === exam) &&
                      (!commission || e.commission_id === commission),
                  )
                  .map((e) => (
                    <tr key={e.id}>
                      <td>{e.libelle}</td>
                      <td>
                        {e.commission || "Non affecté"}
                        <br />
                        {e.presence || "Non relevée"}
                      </td>
                      <td>
                        {e.evaluations.map((v) => (
                          <div key={v.id}>
                            {v.evaluateur} · {v.etat} · {v.grille}
                            {v.note !== null
                              ? " · " + v.note.toFixed(3) + "/20"
                              : ""}
                          </div>
                        ))}
                      </td>
                      <td>
                        {e.note === null
                          ? "En attente"
                          : e.note.toFixed(3) + " /20"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
type Config = {
  id: string;
  libelle: string;
  etat: string;
  epreuves: Exam[];
  regles: Rule[];
};
function RuleForm({
  config,
  refresh,
}: {
  config: Config;
  refresh: () => Promise<unknown>;
}) {
  const a = useAction();
  const active = config.regles.find((r) => r.etat === "publie");
  return (
    <section className="panel">
      <h2>Publier une règle de calcul</h2>
      <p>
        Algorithme disponible : normaliser chaque critère sur 20 ; pondérer les
        critères ; faire la moyenne simple des évaluateurs affectés à l’épreuve
        ; pondérer les épreuves ; arrondir le résultat final au nombre de
        décimales configuré. Toute autre règle nécessite un autre algorithme
        validé.
      </p>
      <Feedback {...a} />
      <form
        key={active?.id || "new"}
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void a.run(async () => {
            await send("sessions-concours/" + config.id + "/regles", "POST", {
              nature: String(d.get("nature")),
              reference: String(d.get("reference")),
              confirmation: d.get("confirmation") === "on",
              algorithmeCode: "moyenne_ponderee_sur20",
              coefficients: Object.fromEntries(
                config.epreuves.map((e) => [e.id, Number(d.get(e.id))]),
              ),
              decimales: Number(d.get("decimales")),
            });
            await refresh();
          }, "Nouvelle règle publiée. Les anciens instantanés restent conservés.");
        }}
      >
        <div className="question-grid">
          <Field label="Nature de la règle">
            <select name="nature" defaultValue="fictive">
              <option value="fictive">Fictive · essais uniquement</option>
              <option value="officielle">
                Officielle · source et approbation requises
              </option>
            </select>
          </Field>
          <Field label="Référence de la règle et de son approbation">
            <input
              name="reference"
              required
              minLength={5}
              maxLength={500}
              defaultValue={
                active?.reference || "Essai fictif · non approuvé par ISCAE"
              }
            />
          </Field>
          <Field label="Décimales du résultat final">
            <input
              name="decimales"
              type="number"
              required
              min={0}
              max={4}
              defaultValue={active?.parametres.decimales ?? 2}
            />
          </Field>
          {config.epreuves.map((e) => (
            <Field key={e.id} label={"Coefficient de l’épreuve " + e.libelle}>
              <input
                type="number"
                name={e.id}
                required
                min="0.001"
                max="1000"
                step="any"
                defaultValue={active?.parametres.coefficients[e.id] ?? 1}
              />
            </Field>
          ))}
        </div>
        <label className="m2-check">
          <input type="checkbox" name="confirmation" required /> Je confirme que
          cet algorithme et tous ses paramètres correspondent à la référence
          indiquée. Une règle fictive sert uniquement aux essais.
        </label>
        <button
          className="primary"
          disabled={
            a.busy || !config.epreuves.length || config.etat === "cloturee"
          }
        >
          Publier une nouvelle version
        </button>
      </form>
      <h3>Versions conservées</h3>
      {config.regles.map((r) => (
        <p key={r.id}>
          v{r.numero} · {r.nature} · {r.etat} · {r.reference}
        </p>
      ))}
    </section>
  );
}
export function Rules() {
  const sessions = useResource<{ items: Session[] }>("sessions-concours");
  const [id, setId] = useState("");
  const config = useResource<Config>(
    id ? "sessions-concours/" + id + "/regles" : null,
  );
  return (
    <>
      <p className="eyebrow">ADMINISTRATION FONCTIONNELLE</p>
      <h1>Règles de calcul</h1>
      <p>
        Aucune formule officielle n’est préconfigurée. Chaque session utilise
        une règle publiée et référencée.
      </p>
      <Loading {...sessions} />
      <Field label="Session">
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Choisir une session</option>
          {sessions.data?.items.map((s) => (
            <option key={s.id} value={s.id}>
              {s.libelle} · {s.campagne}
            </option>
          ))}
        </select>
      </Field>
      <Loading {...config} />
      {config.data && config.data.id === id && (
        <RuleForm config={config.data} refresh={config.refresh} />
      )}
    </>
  );
}
