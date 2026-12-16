"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useActor } from "../m1/shell";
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
  fd,
  val,
  dateTime,
  slotWhen,
  time,
  dayLabel,
  fromCasablanca,
  toCasablanca,
  runEach,
  grade,
  type Session,
  type Plan,
  type Options,
  type Commission,
  type Slot,
  type Assignment,
  type Candidate,
} from "./common";
import { Results } from "./results";
import { profileOf, statsOf, type JuryStats } from "@/lib/repartition";
import { gapsBetween } from "@/lib/passages";

const STEPS = [
  { title: "Présélection", hint: "Prévenir les candidats retenus" },
  { title: "Épreuve écrite", hint: "Horaire et convocations" },
  { title: "Présences à l’écrit", hint: "Le jour de l’écrit (facultatif)" },
  { title: "Jurys", hint: "Équipes et répartition" },
  { title: "Entretien oral", hint: "Passages et convocations" },
  { title: "Présences à l’oral", hint: "Le jour de l’oral (facultatif)" },
  { title: "Notes et résultats", hint: "Admissions et courriers" },
];
/** Numéros des étapes (index dans STEPS). */
const STEP = { preselection: 0, ecrit: 1, presenceEcrit: 2, jurys: 3, oral: 4, presenceOral: 5, resultats: 6 };

/** Une convocation est « partie » dès que l’envoi a été traité (envoyé, simulé, adresse d’essai…). */
const sent = (x: Assignment) =>
  !!x.convocations[0]?.envoi && x.convocations[0].envoi !== "a_traiter";

/** Avancement calculé à partir des données de la session : rien à cocher à la main. */
function progress(p: Plan) {
  const written = p.affectations.filter((a) => a.type === "ecrit");
  const oral = p.affectations.filter((a) => a.type === "oral");
  const preselected = p.candidats.filter(
    (c) => c.preselection && c.preselection.etat !== "a_traiter",
  ).length;
  const writtenIds = new Set(written.map((a) => a.candidature_id));
  const oralIds = new Set(oral.map((a) => a.candidature_id));
  const evaluations = p.affectations.flatMap((a) => a.evaluations);
  const validated = evaluations.filter((e) => e.etat === "validee").length;
  const noJury = p.candidats.filter((c) => !c.commission_id).length;
  const noPresident = p.commissions.find((j) => !j.president_id);
  const done = [
    p.candidats.length > 0 && preselected === p.candidats.length,
    p.candidats.length > 0 &&
      p.candidats.every((c) => writtenIds.has(c.id)) &&
      written.every(sent),
    written.length > 0 && written.every((a) => a.presence),
    p.commissions.length > 0 && noJury === 0 && !noPresident,
    p.candidats.length > 0 &&
      p.candidats.every((c) => oralIds.has(c.id)) &&
      oral.every(sent),
    oral.length > 0 && oral.every((a) => a.presence),
    oral.length > 0 && evaluations.length > 0 && validated === evaluations.length,
  ];
  // Les présences sont facultatives : elles ne bloquent pas la suite.
  const next =
    [STEP.preselection, STEP.ecrit, STEP.jurys, STEP.oral, STEP.resultats].find((i) => !done[i]) ??
    STEP.resultats;
  const todo = [
    p.candidats.length
      ? "Envoyez la lettre de présélection aux " +
        (p.candidats.length - preselected) +
        " candidat(s) retenu(s) qui ne l’ont pas encore reçue."
      : "Aucun dossier n’est encore recevable dans cette session. Ouvrez « Candidatures » pour déclarer les dossiers retenus.",
    !p.creneaux.some((c) => c.type === "ecrit")
      ? "Indiquez le jour, l’heure, la salle et l’évaluateur de l’épreuve écrite."
      : p.candidats.some((c) => !writtenIds.has(c.id))
        ? "Inscrivez les candidats présélectionnés à l’épreuve écrite."
        : "Créez et envoyez les convocations à l’épreuve écrite.",
    "",
    !p.commissions.length
      ? "Indiquez le nombre de jurys : le site propose une répartition équilibrée des candidats."
      : noPresident
        ? "Choisissez le président de « " + noPresident.libelle + " » : c’est lui qui saisit les notes."
        : noJury + " candidat(s) n’ont pas encore de jury.",
    p.candidats.some((c) => !oralIds.has(c.id))
      ? "Planifiez l’oral de chaque jury (jour, heure, salle) : chaque candidat reçoit une heure de passage."
      : "Créez et envoyez les convocations à l’entretien oral.",
    "",
    evaluations.length
      ? "Notes validées : " +
        validated +
        " sur " +
        evaluations.length +
        ". Les résultats se complètent au fur et à mesure."
      : "Les notes apparaîtront ici dès que les évaluateurs les auront saisies.",
  ][next];
  return { done, next, todo };
}

type Ctx = {
  plan: Plan;
  options: Options;
  refresh: () => Promise<unknown>;
  closed: boolean;
  canConfigure: boolean;
  go: (step: number) => void;
};

/* -------------------------------------------------------------------------- */
/*                          Page « Concours » (sessions)                       */
/* -------------------------------------------------------------------------- */

const sessionName = (s: { annee: string | null; libelle: string }) =>
  s.annee ? "Session " + s.annee : s.libelle;

export function ConcoursPage({ initialSession }: { initialSession?: string }) {
  const actor = useActor();
  const router = useRouter();
  const allowed = actor.roles.includes("coordination");
  const sessions = useResource<{ items: Session[] }>(
    allowed ? "sessions-concours" : null,
  );
  const options = useResource<Options>(allowed ? "concours/options" : null);
  const [chosen, setChosen] = useState(initialSession || "");
  const [creating, setCreating] = useState(false);
  const items = sessions.data?.items || [];
  const current = items.find((s) => s.id === chosen)?.id || items[0]?.id || "";
  const choose = (id: string) => {
    setChosen(id);
    setCreating(false);
    router.replace("/concours?session=" + id, { scroll: false });
  };
  return (
    <>
      <p className="eyebrow">COORDINATION CONCOURS</p>
      <h1>Concours d’entrée</h1>
      <p className="lead">
        Une session = une année universitaire. Suivez les étapes dans l’ordre :
        présélection, épreuve écrite, jurys, entretien oral, puis résultats (les
        présences se notent après chaque épreuve, si vous le souhaitez). Le
        cadre jaune indique toujours la prochaine chose à faire. Touchez les{" "}
        <span className="help-inline">?</span> pour une explication.
      </p>
      {!allowed && (
        <p className="error">Cet espace est réservé à la Coordination Concours.</p>
      )}
      <Loading
        loading={sessions.loading && !sessions.data}
        error={sessions.error || options.error}
      />
      {sessions.data && options.data && (
        <>
          {items.length > 0 && (
            <div className="session-picker">
              <Field
                label="Session"
                help="Choisissez l’année universitaire à organiser. Seuls les candidats de cette session apparaissent."
              >
                <select value={current} onChange={(e) => choose(e.target.value)}>
                  {items.map((s) => (
                    <option key={s.id} value={s.id}>
                      {sessionName(s)} ·{" "}
                      {s.ouverte ? "candidatures ouvertes" : "candidatures fermées"} ·{" "}
                      {s.candidats ?? 0} dossier(s)
                    </option>
                  ))}
                </select>
              </Field>
              <button
                className="secondary"
                onClick={() => setCreating((v) => !v)}
              >
                {creating ? "Annuler" : "+ Nouvelle session"}
              </button>
            </div>
          )}
          {(creating || items.length === 0) && (
            <NewYear
              sessions={items}
              first={items.length === 0}
              onCreated={async (id) => {
                await sessions.refresh();
                choose(id);
              }}
            />
          )}
          {current && !creating && (
            <SessionWorkspace
              key={current}
              id={current}
              summary={items.find((s) => s.id === current)!}
              options={options.data}
              onChanged={sessions.refresh}
              canConfigure={actor.roles.includes("admin_fonctionnel")}
            />
          )}
        </>
      )}
    </>
  );
}

/** Année universitaire suivant la plus récente : « 2027/2028 ». */
function nextYear(items: Session[]) {
  const years = items
    .map((s) => Number(s.annee?.slice(0, 4)))
    .filter((n) => Number.isFinite(n) && n > 0);
  const start = years.length ? Math.max(...years) + 1 : new Date().getFullYear();
  return start + "/" + (start + 1);
}

function NewYear({
  sessions,
  first,
  onCreated,
}: {
  sessions: Session[];
  first: boolean;
  onCreated: (id: string) => Promise<void>;
}) {
  const a = useAction();
  return (
    <section className="panel">
      <h2>{first ? "Commencez par créer une session" : "Nouvelle session"}</h2>
      <p className="muted">
        Une session correspond à une année universitaire : ses candidatures, son
        épreuve écrite et son entretien oral. Le formulaire de candidature de la
        session précédente est repris automatiquement.
      </p>
      <Feedback {...a} />
      <form
        className="question-grid"
        onSubmit={(e) => {
          e.preventDefault();
          const d = fd(e.currentTarget);
          void a.run(async () => {
            const s = await send<{ id: string }>("sessions-concours", "POST", {
              annee: val(d, "annee"),
              ouverte: d.get("ouverte") === "on",
            });
            await onCreated(s.id);
          }, "Session créée.");
        }}
      >
        <Field
          label="Année universitaire"
          help="Les deux années qui se suivent, par exemple 2027/2028."
        >
          <input
            name="annee"
            required
            maxLength={11}
            defaultValue={nextYear(sessions)}
            placeholder="2027/2028"
          />
        </Field>
        <div className="check-row">
          <label className="m2-check">
            <input type="checkbox" name="ouverte" />
            Ouvrir les candidatures tout de suite
          </label>
          <Help text="Si c’est coché, les candidats peuvent déjà créer leur dossier pour cette session. Vous pourrez ouvrir ou fermer les candidatures à tout moment." />
        </div>
        <div className="form-actions">
          <button className="primary" disabled={a.busy}>
            Créer la session
          </button>
        </div>
      </form>
    </section>
  );
}

function SessionWorkspace({
  id,
  summary,
  options,
  onChanged,
  canConfigure,
}: {
  id: string;
  summary: Session;
  options: Options;
  onChanged: () => Promise<unknown>;
  canConfigure: boolean;
}) {
  const r = useResource<Plan>("sessions-concours/" + id);
  const [step, setStep] = useState<number | null>(null);
  // On ouvre l’étape à faire, puis on ne change plus d’écran sans action de l’utilisateur.
  useEffect(() => {
    if (r.data && step === null) setStep(progress(r.data).next);
  }, [r.data, step]);
  if (!r.data) return <Loading loading={r.loading} error={r.error} />;
  const plan = r.data;
  const p = progress(plan);
  const active = step ?? p.next;
  const closed = plan.etat === "cloturee";
  const go = (n: number) => {
    setStep(n);
    document
      .getElementById("etapes")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const refresh = async () => {
    await r.refresh();
    await onChanged();
  };
  const ctx: Ctx = { plan, options, refresh, closed, canConfigure, go };
  return (
    <>
      <SessionSummary plan={plan} summary={summary} refresh={refresh} />
      <Feedback error={r.error} />
      {closed ? (
        <p className="notice">
          Ce concours est terminé : vous pouvez tout consulter et exporter, mais
          plus rien modifier.
        </p>
      ) : (
        <div className="next-step" role="status">
          <span className="next-step-label">Prochaine étape</span>
          <strong>
            {p.next + 1}. {STEPS[p.next].title}
          </strong>
          <p>{p.todo}</p>
          {active !== p.next && (
            <button className="primary" onClick={() => go(p.next)}>
              Y aller →
            </button>
          )}
        </div>
      )}
      <ol className="stepper" id="etapes" aria-label="Étapes du concours">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              aria-current={i === active ? "step" : undefined}
              className={p.done[i] ? "done" : ""}
              onClick={() => setStep(i)}
            >
              <span className="step-num" aria-hidden="true">
                {p.done[i] ? "✓" : i + 1}
              </span>
              <span>
                <strong>{s.title}</strong>
                <small>{p.done[i] ? "Terminé" : s.hint}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="step-body">
        {active === STEP.preselection && <PreselectionStep {...ctx} />}
        {active === STEP.ecrit && <WrittenStep {...ctx} />}
        {active === STEP.presenceEcrit && <PresenceStep key="ecrit" {...ctx} type="ecrit" />}
        {active === STEP.jurys && <JuriesStep {...ctx} />}
        {active === STEP.oral && <OralStep {...ctx} />}
        {active === STEP.presenceOral && <PresenceStep key="oral" {...ctx} type="oral" />}
        {active === STEP.resultats && <ResultsStep {...ctx} />}
      </div>
      <div className="step-nav">
        {active > 0 ? (
          <button className="secondary" onClick={() => go(active - 1)}>
            ← {active}. {STEPS[active - 1].title}
          </button>
        ) : (
          <span />
        )}
        {active < STEPS.length - 1 && (
          <button className="primary" onClick={() => go(active + 1)}>
            {active + 2}. {STEPS[active + 1].title} →
          </button>
        )}
      </div>
    </>
  );
}

function SessionSummary({
  plan,
  summary,
  refresh,
}: {
  plan: Plan;
  summary: Session;
  refresh: () => Promise<unknown>;
}) {
  const a = useAction();
  const toggle = () => {
    const next = !plan.ouverte;
    if (
      !window.confirm(
        next
          ? "Ouvrir les candidatures de la " +
              sessionName(plan) +
              " ? Les candidats pourront créer et déposer leur dossier."
          : "Fermer les candidatures de la " +
              sessionName(plan) +
              " ? Plus aucun dossier ne pourra être créé ni modifié par les candidats (les dossiers déjà déposés restent visibles).",
      )
    )
      return;
    void a.run(async () => {
      await send("sessions-concours/" + plan.id + "/ouverture", "PUT", {
        ouverte: next,
      });
      await refresh();
    }, next ? "Candidatures ouvertes." : "Candidatures fermées.");
  };
  const finish = () => {
    if (
      !window.confirm(
        "Terminer le concours est définitif : plus aucune modification ne sera possible (consultation et exports restent possibles). Continuer ?",
      )
    )
      return;
    void a.run(async () => {
      await send("sessions-concours/" + plan.id, "PATCH", {
        revision: plan.revision,
        libelle: plan.libelle,
        etat: "cloturee",
      });
      await refresh();
    }, "Concours terminé.");
  };
  return (
    <section className="panel session-summary">
      <div className="session-summary-head">
        <div>
          <h2>{sessionName(plan)}</h2>
          <p className="muted">
            {summary.candidats ?? 0} dossier(s) déposé(s) ·{" "}
            {plan.candidats.length} présélectionné(s) (dossier recevable) ·{" "}
            <Link href={"/coordination?session=" + plan.campagne_id}>
              Voir les candidatures
            </Link>
          </p>
        </div>
        <div className="actions">
          <Badge tone={plan.ouverte ? "ok" : "warn"}>
            {plan.ouverte ? "Candidatures ouvertes" : "Candidatures fermées"}
          </Badge>
          <button className="secondary" disabled={a.busy} onClick={toggle}>
            {plan.ouverte ? "Fermer les candidatures" : "Ouvrir les candidatures"}
          </button>
          <Help text="Ouvertes : les candidats peuvent créer, compléter et déposer leur dossier pour cette session. Fermées : plus aucun dossier ne peut être créé ni modifié ; la coordination continue son travail normalement." />
          {plan.etat !== "cloturee" && (
            <button className="text-button" disabled={a.busy} onClick={finish}>
              Terminer le concours
            </button>
          )}
        </div>
      </div>
      <Feedback {...a} />
    </section>
  );
}

function Missing({
  text,
  action,
  onClick,
  href,
}: {
  text: string;
  action: string;
  onClick?: () => void;
  href?: string;
}) {
  return (
    <section className="panel empty-step">
      <p>{text}</p>
      {href ? (
        <Link className="primary" href={href}>
          {action}
        </Link>
      ) : (
        <button className="primary" onClick={onClick}>
          {action}
        </button>
      )}
    </section>
  );
}

/** Ligne de profil d’un candidat : sexe, âge, diplôme, secteur. */
function profileLine(c: Candidate) {
  const p = profileOf(c.id, c.profil);
  return [
    p.sexe,
    p.age !== null ? p.age + " ans" : "",
    p.diplome !== "Non renseigné" ? p.diplome : "",
    p.secteur !== "Non renseigné" ? p.secteur : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/* -------------------------------------------------------------------------- */
/*                         Étape 1 : lettre de présélection                     */
/* -------------------------------------------------------------------------- */

type Template = {
  code: string;
  version: number;
  contenu: Record<string, unknown>;
};

function PreselectionStep({ plan, refresh, closed }: Ctx) {
  const a = useAction();
  const templates = useResource<{ items: Template[] }>("modeles");
  const tpl = templates.data?.items.find((t) => t.code === "preselection");
  const [objet, setObjet] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState(false);
  const pending = plan.candidats.filter(
    (c) => !c.preselection || c.preselection.etat === "a_traiter",
  );
  if (!plan.candidats.length)
    return (
      <Missing
        text="Aucun candidat n’est encore présélectionné : la présélection correspond aux dossiers déclarés « recevables » dans Candidatures."
        action="Ouvrir les candidatures"
        href={"/coordination?session=" + plan.campagne_id}
      />
    );
  const currentObjet = objet ?? String(tpl?.contenu.objet ?? "");
  const currentMessage = message ?? String(tpl?.contenu.message ?? "");
  const changed =
    !!tpl &&
    (currentObjet !== tpl.contenu.objet || currentMessage !== tpl.contenu.message);
  async function sendTo(ids: string[], renvoyer = false) {
    if (!ids.length) return;
    if (
      !renvoyer &&
      !window.confirm(
        `Envoyer la lettre de présélection à ${ids.length} candidat${ids.length > 1 ? "s" : ""} ?\n\nObjet : ${currentObjet}`,
      )
    )
      return;
    await a.run(async () => {
      const r = await send<{ items: { etat: string }[] }>(
        "sessions-concours/" + plan.id + "/preselection",
        "POST",
        {
          candidatureIds: ids,
          renvoyer,
          ...(changed ? { objet: currentObjet, message: currentMessage } : {}),
        },
      );
      setPicked(new Set());
      setObjet(null);
      setMessage(null);
      await templates.refresh();
      await refresh();
      const failed = r.items.filter((x) => x.etat === "echec").length;
      if (failed)
        throw new Error(
          failed + " envoi(s) en échec : voir la colonne « Lettre », puis « Renvoyer ».",
        );
    }, renvoyer ? "Lettre renvoyée." : "Lettres de présélection traitées.");
  }
  const toggle = (id: string) =>
    setPicked((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Lettre de présélection
          <Help text="Les candidats présélectionnés sont ceux dont le dossier est « recevable ». La lettre leur annonce qu’ils passent le concours ; la convocation à l’écrit suit à l’étape 2." />
        </h2>
        <Feedback {...a} />
        <Loading loading={templates.loading && !templates.data} error={templates.error} />
        {tpl && (
          <div className="mail-editor">
            <div className="item-line">
              <span>
                <strong>Objet :</strong> {currentObjet}
              </span>
              <button
                className="secondary small-button"
                onClick={() => setEditing((v) => !v)}
              >
                {editing ? "Fermer" : "Modifier le texte"}
              </button>
            </div>
            {editing ? (
              <>
                <Field
                  label="Objet de l’e-mail"
                  help="Le titre de l’e-mail. Vous pouvez utiliser {prenom}, {nom}, {annee}, {code}."
                >
                  <input
                    value={currentObjet}
                    maxLength={200}
                    onChange={(e) => setObjet(e.target.value)}
                  />
                </Field>
                <Field
                  label="Message"
                  help="Le texte de l’e-mail. Laissez une ligne vide entre deux paragraphes. Variables : {prenom}, {nom}, {annee}, {code} (identifiant candidat)."
                  hint="Le texte modifié est enregistré comme nouvelle version du modèle au moment de l’envoi (menu « Modèles de courriers »)."
                >
                  <textarea
                    rows={10}
                    value={currentMessage}
                    maxLength={6000}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </Field>
                {changed && (
                  <button
                    className="text-button"
                    onClick={() => {
                      setObjet(null);
                      setMessage(null);
                    }}
                  >
                    Revenir au texte enregistré
                  </button>
                )}
              </>
            ) : (
              <pre className="mail-preview">{currentMessage}</pre>
            )}
          </div>
        )}
        {!closed && (
          <div className="actions bulk-actions">
            <button
              className="primary"
              disabled={a.busy || !pending.length || !tpl}
              onClick={() => void sendTo(pending.map((c) => c.id))}
            >
              Envoyer à ceux qui ne l’ont pas reçue ({pending.length})
            </button>
            <button
              className="secondary"
              disabled={a.busy || !picked.size || !tpl}
              onClick={() => void sendTo([...picked])}
            >
              Envoyer aux candidats cochés ({picked.size})
            </button>
          </div>
        )}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Tout cocher"
                    checked={picked.size === plan.candidats.length}
                    onChange={(e) =>
                      setPicked(
                        e.target.checked
                          ? new Set(plan.candidats.map((c) => c.id))
                          : new Set(),
                      )
                    }
                  />
                </th>
                <th>Candidat</th>
                <th>Profil</th>
                <th>Lettre</th>
              </tr>
            </thead>
            <tbody>
              {plan.candidats.map((c) => (
                <tr key={c.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={"Cocher " + c.name}
                      checked={picked.has(c.id)}
                      onChange={() => toggle(c.id)}
                    />
                  </td>
                  <td>
                    <Link href={"/coordination/" + c.id}>
                      <strong>{c.name}</strong>
                    </Link>
                    <small>
                      {c.code} · {c.email}
                    </small>
                  </td>
                  <td>
                    <small>{profileLine(c) || "—"}</small>
                  </td>
                  <td>
                    {!c.preselection || c.preselection.etat === "a_traiter" ? (
                      <span className="muted">Pas encore envoyée</span>
                    ) : (
                      <>
                        <Badge
                          tone={
                            c.preselection.etat === "envoye"
                              ? "ok"
                              : c.preselection.etat === "echec"
                                ? "warn"
                                : "wait"
                          }
                        >
                          {label(labels.envoi, c.preselection.etat)}
                        </Badge>
                        {c.preselection.date && (
                          <small>le {dateTime(c.preselection.date)}</small>
                        )}
                        {c.preselection.etat === "echec" && !closed && (
                          <button
                            className="secondary small-button"
                            onClick={() => void sendTo([c.id], true)}
                          >
                            Renvoyer
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                     Convocations (écrit et oral, sans jury)                 */
/* -------------------------------------------------------------------------- */

function ConvocationBlock({
  rows,
  refresh,
  closed,
  oral,
}: {
  rows: Assignment[];
  refresh: () => Promise<unknown>;
  closed: boolean;
  oral: boolean;
}) {
  const a = useAction();
  const todo = rows.filter((x) => !sent(x));
  async function createAndSend(list: Assignment[], renvoyer = false) {
    if (
      !renvoyer &&
      !window.confirm(
        `Créer et envoyer ${list.length} convocation${list.length > 1 ? "s" : ""} ${oral ? "à l’entretien oral" : "à l’épreuve écrite"} ?\n\nChaque candidat reçoit un e-mail avec sa convocation en PDF (date, heure${oral ? " de passage" : ""}, lieu). Le jury n’est jamais indiqué.`,
      )
    )
      return;
    a.setError("");
    a.setMessage("");
    const states: string[] = [];
    const r = await runEach(
      list,
      async (x) => {
        const id =
          x.convocations[0]?.id ??
          (await send<{ id: string }>("affectations/" + x.id + "/convocations", "POST", {})).id;
        const m = await send<{ etat: string }>("convocations/" + id + "/envoi", "POST", {
          renvoyer,
        });
        states.push(m.etat);
      },
      (x) => x.candidat,
    );
    await refresh();
    const ok = states.filter((s) => s === "envoye").length;
    const failed = states.filter((s) => s === "echec").length;
    const other = states.length - ok - failed;
    if (r.done)
      a.setMessage(
        [
          ok ? `${ok} e-mail(s) envoyé(s)` : "",
          other ? `${other} convocation(s) prête(s) sans e-mail réel (adresse d’essai ou démonstration)` : "",
        ]
          .filter(Boolean)
          .join(" · ") + ". Les candidats retrouvent aussi leur convocation dans leur espace.",
      );
    if (failed) a.setError(`${failed} envoi(s) en échec : utilisez « Renvoyer » sur la ligne concernée.`);
    if (r.failures.length) a.setError(r.failures.join(" · "));
  }
  if (!rows.length) return null;
  return (
    <section className="panel">
      <h2 className="with-help">
        Convocations {oral ? "à l’entretien oral" : "à l’épreuve écrite"}
        <Help text="La convocation (PDF) indique la date, l’heure et le lieu. Elle n’indique jamais le jury. Son texte et sa mise en page se modifient dans « Modèles de courriers »." />
      </h2>
      <Feedback {...a} />
      {!closed && (
        <div className="actions bulk-actions">
          <button
            className="primary"
            disabled={a.busy || !todo.length}
            onClick={() => void createAndSend(todo)}
          >
            {a.busy ? "Envoi en cours…" : `Créer et envoyer les convocations (${todo.length})`}
          </button>
          <Link className="secondary" href="/modeles">
            Modifier le modèle
          </Link>
        </div>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Candidat</th>
              {oral && <th>Jury (interne)</th>}
              <th>{oral ? "Passage" : "Horaire"}</th>
              <th>Convocation</th>
              <th>E-mail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const cv = x.convocations[0];
              return (
                <tr key={x.id}>
                  <td>
                    <strong>{x.candidat}</strong>
                    <small>{x.candidat_code}</small>
                  </td>
                  {oral && <td>{x.commission}</td>}
                  <td>
                    {oral
                      ? dayLabel(x.debut) + " à " + time(x.debut)
                      : slotWhen(x.debut, x.fin)}
                    <small>{x.lieu}</small>
                  </td>
                  <td>
                    {cv ? (
                      <>
                        <a className="file-link" href={"/api/v1/convocations/" + cv.id + "/pdf"}>
                          Télécharger (PDF)
                        </a>
                        <small>Créée le {dateTime(cv.generee_le)}</small>
                      </>
                    ) : (
                      <span className="muted">Pas encore créée</span>
                    )}
                  </td>
                  <td>
                    {cv?.envoi && cv.envoi !== "a_traiter" ? (
                      <>
                        <Badge
                          tone={cv.envoi === "envoye" ? "ok" : cv.envoi === "echec" ? "warn" : "wait"}
                        >
                          {label(labels.envoi, cv.envoi)}
                        </Badge>
                        {cv.envoi === "echec" && (
                          <>
                            <small>{cv.erreur}</small>
                            {!closed && (
                              <button
                                className="secondary small-button"
                                onClick={() => void createAndSend([x], true)}
                              >
                                Renvoyer
                              </button>
                            )}
                          </>
                        )}
                      </>
                    ) : closed ? (
                      <span className="muted">Non envoyé</span>
                    ) : (
                      <button
                        className="secondary small-button"
                        disabled={a.busy}
                        onClick={() => void createAndSend([x])}
                      >
                        Créer et envoyer
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                           Étape 2 : épreuve écrite                           */
/* -------------------------------------------------------------------------- */

function WrittenStep({ plan, options, refresh, closed, go }: Ctx) {
  const a = useAction();
  const slots = plan.creneaux.filter((c) => c.type === "ecrit");
  const rows = plan.affectations.filter((x) => x.type === "ecrit");
  const enrolled = new Set(rows.map((x) => x.candidature_id));
  const toEnroll = plan.candidats.filter((c) => !enrolled.has(c.id));
  const [edit, setEdit] = useState<Slot | "new" | null>(
    !slots.length && !closed ? "new" : null,
  );
  const [target, setTarget] = useState("");
  const slot = slots.find((s) => s.id === target)?.id || slots[0]?.id || "";
  if (!plan.candidats.length)
    return (
      <Missing
        text="Aucun candidat n’est présélectionné : commencez par l’étape 1."
        action="Aller à l’étape 1"
        onClick={() => go(0)}
      />
    );
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Horaire de l’épreuve écrite
          <Help text="L’épreuve écrite se passe sans jury. Indiquez le jour, l’heure, la salle et l’évaluateur de l’épreuve écrite qui corrigera les copies (il saisit une note sur 20). Ajoutez un deuxième horaire si les candidats sont répartis dans plusieurs salles." />
        </h2>
        <Feedback {...a} />
        {!options.correcteurs.length && (
          <p className="notice">
            Aucun compte « Évaluateur épreuve écrite » n’existe : demandez à
            l’administrateur d’en créer un (menu « Comptes et rôles »).
          </p>
        )}
        {slots.map((s) => (
          <div key={s.id} className="item-line">
            <span>
              <strong>{slotWhen(s.debut, s.fin)}</strong> · {s.lieu}
              <small className="m2-muted">
                Corrigée par {s.correcteur || "—"} ·{" "}
                {rows.filter((x) => x.creneau_id === s.id).length} inscrit(s)
              </small>
            </span>
            {!closed && (
              <button
                className="secondary small-button"
                onClick={() => setEdit(edit === s ? null : s)}
              >
                {edit === s ? "Fermer" : "Modifier"}
              </button>
            )}
          </div>
        ))}
        {edit && (
          <WrittenSlotForm
            key={edit === "new" ? "new" : edit.id}
            plan={plan}
            options={options}
            slot={edit === "new" ? null : edit}
            onDone={async () => {
              setEdit(null);
              await refresh();
            }}
          />
        )}
        {!edit && !closed && (
          <button className="secondary" onClick={() => setEdit("new")}>
            + Ajouter un horaire (autre salle)
          </button>
        )}
      </section>
      {slots.length > 0 && (
        <section className="panel">
          <h2 className="with-help">
            Inscriptions à l’écrit
            <Help text="Tous les candidats présélectionnés passent l’épreuve écrite. Inscrivez-les d’un clic ; vous pouvez ensuite changer l’horaire d’un candidat tant que sa convocation n’est pas créée." />
          </h2>
          {toEnroll.length ? (
            !closed && (
              <form
                className="inline-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void a.run(async () => {
                    await send("sessions-concours/" + plan.id + "/ecrit/inscriptions", "POST", {
                      creneauId: slot,
                      candidatureIds: toEnroll.map((c) => c.id),
                    });
                    await refresh();
                  }, toEnroll.length + " candidat(s) inscrit(s) à l’épreuve écrite.");
                }}
              >
                {slots.length > 1 && (
                  <Field label="Horaire" help="L’horaire (et la salle) où inscrire les candidats.">
                    <select value={slot} onChange={(e) => setTarget(e.target.value)}>
                      {slots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {slotWhen(s.debut, s.fin)} · {s.lieu}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                <div className="form-actions">
                  <button className="primary" disabled={a.busy}>
                    Inscrire les {toEnroll.length} candidat(s) présélectionné(s)
                  </button>
                </div>
              </form>
            )
          ) : (
            <p className="success">
              ✓ Tous les candidats présélectionnés sont inscrits à l’écrit.
            </p>
          )}
          {rows.length > 0 && slots.length > 1 && !closed && (
            <details>
              <summary>Changer l’horaire d’un candidat</summary>
              <div className="table-scroll">
                <table>
                  <tbody>
                    {rows.map((x) => (
                      <tr key={x.id}>
                        <td>{x.candidat}</td>
                        <td>
                          <select
                            value={x.creneau_id}
                            disabled={!!x.convocations.length || a.busy}
                            onChange={(e) =>
                              void a.run(async () => {
                                await send("affectations/" + x.id, "PATCH", {
                                  revision: x.revision,
                                  creneauId: e.target.value,
                                });
                                await refresh();
                              }, x.candidat + " : horaire changé.")
                            }
                          >
                            {slots.map((s) => (
                              <option key={s.id} value={s.id}>
                                {slotWhen(s.debut, s.fin)} · {s.lieu}
                              </option>
                            ))}
                          </select>
                          {!!x.convocations.length && (
                            <small className="m2-muted">Convocation déjà créée</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </section>
      )}
      <ConvocationBlock rows={rows} refresh={refresh} closed={closed} oral={false} />
    </>
  );
}

function WrittenSlotForm({
  plan,
  options,
  slot,
  onDone,
}: {
  plan: Plan;
  options: Options;
  slot: Slot | null;
  onDone: () => Promise<void>;
}) {
  const a = useAction();
  const start = slot ? fromCasablanca(slot.debut) : null;
  const end = slot ? fromCasablanca(slot.fin) : null;
  return (
    <form
      className="question-grid"
      onSubmit={(e) => {
        e.preventDefault();
        const d = fd(e.currentTarget);
        const day = val(d, "jour");
        void a.run(async () => {
          const body = {
            correcteurId: val(d, "correcteur"),
            lieu: val(d, "lieu"),
            debut: toCasablanca(day, val(d, "debut")),
            fin: toCasablanca(day, val(d, "fin")),
          };
          if (slot)
            await send(
              "sessions-concours/" + plan.id + "/ecrit/creneaux/" + slot.id,
              "PATCH",
              { ...body, revision: slot.revision },
            );
          else await send("sessions-concours/" + plan.id + "/ecrit/creneaux", "POST", body);
          await onDone();
        }, "Horaire enregistré.");
      }}
    >
      <Feedback {...a} />
      <Field label="Jour" help="Le jour de l’épreuve écrite.">
        <input type="date" name="jour" required defaultValue={start?.day} />
      </Field>
      <Field label="Début" help="L’heure de début de l’épreuve (heure du Maroc).">
        <input type="time" name="debut" required defaultValue={start?.hm ?? "09:00"} />
      </Field>
      <Field label="Fin" help="L’heure de fin de l’épreuve.">
        <input type="time" name="fin" required defaultValue={end?.hm ?? "12:00"} />
      </Field>
      <Field label="Salle" help="Le lieu indiqué sur la convocation. Exemple : « Amphithéâtre A, campus ISCAE Casablanca ».">
        <input name="lieu" required maxLength={200} defaultValue={slot?.lieu} placeholder="Ex. Amphithéâtre A" />
      </Field>
      <Field
        label="Évaluateur de l’épreuve écrite"
        help="La personne qui corrige les copies et saisit la note sur 20 de chaque candidat inscrit sur cet horaire."
      >
        <select name="correcteur" required defaultValue={slot?.correcteur_id ?? ""}>
          <option value="">Choisir…</option>
          {options.correcteurs.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="form-actions">
        <button className="primary" disabled={a.busy}>
          Enregistrer l’horaire
        </button>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*                         Étape 4 : jurys et répartition                       */
/* -------------------------------------------------------------------------- */

function StatsLine({ s }: { s: JuryStats }) {
  const top = (list: [string, number][]) =>
    list
      .slice(0, 4)
      .map(([k, n]) => k + " (" + n + ")")
      .join(", ");
  return (
    <ul className="jury-stats">
      <li>
        <strong>{s.total}</strong> candidat(s)
      </li>
      <li>
        {s.femmes} femme(s) · {s.hommes} homme(s)
      </li>
      <li>Âge moyen : {s.ageMoyen === null ? "—" : grade(s.ageMoyen, 1) + " ans"}</li>
      <li>Diplômes : {top(s.diplomes) || "—"}</li>
      <li>Secteurs : {top(s.secteurs) || "—"}</li>
    </ul>
  );
}

/** Président et autres membres d’un jury, en cours de modification. */
type JuryDraft = { president: string; members: string[] };
const savedDraft = (j: Commission): JuryDraft => ({
  president: j.president_id ?? "",
  members: j.membres.map((m) => m.id).filter((id) => id !== j.president_id),
});

function JuriesStep({ plan, options, refresh, closed, go }: Ctx) {
  const a = useAction();
  const oralPlanned = plan.creneaux.some((c) => c.type === "oral");
  // Choix en cours de chaque jury : une personne choisie dans un jury n’est plus
  // proposée dans les autres (une personne = un seul jury).
  const [drafts, setDrafts] = useState<Record<string, JuryDraft>>({});
  const draftOf = (j: Commission) => drafts[j.id] ?? savedDraft(j);
  const seats = plan.commissions.flatMap((j) => {
    const d = draftOf(j);
    return [d.president, ...d.members]
      .filter(Boolean)
      .map((person) => ({ person, jury: j.id, libelle: j.libelle }));
  });
  const takenBy = (juryId: string, person: string) =>
    seats.find((s) => s.person === person && s.jury !== juryId)?.libelle ?? null;
  const [count, setCount] = useState(
    plan.commissions.length || Math.max(1, Math.round(plan.candidats.length / 9)),
  );
  const profiles = useMemo(
    () => new Map(plan.candidats.map((c) => [c.id, profileOf(c.id, c.profil)])),
    [plan.candidats],
  );
  if (!plan.candidats.length)
    return (
      <Missing
        text="Aucun candidat n’est présélectionné : commencez par l’étape 1."
        action="Aller à l’étape 1"
        onClick={() => go(0)}
      />
    );
  const unassigned = plan.candidats.filter((c) => !c.commission_id);
  const move = (candidatureId: string, commissionId: string) =>
    void a.run(async () => {
      const r = await send<{ replanifier: boolean }>(
        "sessions-concours/" + plan.id + "/repartition/deplacement",
        "POST",
        { candidatureId, commissionId },
      );
      await refresh();
      if (r.replanifier)
        a.setMessage("Candidat déplacé : planifiez son passage dans son nouveau jury (étape 5).");
    }, "Candidat déplacé.");
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Répartition des candidats entre les jurys
          <Help text="Indiquez le nombre de jurys : le site crée « Jury A », « Jury B »… et répartit les candidats présélectionnés pour que chaque jury ait le même nombre de candidats et un mélange équilibré de femmes et d’hommes, d’âges, de diplômes et de secteurs. Vous pouvez ensuite déplacer un candidat à la main." />
        </h2>
        <Feedback {...a} />
        <p className="muted small">
          Tous les candidats ({plan.candidats.length}) :
        </p>
        <StatsLine s={statsOf([...profiles.values()])} />
        {!closed && (
          <form
            className="inline-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                plan.commissions.length &&
                !window.confirm(
                  "Une nouvelle répartition remplace la répartition actuelle (les présidents et membres des jurys conservés restent les mêmes). Continuer ?",
                )
              )
                return;
              void a.run(async () => {
                const r = await send<{
                  jurys: number;
                  candidats: number;
                  repartition?: { libelle: string; candidats: number }[];
                }>("sessions-concours/" + plan.id + "/repartition", "POST", {
                  nombre: count,
                });
                setDrafts({});
                await refresh();
                a.setMessage(
                  `Répartition faite : ${r.candidats} candidat(s) répartis en ${r.jurys} jury(s)` +
                    (r.repartition?.length
                      ? " (" + r.repartition.map((x) => `${x.libelle} : ${x.candidats}`).join(", ") + ")"
                      : "") +
                    ". Vérifiez maintenant le président et les membres de chaque jury ci-dessous, puis cliquez sur « Enregistrer le jury ».",
                );
              }, "Répartition faite.");
            }}
          >
            <Field
              label="Nombre de jurys"
              help="Combien d’équipes vont faire passer l’entretien oral. Exemple : 4 jurys pour 35 candidats → 8 ou 9 candidats par jury."
            >
              <input
                type="number"
                min={1}
                max={Math.min(26, plan.candidats.length)}
                value={count}
                onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
              />
            </Field>
            <div className="form-actions">
              <button className="primary" disabled={a.busy || oralPlanned}>
                {plan.commissions.length ? "Refaire la répartition" : "Proposer la répartition"}
              </button>
            </div>
          </form>
        )}
        {oralPlanned && (
          <p className="notice small">
            L’oral est déjà planifié pour au moins un jury : la répartition
            automatique n’est plus possible. Déplacez les candidats un par un si
            besoin.
          </p>
        )}
        {!options.evaluateurs.length && (
          <p className="notice">
            Aucun compte « Jury Oral » n’existe : demandez à l’administrateur
            d’en créer (par exemple « Jury A », « Jury B »… pour les présidents).
          </p>
        )}
      </section>
      {unassigned.length > 0 && plan.commissions.length > 0 && (
        <section className="panel">
          <h3>Candidats sans jury ({unassigned.length})</h3>
          {unassigned.map((c) => (
            <div key={c.id} className="item-line">
              <span>
                <strong>{c.name}</strong>
                <small className="m2-muted">{profileLine(c)}</small>
              </span>
              {!closed && (
                <select
                  className="jury-move"
                  aria-label={"Jury de " + c.name}
                  defaultValue=""
                  onChange={(e) => e.target.value && move(c.id, e.target.value)}
                >
                  <option value="">Choisir un jury…</option>
                  {plan.commissions.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.libelle}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </section>
      )}
      <div className="jury-grid">
        {plan.commissions.map((j) => (
          <JuryCard
            key={j.id}
            plan={plan}
            jury={j}
            options={options}
            profiles={profiles}
            refresh={refresh}
            closed={closed}
            onMove={move}
            draft={draftOf(j)}
            onDraft={(d) =>
              setDrafts((old) => {
                const next = { ...old };
                if (d) next[j.id] = d;
                else delete next[j.id];
                return next;
              })
            }
            takenBy={(person) => takenBy(j.id, person)}
          />
        ))}
      </div>
    </>
  );
}

function JuryCard({
  plan,
  jury,
  options,
  profiles,
  refresh,
  closed,
  onMove,
  draft,
  onDraft,
  takenBy,
}: {
  plan: Plan;
  jury: Commission;
  options: Options;
  profiles: Map<string, ReturnType<typeof profileOf>>;
  refresh: () => Promise<unknown>;
  closed: boolean;
  onMove: (candidatureId: string, commissionId: string) => void;
  draft: JuryDraft;
  /** Nouveau choix en cours, ou null pour revenir au jury enregistré. */
  onDraft: (d: JuryDraft | null) => void;
  /** Jury où siège déjà cette personne (choix en cours compris), sinon null. */
  takenBy: (person: string) => string | null;
}) {
  const a = useAction();
  const people = plan.candidats.filter((c) => c.commission_id === jury.id);
  const { president } = draft;
  const members = new Set(draft.members);
  const saved = savedDraft(jury);
  const planned = plan.creneaux.some((c) => c.commission_id === jury.id);
  const dirty =
    president !== saved.president ||
    [...members].sort().join() !== [...saved.members].sort().join();
  const setPresident = (id: string) => {
    a.setMessage("");
    onDraft({ president: id, members: draft.members.filter((m) => m !== id) });
  };
  const toggle = (id: string, on: boolean) => {
    a.setMessage("");
    onDraft({
      president,
      members: on ? [...draft.members, id] : draft.members.filter((m) => m !== id),
    });
  };
  // Les personnes libres d’abord, puis celles déjà prises par un autre jury.
  const evaluators = [...options.evaluateurs].sort(
    (x, y) => Number(!!takenBy(x.id)) - Number(!!takenBy(y.id)),
  );
  return (
    <section className="panel jury-card">
      <div className="item-line">
        <h3>{jury.libelle}</h3>
        {!closed && !planned && (
          <button
            className="text-button danger"
            onClick={() => {
              if (!window.confirm("Supprimer « " + jury.libelle + " » ? Ses candidats seront à répartir.")) return;
              void a.run(async () => {
                await send("sessions-concours/" + plan.id + "/commissions/" + jury.id, "DELETE", {});
                await refresh();
              }, "Jury supprimé.");
            }}
          >
            Supprimer
          </button>
        )}
      </div>
      <Feedback {...a} />
      <StatsLine s={statsOf(people.map((c) => profiles.get(c.id)!).filter(Boolean))} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void a.run(async () => {
            await send("sessions-concours/" + plan.id + "/commissions/" + jury.id, "PATCH", {
              revision: jury.revision,
              libelle: jury.libelle,
              presidentId: president,
              evaluateurIds: [...members].filter((id) => id !== president),
            });
            await refresh();
            onDraft(null);
          }, jury.libelle + " enregistré.");
        }}
      >
        <Field
          label="Président du jury"
          help="Le président saisit la note de l’oral (grille sur 20) pour tous les candidats de son jury. Par défaut, c’est le compte « Jury A » pour le jury A, etc."
        >
          <select
            required
            value={president}
            disabled={closed}
            onChange={(e) => setPresident(e.target.value)}
          >
            <option value="">Choisir…</option>
            {evaluators.map((x) => {
              const other = takenBy(x.id);
              return (
                <option key={x.id} value={x.id} disabled={!!other}>
                  {x.name}
                  {other ? " · déjà dans " + other : ""}
                </option>
              );
            })}
          </select>
        </Field>
        <Group
          label="Autres membres"
          help="Les autres membres du jury assistent à l’entretien. Seul le président saisit les notes."
        >
          <div className="member-list">
            {evaluators
              .filter((x) => x.id !== president)
              .map((x) => {
                const other = takenBy(x.id);
                return (
                  <label key={x.id} className={"m2-check" + (other ? " taken" : "")}>
                    <input
                      type="checkbox"
                      disabled={closed || !!other}
                      checked={members.has(x.id)}
                      onChange={(e) => toggle(x.id, e.target.checked)}
                    />
                    <span>
                      {x.name}
                      {other && <small className="taken-note">déjà dans {other}</small>}
                    </span>
                  </label>
                );
              })}
          </div>
        </Group>
        {!closed && (
          <div className="form-actions">
            <button className="primary" disabled={a.busy || !dirty || !president}>
              Enregistrer le jury
            </button>
            {dirty && (
              <>
                <span className="small muted">Modifications non enregistrées.</span>
                <button type="button" className="text-button" onClick={() => onDraft(null)}>
                  Annuler
                </button>
              </>
            )}
          </div>
        )}
      </form>
      <details open={people.length <= 12}>
        <summary>Candidats ({people.length})</summary>
        <ul className="jury-people">
          {people.map((c) => (
            <li key={c.id}>
              <span>
                <strong>{c.name}</strong>
                <small className="m2-muted">{profileLine(c)}</small>
              </span>
              {!closed && plan.commissions.length > 1 && (
                <select
                  aria-label={"Changer le jury de " + c.name}
                  value={jury.id}
                  onChange={(e) => onMove(c.id, e.target.value)}
                >
                  {plan.commissions.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.libelle}
                    </option>
                  ))}
                </select>
              )}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                           Étape 5 : entretien oral                           */
/* -------------------------------------------------------------------------- */

function OralStep({ plan, refresh, closed, go }: Ctx) {
  const oralExam = plan.epreuves.find((e) => e.type === "oral");
  const rows = plan.affectations.filter((x) => x.type === "oral");
  if (!plan.commissions.length)
    return (
      <Missing
        text="Créez d’abord les jurys et répartissez les candidats (étape 4)."
        action="Aller à l’étape 4"
        onClick={() => go(STEP.jurys)}
      />
    );
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Planning de l’entretien oral
          <Help text="Pour chaque jury, indiquez le jour, l’heure du premier passage, la salle et la durée d’un entretien : chaque candidat reçoit son heure de passage. Le président du jury saisit ensuite les notes avec la grille de l’oral." />
        </h2>
        {!oralExam?.grille_version_id ? (
          <p className="notice">
            Aucune grille de l’oral n’est publiée : le responsable pédagogique
            Executive MBA doit d’abord la publier (menu « Grilles et règles »).
          </p>
        ) : (
          <p className="muted small">
            Grille utilisée : {oralExam.grille_libelle ?? oralExam.grille_code} (version{" "}
            {oralExam.grille_numero}).
          </p>
        )}
      </section>
      <div className="jury-grid">
        {plan.commissions.map((j) => (
          <OralJury
            key={j.id}
            plan={plan}
            jury={j}
            rows={rows.filter((x) => x.commission_id === j.id)}
            refresh={refresh}
            closed={closed || !oralExam?.grille_version_id}
          />
        ))}
      </div>
      <ConvocationBlock rows={rows} refresh={refresh} closed={closed} oral />
    </>
  );
}

function OralJury({
  plan,
  jury,
  rows,
  refresh,
  closed,
}: {
  plan: Plan;
  jury: Commission;
  rows: Assignment[];
  refresh: () => Promise<unknown>;
  closed: boolean;
}) {
  const a = useAction();
  const slot = plan.creneaux.find((c) => c.commission_id === jury.id);
  const people = plan.candidats.filter((c) => c.commission_id === jury.id);
  const planned = new Set(rows.map((x) => x.candidature_id));
  const waiting = people.filter((c) => !planned.has(c.id));
  const [open, setOpen] = useState(!slot);
  const start = slot ? fromCasablanca(slot.debut) : null;
  const sorted = [...rows].sort((x, y) => x.debut.localeCompare(y.debut));
  const gaps = gapsBetween(sorted);
  return (
    <section className="panel jury-card">
      <h3>{jury.libelle}</h3>
      <p className="muted small">
        Président : {jury.president || "à choisir (étape 4)"} · {people.length} candidat(s)
        {slot ? " · " + slot.lieu : ""}
      </p>
      <Feedback {...a} />
      {sorted.length > 0 && (
        <ol className="passages">
          {sorted.map((x) => {
            const gap = gaps.find((g) => g.after.id === x.id);
            return (
              <Fragment key={x.id}>
                <li>
                  <strong>{time(x.debut)}</strong> {x.candidat}
                  {!!x.convocations.length && <Badge tone="ok">Convoqué(e)</Badge>}
                </li>
                {gap && (
                  <li className="pause">
                    <strong>{time(gap.debut)}</strong> Pause jusqu’à {time(gap.fin)}
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>
      )}
      {sorted.length > 0 && (
        <p className="small muted">{dayLabel(sorted[0].debut)}</p>
      )}
      {waiting.length > 0 && !closed && (
        <p className="notice small">
          {waiting.length} candidat(s) de ce jury n’ont pas encore d’heure de passage.
        </p>
      )}
      {!closed && (waiting.length > 0 || open) && (
        <form
          className="question-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const d = fd(e.currentTarget);
            const pauseDebut = val(d, "pauseDebut");
            const pauseFin = val(d, "pauseFin");
            void a.run(async () => {
              if (!pauseDebut !== !pauseFin)
                throw new Error("Indiquez le début et la fin de la pause, ou laissez les deux vides.");
              const r = await send<{ planifies: number }>(
                "sessions-concours/" + plan.id + "/commissions/" + jury.id + "/oral",
                "POST",
                {
                  lieu: val(d, "lieu"),
                  debut: toCasablanca(val(d, "jour"), val(d, "debut")),
                  duree: Number(val(d, "duree")),
                  ...(pauseDebut && pauseFin
                    ? {
                        pauseDebut: toCasablanca(val(d, "jour"), pauseDebut),
                        pauseFin: toCasablanca(val(d, "jour"), pauseFin),
                      }
                    : {}),
                },
              );
              setOpen(false);
              await refresh();
              a.setMessage(r.planifies + " passage(s) planifié(s).");
            }, "Passages planifiés.");
          }}
        >
          <Field label="Jour" help="Le jour où ce jury fait passer les entretiens.">
            <input type="date" name="jour" required defaultValue={start?.day} />
          </Field>
          <Field
            label="Premier passage"
            help="L’heure du premier entretien. Les candidats suivants passent les uns après les autres. Si des candidats sont déjà convoqués, les nouveaux passent après eux."
          >
            <input type="time" name="debut" required defaultValue={start?.hm ?? "09:00"} />
          </Field>
          <Field label="Durée d’un entretien (minutes)" help="Le temps prévu par candidat, battement entre deux candidats compris. Exemple : 30.">
            <input type="number" name="duree" required min={5} max={240} defaultValue={30} />
          </Field>
          <Field
            label="Début de la pause"
            help="La pause du jury (déjeuner, par exemple). Aucun entretien n’a lieu pendant la pause : le candidat suivant passe à la fin de la pause. Laissez les deux heures vides pour ne pas faire de pause."
          >
            <input type="time" name="pauseDebut" defaultValue="12:30" />
          </Field>
          <Field label="Fin de la pause" help="L’heure de reprise des entretiens après la pause.">
            <input type="time" name="pauseFin" defaultValue="13:30" />
          </Field>
          <Field label="Salle" help="Le lieu indiqué sur la convocation.">
            <input
              name="lieu"
              required
              maxLength={200}
              defaultValue={slot?.lieu ?? "Salle " + jury.libelle.replace(/^Jury\s+/i, "")}
            />
          </Field>
          <div className="form-actions">
            <button className="primary" disabled={a.busy || !jury.president_id || !people.length}>
              {rows.length ? "Planifier les candidats restants" : "Planifier les passages"}
            </button>
          </div>
        </form>
      )}
      {!closed && !waiting.length && !open && rows.some((x) => !x.convocations.length) && (
        <button className="text-button" onClick={() => setOpen(true)}>
          Changer le jour, l’heure ou la salle
        </button>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*            Étapes 3 et 6 : présences à l’écrit et à l’oral (facultatif)       */
/* -------------------------------------------------------------------------- */

function PresenceStep({
  plan,
  refresh,
  closed,
  go,
  type,
}: Ctx & { type: "ecrit" | "oral" }) {
  const a = useAction();
  const written = type === "ecrit";
  const rows = plan.affectations
    .filter((x) => x.type === type)
    .sort((x, y) => x.debut.localeCompare(y.debut) || x.candidat.localeCompare(y.candidat));
  if (!rows.length)
    return written ? (
      <Missing
        text="Inscrivez d’abord les candidats à l’épreuve écrite."
        action="Aller à l’étape 2"
        onClick={() => go(STEP.ecrit)}
      />
    ) : (
      <Missing
        text="Planifiez d’abord les passages à l’entretien oral."
        action="Aller à l’étape 5"
        onClick={() => go(STEP.oral)}
      />
    );
  const noted = rows.filter((x) => x.presence).length;
  return (
    <section className="panel">
      <h2 className="with-help">
        {written ? "Présences à l’épreuve écrite" : "Présences à l’entretien oral"} (facultatif)
        <Help text="Indiquez si un candidat était absent : son résultat reste alors « en attente » (aucun zéro automatique). Vous pouvez aussi signaler un incident (retard, malaise…)." />
      </h2>
      <p className="muted small">
        {noted} présence(s) notée(s) sur {rows.length} candidat(s).
      </p>
      <Feedback {...a} />
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Candidat</th>
              <th>Épreuve et horaire</th>
              <th>Présence</th>
              <th>Incidents</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <PresenceRow key={x.id} assignment={x} closed={closed} action={a} refresh={refresh} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function PresenceRow({
  assignment: x,
  closed,
  action: a,
  refresh,
}: {
  assignment: Assignment;
  closed: boolean;
  action: ReturnType<typeof useAction>;
  refresh: () => Promise<unknown>;
}) {
  const [correcting, setCorrecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [incident, setIncident] = useState(false);
  const [text, setText] = useState("");
  const save = (statut: string, motif: string) =>
    void a.run(
      async () => {
        await send("affectations/" + x.id + "/presence", "PUT", { statut, motif });
        setCorrecting(null);
        setReason("");
        await refresh();
      },
      x.candidat + " : " + label(labels.presence, statut).toLowerCase() + ".",
    );
  return (
    <>
      <tr>
        <td>
          <strong>{x.candidat}</strong>
          <small>{x.candidat_code}</small>
        </td>
        <td>
          {x.epreuve}
          <small>
            {x.type === "oral" ? dayLabel(x.debut) + " à " + time(x.debut) : slotWhen(x.debut, x.fin)} ·{" "}
            {x.lieu}
          </small>
        </td>
        <td>
          <div className="toggle-group" role="group" aria-label={"Présence de " + x.candidat}>
            {["present", "absent"].map((s) => (
              <button
                key={s}
                type="button"
                className={"toggle" + (x.presence === s ? " on " + s : "")}
                aria-pressed={x.presence === s}
                disabled={closed || a.busy}
                onClick={() => {
                  if (x.presence === s) return;
                  if (!x.presence) save(s, "");
                  else setCorrecting(s);
                }}
              >
                {labels.presence[s]}
              </button>
            ))}
          </div>
        </td>
        <td>
          {x.incidents.length > 0 && <small>{x.incidents.length} incident(s)</small>}
          <button type="button" className="text-button" onClick={() => setIncident((v) => !v)}>
            {incident ? "Fermer" : x.incidents.length ? "Voir / signaler" : closed ? "" : "Signaler un incident"}
          </button>
        </td>
      </tr>
      {correcting && (
        <tr className="edit-row">
          <td colSpan={4}>
            <form
              className="inline-row"
              onSubmit={(e) => {
                e.preventDefault();
                save(correcting, reason);
              }}
            >
              <Field
                label={"Raison du changement en « " + labels.presence[correcting] + " » (facultatif)"}
                help="La présence était déjà enregistrée. Si vous indiquez une raison, elle est conservée dans l’historique."
              >
                <input
                  maxLength={2000}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ex. erreur de saisie, arrivé en retard…"
                />
              </Field>
              <div className="form-actions">
                <button className="primary" disabled={a.busy}>
                  Confirmer
                </button>
                <button type="button" className="secondary" onClick={() => setCorrecting(null)}>
                  Annuler
                </button>
              </div>
            </form>
          </td>
        </tr>
      )}
      {incident && (
        <tr className="edit-row">
          <td colSpan={4}>
            {x.incidents.map((i) => (
              <p key={i.id} className="incident">
                {i.description}
                <small className="m2-muted">
                  {i.auteur} · {dateTime(i.date_action)}
                </small>
              </p>
            ))}
            {!closed && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void a.run(async () => {
                    await send("affectations/" + x.id + "/incidents", "POST", { description: text });
                    setText("");
                    await refresh();
                  }, "Incident enregistré.");
                }}
              >
                <Field
                  label="Décrire l’incident (facultatif)"
                  help="Ce qui s’est passé, en quelques mots. La date et votre nom sont ajoutés automatiquement."
                >
                  <textarea maxLength={4000} rows={2} value={text} onChange={(e) => setText(e.target.value)} />
                </Field>
                <div className="form-actions">
                  <button className="primary" disabled={a.busy}>
                    Enregistrer l’incident
                  </button>
                </div>
              </form>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                         Étape 7 : notes et résultats                         */
/* -------------------------------------------------------------------------- */

function ResultsStep({ plan, canConfigure }: Ctx) {
  const by = (type: string) => {
    const evs = plan.affectations.filter((x) => x.type === type).flatMap((x) => x.evaluations);
    const graders = new Map<string, { name: string; total: number; done: number }>();
    for (const e of evs) {
      const g = graders.get(e.evaluateur_id) ?? { name: e.name, total: 0, done: 0 };
      g.total++;
      if (e.etat === "validee") g.done++;
      graders.set(e.evaluateur_id, g);
    }
    return { total: evs.length, done: evs.filter((e) => e.etat === "validee").length, graders: [...graders.values()] };
  };
  const written = by("ecrit"),
    oral = by("oral");
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Avancement des notes
          <Help text="L’évaluateur de l’épreuve écrite saisit une note sur 20 par copie. Le président de chaque jury saisit la note de l’oral avec la grille. Les résultats se calculent dès que les deux notes d’un candidat sont validées." />
        </h2>
        <div className="two-col">
          {[
            ["Épreuve écrite", written],
            ["Entretien oral", oral],
          ].map(([title, s]) => {
            const x = s as ReturnType<typeof by>;
            return (
              <div key={title as string}>
                <h3>
                  {title as string} : {x.done} / {x.total} validée(s)
                </h3>
                <ul className="plain">
                  {x.graders.map((g) => (
                    <li key={g.name}>
                      {g.name} : {g.done} / {g.total}{" "}
                      {g.done === g.total ? <Badge tone="ok">Terminé</Badge> : <Badge tone="wait">En cours</Badge>}
                    </li>
                  ))}
                  {!x.graders.length && <li className="muted">Aucune note attendue pour l’instant.</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
      <Results plan={plan} canConfigure={canConfigure} />
    </>
  );
}
