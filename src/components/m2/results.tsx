"use client";
import { Fragment, useState } from "react";
import {
  useResource,
  useAction,
  Loading,
  Feedback,
  Field,
  Group,
  Help,
  Badge,
  labels,
  label,
  send,
  grade,
  dateTime,
  type Plan,
  type Exam,
} from "./common";
import type { ResultRow } from "@/server/m2-results";
import { Admissions } from "./admissions";
export type Rule = {
  id: string;
  numero: number;
  nature: string;
  reference: string;
  etat: string;
  parametres: { coefficients: Record<string, number>; decimales: number };
};
function ruleSummary(rule: Rule, exams: { id: string; libelle: string }[]) {
  return (
    exams
      .map((e) =>
        rule.parametres.coefficients[e.id] === undefined
          ? e.libelle + " : pas de poids (règle à refaire)"
          : e.libelle + " × " + grade(rule.parametres.coefficients[e.id], 3),
      )
      .join(" · ") +
    " · arrondi à " +
    rule.parametres.decimales +
    " chiffre(s) après la virgule"
  );
}

export function Results({
  plan,
  canConfigure,
}: {
  plan: Plan;
  canConfigure: boolean;
}) {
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
  const exams = plan.epreuves.filter((e) => !exam || e.id === exam);
  const exportUrl = (format: string) =>
    "/api/v1/sessions-concours/" +
    plan.id +
    "/export?" +
    params.toString() +
    "&format=" +
    format;
  const rule = r.data?.regle;
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Règle de calcul
          <Help text="La règle indique combien compte chaque épreuve dans la note finale (son « poids ») et comment arrondir." />
        </h2>
        {r.data && !rule && (
          <div className="notice">
            <strong>Il manque la règle de calcul.</strong> Sans elle, la note
            finale reste « en attente ».{" "}
            {canConfigure
              ? "Vous pouvez la créer ci-dessous."
              : "Elle est préparée par l’administration fonctionnelle (menu « Grilles et règles »)."}
          </div>
        )}
        {rule && (
          <p>
            <Badge tone={rule.nature === "fictive" ? "warn" : "ok"}>
              {label(labels.regle, rule.nature)}
            </Badge>{" "}
            Version {rule.numero} : {ruleSummary(rule, plan.epreuves)}.
            <small className="m2-muted">Référence : {rule.reference}</small>
          </p>
        )}
        {canConfigure && r.data && plan.etat !== "cloturee" && (
          <details className="rule-edit" open={!rule}>
            <summary>{rule ? "Modifier la règle" : "Créer la règle"}</summary>
            <RuleForm sessionId={plan.id} onSaved={r.refresh} />
          </details>
        )}
      </section>
      <section className="panel">
        <h2 className="with-help">
          Résultats
          <Help text="La note finale se calcule toute seule quand : les notes sont validées par les évaluateurs, la présence est indiquée et une règle de calcul existe. Sinon, la raison de l’attente est affichée." />
        </h2>
        <Feedback {...a} />
        <div className="question-grid three">
          <Field label="Épreuve" help="Affichez une seule épreuve.">
            <select value={exam} onChange={(e) => setExam(e.target.value)}>
              <option value="">Toutes</option>
              {plan.epreuves.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Jury" help="Affichez les candidats d’un seul jury.">
            <select
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
            >
              <option value="">Tous</option>
              {plan.commissions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Candidat" help="Affichez un seul candidat.">
            <select
              value={candidate}
              onChange={(e) => setCandidate(e.target.value)}
            >
              <option value="">Tous</option>
              {[
                ...new Map(
                  plan.affectations.map((x) => [x.candidature_id, x]),
                ).values(),
              ].map((x) => (
                <option key={x.candidature_id} value={x.candidature_id}>
                  {x.candidat} · {x.candidat_code}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="actions bulk-actions">
          <span className="with-help">
            <strong>Télécharger :</strong>
            <Help text="Le fichier contient les résultats affichés (avec les filtres choisis). Excel et CSV s’ouvrent dans un tableur ; le PDF s’imprime." />
          </span>
          {[
            ["xlsx", "Excel"],
            ["csv", "CSV"],
            ["pdf", "PDF"],
          ].map(([format, name]) => (
            <a key={format} className="secondary" href={exportUrl(format)}>
              {name}
            </a>
          ))}
          {plan.etat !== "cloturee" && (
            <>
              <button
                className="secondary"
                disabled={a.busy}
                onClick={() =>
                  void a.run(async () => {
                    await send(path, "POST", {});
                    await r.refresh();
                  }, "Résultats archivés : une copie datée est conservée.")
                }
              >
                Archiver les résultats
              </button>
              <Help text="Enregistre une copie datée des résultats actuels, par exemple avant de les transmettre au jury. Si une note change ensuite, l’archive n’est plus considérée comme à jour." />
            </>
          )}
        </div>
        <Loading {...r} />
        {r.data && r.data.items.length === 0 && (
          <p className="muted">Aucun candidat inscrit pour ces filtres.</p>
        )}
        {r.data && r.data.items.length > 0 && (
          <div className="table-scroll">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Candidat</th>
                  {exams.map((e: Exam) => (
                    <th key={e.id}>{e.libelle}</th>
                  ))}
                  <th>Note finale</th>
                  <th>État</th>
                </tr>
              </thead>
              <tbody>
                {r.data.items.map((row) => (
                  <Fragment key={row.candidature_id}>
                    <tr>
                      <td>
                        <strong>{row.candidat}</strong>
                        <small>{row.candidat_code}</small>
                      </td>
                      {exams.map((e) => {
                        const x = row.epreuves.find((p) => p.id === e.id);
                        return (
                          <td key={e.id}>
                            {x?.note === null || x?.note === undefined
                              ? "—"
                              : grade(x.note, 3) + " /20"}
                            {x && (
                              <small>
                                {x.presence
                                  ? label(labels.presence, x.presence)
                                  : x.commission
                                    ? "Présence non indiquée"
                                    : "Non inscrit"}
                              </small>
                            )}
                          </td>
                        );
                      })}
                      <td>
                        <strong className="final-grade">
                          {row.note === null
                            ? "—"
                            : grade(row.note, 4) + " /20"}
                        </strong>
                      </td>
                      <td>
                        <Badge tone={row.etat === "calcule" ? "ok" : "wait"}>
                          {row.etat === "calcule" ? "Calculée" : "En attente"}
                        </Badge>
                        {row.calcule_le && (
                          <small>Archivée le {dateTime(row.calcule_le)}</small>
                        )}
                      </td>
                    </tr>
                    {(row.motifs.length > 0 ||
                      row.epreuves.some((x) => x.evaluations.length)) && (
                      <tr className="detail-row">
                        <td colSpan={exams.length + 3}>
                          <details>
                            <summary>
                              {row.motifs.length
                                ? "Pourquoi en attente ? (" +
                                  row.motifs.length +
                                  ")"
                                : "Détail des notes"}
                            </summary>
                            {row.motifs.length > 0 && (
                              <ul>
                                {row.motifs.map((m, i) => (
                                  <li key={i}>{m}</li>
                                ))}
                              </ul>
                            )}
                            {row.epreuves
                              .filter((x) => !exam || x.id === exam)
                              .map((x) => (
                                <p key={x.id} className="small">
                                  <strong>{x.libelle}</strong>
                                  {x.commission
                                    ? " · " + x.commission
                                    : ""} :{" "}
                                  {x.evaluations.length
                                    ? x.evaluations
                                        .map(
                                          (v) =>
                                            v.evaluateur +
                                            " " +
                                            (v.note === null
                                              ? "(" +
                                                label(
                                                  labels.evaluation,
                                                  v.etat,
                                                ).toLowerCase() +
                                                ")"
                                              : grade(v.note, 3) + "/20"),
                                        )
                                        .join(", ")
                                    : "aucun évaluateur"}
                                </p>
                              ))}
                          </details>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {r.data && !exam && !commission && !candidate && (
        <Admissions plan={plan} rows={r.data.items} />
      )}
    </>
  );
}

type Config = {
  id: string;
  libelle: string;
  etat: string;
  epreuves: { id: string; libelle: string; type: string }[];
  regles: Rule[];
};
const PROVISIONAL = "Règle provisoire, en attente de validation par l’ISCAE";

/** Formulaire de règle de calcul (administration fonctionnelle). */
export function RuleForm({
  sessionId,
  onSaved,
}: {
  sessionId: string;
  onSaved?: () => unknown;
}) {
  const config = useResource<Config>(
    "sessions-concours/" + sessionId + "/regles",
  );
  const a = useAction();
  const active = config.data?.regles.find((r) => r.etat === "publie");
  const [nature, setNature] = useState<string>("");
  const kind = nature || active?.nature || "fictive";
  if (!config.data) return <Loading {...config} />;
  const c = config.data;
  const closed = c.etat === "cloturee";
  return (
    <div className="rule-form">
      <Feedback {...a} />
      <div className="how-it-works">
        <strong>Comment la note finale est calculée ?</strong>
        <ol>
          <li>Chaque critère est ramené sur 20.</li>
          <li>
            On fait la moyenne des critères, en tenant compte de leur poids
            (fixé dans la grille).
          </li>
          <li>On fait la moyenne des évaluateurs d’une même épreuve.</li>
          <li>
            On fait la moyenne des épreuves avec les poids ci-dessous, puis on
            arrondit.
          </li>
        </ol>
        <p className="small muted">
          Une absence ou une note non validée laisse le résultat « en attente »
          : aucun zéro n’est mis automatiquement. Ces règles restent à valider
          par l’ISCAE.
        </p>
      </div>
      {c.epreuves.length === 0 ? (
        <p className="notice">
          Cette session n’a pas encore d’épreuve : la coordination doit d’abord
          les créer (étape 1 du concours).
        </p>
      ) : (
        <form
          key={active?.id || "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            void a.run(async () => {
              await send("sessions-concours/" + c.id + "/regles", "POST", {
                nature: kind,
                reference: String(d.get("reference")),
                confirmation: d.get("confirmation") === "on",
                algorithmeCode: "moyenne_ponderee_sur20",
                coefficients: Object.fromEntries(
                  c.epreuves.map((x) => [x.id, Number(d.get(x.id))]),
                ),
                decimales: Number(d.get("decimales")),
              });
              await config.refresh();
              await onSaved?.();
            }, "Règle publiée. Les résultats utilisent maintenant cette version.");
          }}
        >
          <div className="question-grid">
            {c.epreuves.map((x) => (
              <Field
                key={x.id}
                label={"Poids de « " + x.libelle + " »"}
                help="Combien compte cette épreuve dans la note finale. Exemple : écrit 2 et oral 1 → l’écrit compte deux fois plus que l’oral."
              >
                <input
                  type="number"
                  name={x.id}
                  required
                  min="0.001"
                  max="1000"
                  step="any"
                  defaultValue={active?.parametres.coefficients[x.id] ?? 1}
                />
              </Field>
            ))}
            <Field
              label="Chiffres après la virgule"
              help="L’arrondi de la note finale. Avec 2, une note s’affiche par exemple 14,67 / 20."
            >
              <select
                name="decimales"
                defaultValue={String(active?.parametres.decimales ?? 2)}
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Group
            label="Type de règle"
            help="Provisoire : pour préparer et tester le calcul. Officielle : uniquement si l’ISCAE a validé cette règle par écrit."
          >
            <div className="segmented">
              {[
                ["fictive", "Provisoire"],
                ["officielle", "Officielle (validée par l’ISCAE)"],
              ].map(([value, name]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="nature"
                    checked={kind === value}
                    onChange={() => setNature(value)}
                  />
                  {name}
                </label>
              ))}
            </div>
          </Group>
          <Field
            label="Référence"
            help="Le document qui justifie cette règle, par exemple « Décision du comité du 12/01/2027 ». Pour une règle provisoire, le texte proposé suffit."
          >
            <input
              key={kind}
              name="reference"
              required
              minLength={5}
              maxLength={500}
              placeholder="Ex. Décision du comité pédagogique du 12/01/2027"
              defaultValue={
                active?.nature === kind
                  ? active.reference
                  : kind === "fictive"
                    ? PROVISIONAL
                    : ""
              }
            />
          </Field>
          <div className="check-row">
            <label className="m2-check">
              <input type="checkbox" name="confirmation" required />
              Je confirme que ces poids et cet arrondi correspondent à la
              référence indiquée.
            </label>
            <Help text="Cette confirmation est demandée parce que la règle détermine les notes finales des candidats." />
          </div>
          <div className="form-actions">
            <button className="primary" disabled={a.busy || closed}>
              {active ? "Publier la nouvelle version" : "Publier la règle"}
            </button>
          </div>
        </form>
      )}
      {c.regles.length > 0 && (
        <details className="history">
          <summary>Versions précédentes ({c.regles.length})</summary>
          <ul>
            {c.regles.map((r) => (
              <li key={r.id}>
                Version {r.numero} · {label(labels.regle, r.nature)} ·{" "}
                {r.etat === "publie" ? "en vigueur" : "remplacée"} ·{" "}
                {ruleSummary(r, c.epreuves)} · {r.reference}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
