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
/** Règle en vigueur : celle du responsable pédagogique, sinon la règle par défaut (1 et 1). */
export type Rule = {
  id: string | null;
  numero: number | null;
  defaut?: boolean;
  reference: string;
  etat?: string;
  auteur?: string | null;
  publie_le?: string | null;
  parametres: {
    coefficients: Record<string, number>;
    decimales: number;
    seuil?: number | null;
  };
};
export function ruleSummary(rule: Rule, exams: { id: string; libelle: string }[]) {
  return (
    exams
      .map((e) => e.libelle + " × " + grade(rule.parametres.coefficients[e.id] ?? 1, 3))
      .join(" · ") +
    " · arrondi à " +
    rule.parametres.decimales +
    " chiffre(s) après la virgule" +
    (rule.parametres.seuil !== null && rule.parametres.seuil !== undefined
      ? " · seuil d’admission : " + grade(rule.parametres.seuil, 2) + " /20"
      : " · pas de seuil d’admission")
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
          <Help text="La note finale est la moyenne de l’écrit et de l’oral, chacun avec son poids (1 et 1 par défaut). Le responsable pédagogique Executive MBA peut changer ces poids et fixer un seuil d’admission (menu « Grilles et règles »)." />
        </h2>
        {rule && (
          <p>
            <Badge tone={rule.defaut ? "wait" : "ok"}>
              {rule.defaut
                ? "Règle par défaut"
                : "Règle du responsable pédagogique · version " + rule.numero}
            </Badge>{" "}
            {ruleSummary(rule, plan.epreuves)}.
          </p>
        )}
        {canConfigure && r.data && plan.etat !== "cloturee" && (
          <details className="rule-edit">
            <summary>Modifier la règle</summary>
            <RuleForm sessionId={plan.id} onSaved={r.refresh} />
          </details>
        )}
      </section>
      <section className="panel">
        <h2 className="with-help">
          Résultats
          <Help text="La note finale se calcule toute seule dès que la note de l’écrit (évaluateur de l’épreuve écrite) et celle de l’oral (président du jury) sont validées. Un candidat marqué absent reste « en attente » : aucun zéro n’est mis automatiquement." />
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
            <Help text="Le fichier contient les résultats affichés (avec les filtres choisis). L’Excel a une colonne « Décision » modifiable (Admis / Non admis) : complétez-la puis importez le fichier dans « Décisions et courriers » plus bas. Le PDF s’imprime." />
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
                                {!x.inscrit
                                  ? "Non inscrit"
                                  : x.presence
                                    ? label(labels.presence, x.presence)
                                    : x.commission || ""}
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
                        {row.admissible !== null && (
                          <small>
                            {row.admissible ? "Seuil atteint" : "Sous le seuil"}
                          </small>
                        )}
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
        <Admissions
          plan={plan}
          rows={r.data.items}
          seuil={rule?.parametres.seuil ?? null}
        />
      )}
    </>
  );
}

type Config = {
  id: string;
  libelle: string;
  annee: string | null;
  etat: string;
  epreuves: { id: string; libelle: string; type: string }[];
  regles: (Rule & { etat: string; publie_le?: string })[];
};

/**
 * Règle de calcul d’une session (responsable pédagogique Executive MBA) :
 * poids de l’écrit et de l’oral (1 et 1 par défaut), arrondi et seuil
 * d’admission automatique (facultatif).
 */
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
  const [withSeuil, setWithSeuil] = useState<boolean | null>(null);
  if (!config.data) return <Loading {...config} />;
  const c = config.data;
  const closed = c.etat === "cloturee";
  const seuilOn =
    withSeuil ?? (active?.parametres.seuil !== null && active?.parametres.seuil !== undefined);
  return (
    <div className="rule-form">
      <Feedback {...a} />
      <div className="how-it-works">
        <strong>Comment la note finale est calculée ?</strong>
        <ol>
          <li>Écrit : la note sur 20 saisie par l’évaluateur de l’épreuve écrite.</li>
          <li>
            Oral : la somme des points de la grille (total sur 20), saisie par
            le président du jury.
          </li>
          <li>
            Note finale = moyenne de l’écrit et de l’oral avec les poids
            ci-dessous (1 et 1 par défaut), puis arrondi.
          </li>
        </ol>
        <p className="small muted">
          Une absence ou une note non validée laisse le résultat « en attente » :
          aucun zéro n’est mis automatiquement. Règles proposées, à valider par
          l’ISCAE.
        </p>
      </div>
      {!active && (
        <p className="notice">
          Cette session utilise la règle par défaut : épreuve écrite × 1,
          entretien oral × 1, deux chiffres après la virgule, sans seuil.
        </p>
      )}
      <form
        key={active?.id || "defaut"}
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void a.run(async () => {
            await send("sessions-concours/" + c.id + "/regles", "POST", {
              coefficients: Object.fromEntries(
                c.epreuves.map((x) => [x.id, Number(d.get(x.id))]),
              ),
              decimales: Number(d.get("decimales")),
              seuil: seuilOn ? Number(d.get("seuil")) : null,
            });
            await config.refresh();
            await onSaved?.();
          }, "Règle enregistrée : les résultats de la session l’utilisent maintenant.");
        }}
      >
        <div className="question-grid">
          {c.epreuves.map((x) => (
            <Field
              key={x.id}
              label={"Poids de « " + x.libelle + " »"}
              help="Combien compte cette épreuve dans la note finale. 1 et 1 : l’écrit et l’oral comptent autant. 2 et 1 : l’écrit compte deux fois plus."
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
          label="Seuil d’admission automatique"
          help="Facultatif. Les candidats dont la note finale atteint ce seuil sont proposés « Admis » : la Coordination Concours les coche d’un clic et confirme l’envoi des lettres. Sans seuil, elle choisit elle-même."
        >
          <div className="segmented">
            <label>
              <input
                type="radio"
                name="avecSeuil"
                checked={!seuilOn}
                onChange={() => setWithSeuil(false)}
              />
              Pas de seuil
            </label>
            <label>
              <input
                type="radio"
                name="avecSeuil"
                checked={seuilOn}
                onChange={() => setWithSeuil(true)}
              />
              Admission à partir d’une note
            </label>
          </div>
          {seuilOn && (
            <Field
              label="Note minimale (sur 20)"
              help="Exemple : 12 → tout candidat avec une note finale de 12/20 ou plus est proposé à l’admission."
            >
              <input
                type="number"
                name="seuil"
                required
                min="0"
                max="20"
                step="0.01"
                defaultValue={active?.parametres.seuil ?? 12}
              />
            </Field>
          )}
        </Group>
        <div className="form-actions">
          <button className="primary" disabled={a.busy || closed}>
            Enregistrer la règle
          </button>
        </div>
      </form>
      {c.regles.length > 0 && (
        <details className="history">
          <summary>Versions précédentes ({c.regles.length})</summary>
          <ul>
            {c.regles.map((r) => (
              <li key={r.id}>
                Version {r.numero} ·{" "}
                {r.etat === "publie" ? "en vigueur" : "remplacée"} ·{" "}
                {ruleSummary(r, c.epreuves)}
                {r.publie_le ? " · " + dateTime(r.publie_le) : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
