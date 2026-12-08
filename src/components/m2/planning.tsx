"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  dayLabel,
  dateTime,
  slotWhen,
  fromCasablanca,
  toCasablanca,
  runEach,
  dateOnly,
  type Session,
  type Plan,
  type Options,
  type Exam,
  type Commission,
  type Slot,
  type Assignment,
} from "./common";
import { Results } from "./results";
import { AssignmentReview } from "./review";

const STEPS = [
  { title: "Épreuves et jurys", hint: "Quoi, et qui note" },
  { title: "Horaires", hint: "Quand et où" },
  { title: "Candidats", hint: "Qui passe quelle épreuve" },
  { title: "Convocations", hint: "Prévenir les candidats" },
  { title: "Présences", hint: "Le jour de l’épreuve" },
  { title: "Résultats", hint: "Notes finales et export" },
];

/** Avancement calculé à partir des données de la session : rien à cocher à la main. */
function progress(p: Plan) {
  const noGrid = p.epreuves.find((e) => !e.grille_version_id);
  const noSlot = p.epreuves.find(
    (e) => !p.creneaux.some((c) => c.epreuve_id === e.id),
  );
  const evaluations = p.affectations.flatMap((a) => a.evaluations);
  const validated = evaluations.filter((e) => e.etat === "validee").length;
  const missingConvocation = p.affectations.filter(
    (a) => !a.convocations.length,
  ).length;
  const missingPresence = p.affectations.filter((a) => !a.presence).length;
  const done = [
    p.epreuves.length > 0 && !noGrid && p.commissions.length > 0,
    p.epreuves.length > 0 && !noSlot,
    p.affectations.length > 0,
    p.affectations.length > 0 && missingConvocation === 0,
    p.affectations.length > 0 && missingPresence === 0,
    evaluations.length > 0 &&
      validated === evaluations.length &&
      missingPresence === 0,
  ];
  let next = done.findIndex((d) => !d);
  if (next < 0) next = 5;
  const todo = [
    !p.epreuves.length
      ? "Ajoutez la première épreuve du concours (par exemple l’épreuve écrite)."
      : noGrid
        ? "Choisissez une grille de notation pour l’épreuve « " +
          noGrid.libelle +
          " »."
        : "Créez un jury : les personnes qui vont noter les candidats.",
    noSlot
      ? "Indiquez le jour, l’heure et la salle de l’épreuve « " +
        noSlot?.libelle +
        " »."
      : "",
    p.candidats.length
      ? "Inscrivez les candidats acceptés aux épreuves."
      : "Aucun dossier n’est encore accepté (recevable) dans cette campagne. Ouvrez « Candidatures » pour déclarer des dossiers recevables.",
    "Créez les convocations : " +
      missingConvocation +
      " candidat(s) n’en ont pas encore.",
    "Le jour de l’épreuve, indiquez qui est présent ou absent (" +
      missingPresence +
      " restant(s)).",
    evaluations.length && validated < evaluations.length
      ? "Les évaluateurs ont validé " +
        validated +
        " évaluation(s) sur " +
        evaluations.length +
        ". Les résultats seront complets quand tout sera validé."
      : "Tout est prêt : consultez puis exportez les résultats.",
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
      <p className="eyebrow">COORDINATION EMBA</p>
      <h1>Concours écrit et oral</h1>
      <p className="lead">
        Organisez le concours en suivant les étapes dans l’ordre. Le cadre jaune
        vous indique toujours la prochaine chose à faire. Survolez ou touchez
        les <span className="help-inline">?</span> pour une explication.
      </p>
      {!allowed && (
        <p className="error">Cet espace est réservé à la coordination.</p>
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
                help="Une session correspond à un concours (par exemple « Concours de janvier 2027 »). Choisissez celle que vous voulez organiser."
              >
                <select
                  value={current}
                  onChange={(e) => choose(e.target.value)}
                >
                  {items.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.libelle} · {s.campagne} ·{" "}
                      {label(labels.session, s.etat)}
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
            <NewSession
              options={options.data}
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

function NewSession({
  options,
  first,
  onCreated,
}: {
  options: Options;
  first: boolean;
  onCreated: (id: string) => Promise<void>;
}) {
  const a = useAction();
  const single = options.campagnes.length === 1;
  return (
    <section className="panel">
      <h2>{first ? "Commencez par créer une session" : "Nouvelle session"}</h2>
      <p className="muted">
        Une session regroupe toutes les épreuves d’un même concours. Vous
        pourrez modifier ces informations plus tard.
      </p>
      <Feedback {...a} />
      {options.campagnes.length === 0 ? (
        <p className="notice">
          Aucune campagne ne vous est attribuée. Demandez à l’administrateur de
          vous donner accès à une campagne (menu « Comptes et rôles »).
        </p>
      ) : (
        <form
          className="question-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const d = fd(e.currentTarget);
            if (val(d, "fin") < val(d, "debut")) {
              a.setError("Le dernier jour doit être après le premier jour.");
              return;
            }
            void a.run(async () => {
              const s = await send<Session>("sessions-concours", "POST", {
                campagneId: val(d, "campagne"),
                libelle: val(d, "libelle"),
                debuteLe: val(d, "debut"),
                finitLe: val(d, "fin"),
              });
              await onCreated(s.id);
            }, "Session créée.");
          }}
        >
          <Field
            label="Campagne"
            help="La campagne de candidature d’où viennent les candidats. Seuls ses dossiers acceptés pourront être inscrits."
          >
            <select
              required
              name="campagne"
              defaultValue={single ? options.campagnes[0].id : ""}
            >
              {!single && <option value="">Choisir…</option>}
              {options.campagnes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Nom de la session"
            help="Un nom simple pour la reconnaître. Exemple : « Concours de janvier 2027 »."
          >
            <input
              name="libelle"
              required
              maxLength={200}
              placeholder="Ex. Concours de janvier 2027"
            />
          </Field>
          <Field
            label="Premier jour"
            help="Le premier jour où une épreuve a lieu."
          >
            <input type="date" name="debut" required />
          </Field>
          <Field
            label="Dernier jour"
            help="Le dernier jour d’épreuve. Tous les horaires devront se situer entre ces deux dates."
          >
            <input type="date" name="fin" required />
          </Field>
          <div className="form-actions">
            <button className="primary" disabled={a.busy}>
              Créer la session
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function SessionWorkspace({
  id,
  options,
  onChanged,
  canConfigure,
}: {
  id: string;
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
  const ctx: Ctx = {
    plan,
    options,
    refresh: r.refresh,
    closed,
    canConfigure,
    go,
  };
  return (
    <>
      <SessionSummary
        plan={plan}
        refresh={async () => {
          await r.refresh();
          await onChanged();
        }}
      />
      <Feedback error={r.error} />
      {closed ? (
        <p className="notice">
          Cette session est terminée : vous pouvez tout consulter et exporter,
          mais plus rien modifier.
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
        {active === 0 && <PrepareStep {...ctx} />}
        {active === 1 && <SlotsStep {...ctx} />}
        {active === 2 && <CandidatesStep {...ctx} />}
        {active === 3 && <ConvocationsStep {...ctx} />}
        {active === 4 && <PresenceStep {...ctx} />}
        {active === 5 && <Results plan={plan} canConfigure={canConfigure} />}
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
  refresh,
}: {
  plan: Plan;
  refresh: () => Promise<unknown>;
}) {
  const [editing, setEditing] = useState(false);
  const a = useAction();
  return (
    <section className="panel session-summary">
      <div className="session-summary-head">
        <div>
          <h2>{plan.libelle}</h2>
          <p className="muted">
            {plan.campagne} · du {dayLabel(dateOnly(plan.debute_le))} au{" "}
            {dayLabel(dateOnly(plan.finit_le))}
          </p>
        </div>
        <div className="actions">
          <Badge tone={plan.etat === "cloturee" ? "warn" : undefined}>
            {label(labels.session, plan.etat)}
          </Badge>
          {plan.etat !== "cloturee" && (
            <button className="secondary" onClick={() => setEditing((v) => !v)}>
              {editing ? "Fermer" : "Modifier la session"}
            </button>
          )}
        </div>
      </div>
      <Feedback {...a} />
      {editing && (
        <form
          className="question-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const d = fd(e.currentTarget);
            if (
              val(d, "etat") === "cloturee" &&
              !window.confirm(
                "Terminer la session est définitif : plus aucune modification ne sera possible. Continuer ?",
              )
            )
              return;
            void a.run(async () => {
              await send("sessions-concours/" + plan.id, "PATCH", {
                revision: plan.revision,
                libelle: val(d, "libelle"),
                debuteLe: val(d, "debut"),
                finitLe: val(d, "fin"),
                etat: val(d, "etat"),
              });
              setEditing(false);
              await refresh();
            }, "Session enregistrée.");
          }}
        >
          <Field
            label="Nom de la session"
            help="Le nom qui apparaît sur les convocations et dans les exports."
          >
            <input
              name="libelle"
              defaultValue={plan.libelle}
              required
              maxLength={200}
            />
          </Field>
          <Field
            label="État"
            help="En préparation : vous organisez. En cours : le concours a commencé. Terminée : tout est figé, plus aucune modification n’est possible (définitif)."
          >
            <select name="etat" defaultValue={plan.etat}>
              <option value="preparation">En préparation</option>
              <option value="ouverte">En cours</option>
              <option value="cloturee">Terminée (définitif)</option>
            </select>
          </Field>
          <Field
            label="Premier jour"
            help="Le premier jour où une épreuve a lieu."
          >
            <input
              type="date"
              name="debut"
              required
              defaultValue={dateOnly(plan.debute_le)}
            />
          </Field>
          <Field
            label="Dernier jour"
            help="Le dernier jour d’épreuve. Les horaires déjà créés doivent rester entre ces deux dates."
          >
            <input
              type="date"
              name="fin"
              required
              defaultValue={dateOnly(plan.finit_le)}
            />
          </Field>
          <div className="form-actions">
            <button className="primary" disabled={a.busy}>
              Enregistrer
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function Missing({
  text,
  action,
  onClick,
}: {
  text: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <section className="panel empty-step">
      <p>{text}</p>
      <button className="primary" onClick={onClick}>
        {action}
      </button>
    </section>
  );
}

/* ---------- Étape 1 : épreuves et jurys ---------- */

function PrepareStep(ctx: Ctx) {
  return (
    <div className="two-col">
      <ExamsPanel {...ctx} />
      <JuriesPanel {...ctx} />
    </div>
  );
}
const examDefaults: Record<string, string> = {
  ecrit: "Épreuve écrite",
  oral: "Épreuve orale",
};
function gridName(e: Exam, options: Options) {
  const g = options.grilles.find((g) => g.id === e.grille_version_id);
  return g
    ? g.libelle + " (version " + g.numero + ")"
    : e.grille_code + " v" + e.grille_numero;
}
function ExamsPanel({ plan, options, refresh, closed, canConfigure }: Ctx) {
  const [edit, setEdit] = useState<Exam | "new" | null>(
    plan.epreuves.length === 0 && !closed ? "new" : null,
  );
  const a = useAction();
  return (
    <section className="panel">
      <h2 className="with-help">
        Épreuves
        <Help text="Une épreuve est un examen du concours, par exemple l’épreuve écrite et l’entretien oral." />
      </h2>
      <Feedback {...a} />
      {plan.epreuves.length === 0 && edit !== "new" && (
        <p className="muted">Aucune épreuve pour l’instant.</p>
      )}
      <ul className="item-list">
        {plan.epreuves.map((e) => (
          <li key={e.id}>
            <span>
              <strong>{e.libelle}</strong>{" "}
              <Badge>{label(labels.type, e.type)}</Badge>
              <small className={e.grille_version_id ? "m2-muted" : "warn-text"}>
                {e.grille_version_id
                  ? "Grille : " + gridName(e, options)
                  : "⚠ Grille de notation à choisir"}
              </small>
            </span>
            {!closed && (
              <button
                className="secondary small-button"
                onClick={() => setEdit(e)}
              >
                Modifier
              </button>
            )}
          </li>
        ))}
      </ul>
      {edit ? (
        <ExamForm
          key={edit === "new" ? "new" : edit.id}
          exam={edit === "new" ? null : edit}
          plan={plan}
          options={options}
          canConfigure={canConfigure}
          action={a}
          onDone={async (saved) => {
            if (saved) await refresh();
            setEdit(null);
          }}
        />
      ) : (
        !closed && (
          <button className="secondary" onClick={() => setEdit("new")}>
            + Ajouter une épreuve
          </button>
        )
      )}
    </section>
  );
}
function ExamForm({
  exam,
  plan,
  options,
  canConfigure,
  action: a,
  onDone,
}: {
  exam: Exam | null;
  plan: Plan;
  options: Options;
  canConfigure: boolean;
  action: ReturnType<typeof useAction>;
  onDone: (saved: boolean) => Promise<void>;
}) {
  const hasWritten = plan.epreuves.some((e) => e.type === "ecrit");
  const [type, setType] = useState(
    exam?.type || (hasWritten ? "oral" : "ecrit"),
  );
  const [name, setName] = useState(exam?.libelle || examDefaults[type]);
  const [grid, setGrid] = useState(
    exam?.grille_version_id ||
      (options.grilles.length === 1 ? options.grilles[0].id : ""),
  );
  return (
    <form
      className="inline-form"
      onSubmit={(e) => {
        e.preventDefault();
        void a.run(
          async () => {
            const b = { libelle: name, type, grilleVersionId: grid || null };
            await send(
              exam
                ? "epreuves/" + exam.id
                : "sessions-concours/" + plan.id + "/epreuves",
              exam ? "PATCH" : "POST",
              exam ? { ...b, revision: exam.revision } : b,
            );
            await onDone(true);
          },
          exam ? "Épreuve modifiée." : "Épreuve ajoutée.",
        );
      }}
    >
      <h3>{exam ? "Modifier l’épreuve" : "Nouvelle épreuve"}</h3>
      <Group
        label="Type"
        help="Écrit : le candidat rend une copie. Oral : il passe un entretien devant un jury."
      >
        <div className="segmented">
          {["ecrit", "oral"].map((t) => (
            <label key={t}>
              <input
                type="radio"
                name="type"
                checked={type === t}
                onChange={() => {
                  if (!name || name === examDefaults[type])
                    setName(examDefaults[t]);
                  setType(t);
                }}
              />
              {labels.type[t]}
            </label>
          ))}
        </div>
      </Group>
      <Field
        label="Nom de l’épreuve"
        help="Le nom que verront le candidat (sur sa convocation) et les évaluateurs."
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={200}
        />
      </Field>
      <Field
        label="Grille de notation"
        help="La liste des critères que l’évaluateur va noter (par exemple « Analyse » sur 20). Les grilles sont préparées par l’administration fonctionnelle."
      >
        <select value={grid} onChange={(e) => setGrid(e.target.value)}>
          <option value="">
            {options.grilles.length
              ? "Choisir une grille…"
              : "Aucune grille disponible pour l’instant"}
          </option>
          {options.grilles.map((g) => (
            <option key={g.id} value={g.id}>
              {g.libelle} (version {g.numero})
            </option>
          ))}
          {exam?.grille_version_id &&
            !options.grilles.some((g) => g.id === exam.grille_version_id) && (
              <option value={exam.grille_version_id}>
                {exam.grille_code} v{exam.grille_numero} (ancienne version)
              </option>
            )}
        </select>
      </Field>
      {!options.grilles.length && (
        <p className="notice small">
          Aucune grille de notation n’est publiée.{" "}
          {canConfigure ? (
            <Link href="/configuration">Créer une grille</Link>
          ) : (
            "Demandez à l’administration fonctionnelle d’en publier une (menu « Grilles et règles »)."
          )}{" "}
          Vous pouvez créer l’épreuve maintenant et choisir la grille plus tard.
        </p>
      )}
      <div className="form-actions">
        <button className="primary" disabled={a.busy}>
          {exam ? "Enregistrer" : "Ajouter l’épreuve"}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => void onDone(false)}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
function JuriesPanel({ plan, options, refresh, closed }: Ctx) {
  const [edit, setEdit] = useState<Commission | "new" | null>(
    plan.commissions.length === 0 && plan.epreuves.length > 0 && !closed
      ? "new"
      : null,
  );
  const a = useAction();
  return (
    <section className="panel">
      <h2 className="with-help">
        Jurys
        <Help text="Un jury (appelé aussi « commission ») est le groupe de personnes qui corrigent les copies ou font passer l’oral." />
      </h2>
      <Feedback {...a} />
      {plan.commissions.length === 0 && edit !== "new" && (
        <p className="muted">Aucun jury pour l’instant.</p>
      )}
      <ul className="item-list">
        {plan.commissions.map((c) => (
          <li key={c.id}>
            <span>
              <strong>{c.libelle}</strong>
              <small className="m2-muted">
                {c.membres.map((m) => m.name).join(", ")}
              </small>
            </span>
            {!closed && (
              <button
                className="secondary small-button"
                onClick={() => setEdit(c)}
              >
                Modifier
              </button>
            )}
          </li>
        ))}
      </ul>
      {edit ? (
        <JuryForm
          key={edit === "new" ? "new" : edit.id}
          jury={edit === "new" ? null : edit}
          plan={plan}
          options={options}
          action={a}
          onDone={async (saved) => {
            if (saved) await refresh();
            setEdit(null);
          }}
        />
      ) : (
        !closed && (
          <button className="secondary" onClick={() => setEdit("new")}>
            + Ajouter un jury
          </button>
        )
      )}
    </section>
  );
}
function JuryForm({
  jury,
  plan,
  options,
  action: a,
  onDone,
}: {
  jury: Commission | null;
  plan: Plan;
  options: Options;
  action: ReturnType<typeof useAction>;
  onDone: (saved: boolean) => Promise<void>;
}) {
  const [name, setName] = useState(
    jury?.libelle ||
      "Jury " + String.fromCharCode(65 + (plan.commissions.length % 26)),
  );
  const [members, setMembers] = useState<string[]>(
    jury?.membres.map((m) => m.id) || [],
  );
  const [q, setQ] = useState("");
  const shown = options.evaluateurs.filter(
    (u) =>
      members.includes(u.id) ||
      (u.name + " " + u.email).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <form
      className="inline-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!members.length) {
          a.setError("Cochez au moins un membre du jury.");
          return;
        }
        void a.run(
          async () => {
            const b = { libelle: name, evaluateurIds: members };
            await send(
              "sessions-concours/" +
                plan.id +
                "/commissions" +
                (jury ? "/" + jury.id : ""),
              jury ? "PATCH" : "POST",
              jury ? { ...b, revision: jury.revision } : b,
            );
            await onDone(true);
          },
          jury ? "Jury modifié." : "Jury ajouté.",
        );
      }}
    >
      <h3>{jury ? "Modifier le jury" : "Nouveau jury"}</h3>
      <Field
        label="Nom du jury"
        help="Un nom pour reconnaître ce jury. Exemple : « Jury A »."
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={200}
        />
      </Field>
      <Group
        label="Membres du jury"
        help="Cochez les personnes qui notent dans ce jury. Seuls les comptes ayant le rôle « Évaluateur » apparaissent ici."
      >
        {options.evaluateurs.length > 8 && (
          <input
            className="list-filter"
            aria-label="Rechercher un évaluateur"
            placeholder="Rechercher un nom…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        )}
        <div className="check-list">
          {shown.map((u) => (
            <label className="m2-check" key={u.id}>
              <input
                type="checkbox"
                checked={members.includes(u.id)}
                onChange={(e) =>
                  setMembers((old) =>
                    e.target.checked
                      ? [...old, u.id]
                      : old.filter((id) => id !== u.id),
                  )
                }
              />
              <span>
                {u.name} <small className="m2-muted inline">{u.email}</small>
              </span>
            </label>
          ))}
        </div>
        {options.evaluateurs.length === 0 && (
          <p className="notice small">
            Aucun compte Évaluateur n’existe encore. Demandez à l’administrateur
            d’en créer un (menu « Comptes et rôles »).
          </p>
        )}
      </Group>
      <div className="form-actions">
        <button className="primary" disabled={a.busy}>
          {jury ? "Enregistrer" : "Ajouter le jury"}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => void onDone(false)}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

/* ---------- Étape 2 : horaires ---------- */

function SlotsStep({ plan, refresh, closed, go }: Ctx) {
  const [edit, setEdit] = useState<Slot | "new" | null>(
    plan.creneaux.length === 0 && !closed ? "new" : null,
  );
  const a = useAction();
  if (!plan.epreuves.length || !plan.commissions.length)
    return (
      <Missing
        text="Avant de créer un horaire, ajoutez au moins une épreuve et un jury."
        action="Aller à l’étape 1"
        onClick={() => go(0)}
      />
    );
  return (
    <section className="panel">
      <h2 className="with-help">
        Horaires des épreuves
        <Help text="Un horaire dit quand et où se passe une épreuve, et quel jury s’en occupe. Une épreuve peut avoir plusieurs horaires (une salle par groupe, par exemple)." />
      </h2>
      <p className="muted">
        Pour chaque épreuve : le jour, l’heure, la salle et le jury.
      </p>
      <Feedback {...a} />
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Épreuve</th>
              <th>Jour et heure</th>
              <th>Lieu</th>
              <th>Jury</th>
              <th>Inscrits</th>
              <th>
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {plan.epreuves.flatMap((e) => {
              const slots = plan.creneaux.filter((c) => c.epreuve_id === e.id);
              if (!slots.length)
                return [
                  <tr key={e.id}>
                    <td>{e.libelle}</td>
                    <td colSpan={5} className="warn-text">
                      ⚠ Pas encore d’horaire
                    </td>
                  </tr>,
                ];
              return slots.map((c) => (
                <tr key={c.id}>
                  <td>{e.libelle}</td>
                  <td>{slotWhen(c.debut, c.fin)}</td>
                  <td>{c.lieu}</td>
                  <td>{c.commission}</td>
                  <td>
                    {
                      plan.affectations.filter((x) => x.creneau_id === c.id)
                        .length
                    }
                  </td>
                  <td>
                    {!closed && (
                      <button
                        className="secondary small-button"
                        onClick={() => setEdit(c)}
                      >
                        Modifier
                      </button>
                    )}
                  </td>
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>
      {edit ? (
        <SlotForm
          key={edit === "new" ? "new" : edit.id}
          slot={edit === "new" ? null : edit}
          plan={plan}
          action={a}
          onDone={async (saved) => {
            if (saved) await refresh();
            setEdit(null);
          }}
        />
      ) : (
        !closed && (
          <button className="secondary" onClick={() => setEdit("new")}>
            + Ajouter un horaire
          </button>
        )
      )}
    </section>
  );
}
function SlotForm({
  slot,
  plan,
  action: a,
  onDone,
}: {
  slot: Slot | null;
  plan: Plan;
  action: ReturnType<typeof useAction>;
  onDone: (saved: boolean) => Promise<void>;
}) {
  const firstDay = dateOnly(plan.debute_le),
    lastDay = dateOnly(plan.finit_le);
  const start = slot ? fromCasablanca(slot.debut) : null,
    end = slot ? fromCasablanca(slot.fin) : null;
  const firstWithout =
    plan.epreuves.find((e) => !plan.creneaux.some((c) => c.epreuve_id === e.id))
      ?.id || plan.epreuves[0]?.id;
  const [exam, setExam] = useState(slot?.epreuve_id || firstWithout || "");
  const [jury, setJury] = useState(
    slot?.commission_id ||
      (plan.commissions.length === 1 ? plan.commissions[0].id : ""),
  );
  const [place, setPlace] = useState(slot?.lieu || "");
  const [day, setDay] = useState(start?.day || firstDay);
  const [from, setFrom] = useState(start?.hm || "09:00");
  const [to, setTo] = useState(end?.hm || "12:00");
  return (
    <form
      className="inline-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (to <= from) {
          a.setError("L’heure de fin doit être après l’heure de début.");
          return;
        }
        void a.run(
          async () => {
            const b = {
              commissionId: jury,
              lieu: place,
              debut: toCasablanca(day, from),
              fin: toCasablanca(day, to),
            };
            await send(
              "epreuves/" +
                (slot?.epreuve_id || exam) +
                "/creneaux" +
                (slot ? "/" + slot.id : ""),
              slot ? "PATCH" : "POST",
              slot ? { ...b, revision: slot.revision } : b,
            );
            await onDone(true);
          },
          slot ? "Horaire modifié." : "Horaire ajouté.",
        );
      }}
    >
      <h3>{slot ? "Modifier l’horaire" : "Nouvel horaire"}</h3>
      <div className="question-grid">
        <Field label="Épreuve" help="L’examen qui a lieu à cet horaire.">
          <select
            required
            value={exam}
            disabled={!!slot}
            onChange={(e) => setExam(e.target.value)}
          >
            <option value="">Choisir…</option>
            {plan.epreuves.map((e) => (
              <option key={e.id} value={e.id}>
                {e.libelle}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Jury"
          help="Le jury qui s’occupe de l’épreuve à cet horaire. Ses membres noteront les candidats inscrits ici."
        >
          <select
            required
            value={jury}
            onChange={(e) => setJury(e.target.value)}
          >
            <option value="">Choisir…</option>
            {plan.commissions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.libelle}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Lieu"
          help="La salle ou l’adresse. Elle sera écrite sur la convocation. Exemple : « Salle B12 »."
        >
          <input
            required
            maxLength={200}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="Ex. Salle B12"
          />
        </Field>
        <Field
          label="Jour"
          help={
            "Le jour de l’épreuve. Il doit être entre le premier et le dernier jour de la session (" +
            dayLabel(firstDay) +
            " – " +
            dayLabel(lastDay) +
            ")."
          }
        >
          <input
            type="date"
            required
            min={firstDay}
            max={lastDay}
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
        </Field>
        <Field
          label="Heure de début"
          help="L’heure à laquelle l’épreuve commence (heure du Maroc)."
        >
          <input
            type="time"
            required
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </Field>
        <Field
          label="Heure de fin"
          help="L’heure à laquelle l’épreuve se termine (heure du Maroc)."
        >
          <input
            type="time"
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </Field>
      </div>
      <div className="form-actions">
        <button className="primary" disabled={a.busy}>
          {slot ? "Enregistrer" : "Ajouter l’horaire"}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => void onDone(false)}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

/* ---------- Étape 3 : inscription des candidats ---------- */

const slotLabel = (c: Slot) =>
  c.epreuve +
  " — " +
  slotWhen(c.debut, c.fin) +
  " · " +
  c.lieu +
  " · " +
  c.commission;
const locked = (x: Assignment) =>
  x.convocations.length > 0 || x.evaluations.some((e) => e.etat === "validee");

function CandidatesStep(ctx: Ctx) {
  const { plan, closed, go } = ctx;
  if (!plan.creneaux.length)
    return (
      <Missing
        text="Créez d’abord au moins un horaire : un candidat est toujours inscrit sur un horaire précis."
        action="Aller à l’étape 2"
        onClick={() => go(1)}
      />
    );
  return (
    <>
      {!closed && <EnrollPanel {...ctx} />}
      <EnrolledPanel {...ctx} />
    </>
  );
}
function EnrollPanel({ plan, refresh }: Ctx) {
  const [slotId, setSlotId] = useState(
    plan.creneaux.length === 1 ? plan.creneaux[0].id : "",
  );
  const a = useAction();
  const slot = plan.creneaux.find((s) => s.id === slotId);
  return (
    <section className="panel">
      <h2 className="with-help">
        Inscrire des candidats
        <Help text="Inscrire un candidat, c’est lui attribuer une épreuve, un horaire et les évaluateurs qui le noteront." />
      </h2>
      <Feedback {...a} />
      {plan.candidats.length === 0 ? (
        <p className="notice">
          Aucun dossier accepté pour l’instant. Un candidat apparaît ici quand
          son dossier est déclaré « Recevable » dans{" "}
          <Link href="/coordination">Candidatures</Link>.
        </p>
      ) : (
        <>
          <Field
            label="1. Horaire"
            help="Choisissez l’épreuve et l’horaire auxquels inscrire les candidats."
          >
            <select value={slotId} onChange={(e) => setSlotId(e.target.value)}>
              <option value="">Choisir un horaire…</option>
              {plan.creneaux.map((c) => (
                <option key={c.id} value={c.id}>
                  {slotLabel(c)}
                </option>
              ))}
            </select>
          </Field>
          {slot && (
            <EnrollForm
              key={slot.id}
              slot={slot}
              plan={plan}
              action={a}
              refresh={refresh}
            />
          )}
        </>
      )}
    </section>
  );
}
/* Regroupement des candidats à inscrire (étape 3). */
type Candidate = Plan["candidats"][number];
const GROUPINGS = {
  aucun: "Sans groupe (ordre alphabétique)",
  experience: "Années d’expérience",
  formation: "Diplôme",
  employeur: "Employeur",
  paquets: "Paquets de même taille",
} as const;
type Grouping = keyof typeof GROUPINGS;
const plain = (v: string) =>
  v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const textOf = (v: unknown) => (typeof v === "string" ? v.trim() : "");
function yearsOf(c: Candidate) {
  const v = c.profil?.experience;
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
const BANDS: [string, number][] = [
  ["Moins de 5 ans", 5],
  ["5 à 9 ans", 10],
  ["10 à 14 ans", 15],
  ["15 ans et plus", Infinity],
];
function profileLine(c: Candidate) {
  const n = yearsOf(c);
  const job = [textOf(c.profil?.position), textOf(c.profil?.company)]
    .filter(Boolean)
    .join(" — ");
  return [
    textOf(c.profil?.degree),
    n === null ? "" : n + " an" + (n > 1 ? "s" : ""),
    job,
  ].filter(Boolean);
}
function matches(c: Candidate, search: string) {
  const q = plain(search);
  if (!q) return true;
  const hay = plain(
    [c.name, c.code, textOf(c.profil?.degree), textOf(c.profil?.school), textOf(c.profil?.position), textOf(c.profil?.company)].join(" "),
  );
  return q.split(/\s+/).every((w) => hay.includes(w));
}
function groupCandidates(list: Candidate[], by: Grouping, size: number) {
  if (by === "aucun") return [{ key: "tous", label: "", items: list }];
  if (by === "paquets") {
    const out: { key: string; label: string; items: Candidate[] }[] = [];
    for (let i = 0; i < list.length; i += size) {
      const items = list.slice(i, i + size);
      out.push({
        key: "p" + i,
        label:
          "Groupe " +
          (out.length + 1) +
          " : " +
          items[0].name +
          (items.length > 1 ? " → " + items[items.length - 1].name : ""),
        items,
      });
    }
    return out;
  }
  const missing = by === "experience" ? "Expérience non renseignée" : by === "formation" ? "Diplôme non renseigné" : "Employeur non renseigné";
  const map = new Map<string, { key: string; label: string; items: Candidate[]; rank: number }>();
  for (const c of list) {
    let label: string;
    let rank = 0;
    if (by === "experience") {
      const n = yearsOf(c);
      const band = n === null ? -1 : BANDS.findIndex(([, max]) => n < max);
      label = band < 0 ? missing : BANDS[band][0];
      rank = band < 0 ? BANDS.length : band;
    } else {
      label = textOf(by === "formation" ? c.profil?.degree : c.profil?.company) || missing;
      rank = label === missing ? 1 : 0;
    }
    const key = plain(label);
    const g = map.get(key) ?? { key, label, items: [], rank };
    g.items.push(c);
    map.set(key, g);
  }
  return [...map.values()].sort(
    (x, y) =>
      x.rank - y.rank ||
      (by === "experience" ? 0 : x.label.localeCompare(y.label, "fr")),
  );
}
function EnrollForm({
  slot,
  plan,
  action: a,
  refresh,
}: {
  slot: Slot;
  plan: Plan;
  action: ReturnType<typeof useAction>;
  refresh: () => Promise<unknown>;
}) {
  const jury = plan.commissions.find((c) => c.id === slot.commission_id);
  const already = new Set(
    plan.affectations
      .filter((x) => x.epreuve_id === slot.epreuve_id)
      .map((x) => x.candidature_id),
  );
  const available = plan.candidats.filter((c) => !already.has(c.id));
  const [picked, setPicked] = useState<string[]>(
    available.length === 1 ? [available[0].id] : [],
  );
  const [evaluators, setEvaluators] = useState<string[]>(
    jury?.membres.map((m) => m.id) || [],
  );
  const [search, setSearch] = useState("");
  const [grouping, setGrouping] = useState<Grouping>("aucun");
  const [size, setSize] = useState(10);
  const [ask, setAsk] = useState("");
  const [asking, setAsking] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const toggle = (list: string[], id: string, on: boolean) =>
    on ? [...list, id] : list.filter((x) => x !== id);
  const visible = available.filter((c) => matches(c, search));
  const groups = groupCandidates(visible, grouping, size);
  const setMany = (ids: string[], on: boolean) =>
    setPicked((old) =>
      on
        ? [...new Set([...old, ...ids])]
        : old.filter((id) => !ids.includes(id)),
    );
  const allVisible = visible.length > 0 && visible.every((c) => picked.includes(c.id));
  const pickWithAssistant = async () => {
    if (!ask.trim() || asking) return;
    setAsking(true);
    setAiNote("");
    a.setError("");
    try {
      const r = await send<{
        etiquettes: string[];
        remarques: string[];
        ids: string[];
      }>("selection/assistant", "POST", { message: ask.trim() });
      const found = new Set(r.ids);
      const hits = available.filter((c) => found.has(c.id)).map((c) => c.id);
      setPicked(hits);
      setSearch("");
      setAiNote(
        (hits.length
          ? hits.length + " candidat(s) coché(s)"
          : "Aucun candidat disponible ici ne correspond") +
          (r.etiquettes.length ? " — critères compris : " + r.etiquettes.join(" · ") : "") +
          "." +
          (r.ids.length > hits.length
            ? " Les autres dossiers trouvés ne sont pas recevables ou sont déjà inscrits à cette épreuve."
            : "") +
          (r.remarques.length ? " " + r.remarques.join(" ") : "") +
          " Vérifiez la liste avant d’inscrire.",
      );
    } catch (e) {
      a.setError(e instanceof Error ? e.message : "L’assistant n’a pas pu répondre.");
    } finally {
      setAsking(false);
    }
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!picked.length) return a.setError("Cochez au moins un candidat.");
        if (!evaluators.length)
          return a.setError("Cochez au moins un évaluateur.");
        void (async () => {
          a.setError("");
          a.setMessage("");
          const chosen = plan.candidats.filter((c) => picked.includes(c.id));
          const r = await runEach(
            chosen,
            (c) =>
              send("epreuves/" + slot.epreuve_id + "/affectations", "POST", {
                candidatureId: c.id,
                creneauId: slot.id,
                evaluateurIds: evaluators,
              }),
            (c) => c.name,
          );
          await refresh();
          if (r.done)
            a.setMessage(
              r.done + " candidat(s) inscrit(s) à « " + slot.epreuve + " ».",
            );
          if (r.failures.length)
            a.setError("Non inscrit(s) — " + r.failures.join(" · "));
        })();
      }}
    >
      <Group
        label="2. Candidats à inscrire"
        help="Seuls les dossiers acceptés (recevables) de cette campagne apparaissent, sauf ceux déjà inscrits à cette épreuve. Vous pouvez chercher, regrouper, cocher un groupe entier ou demander à l’assistant de cocher pour vous."
      >
        {available.length === 0 ? (
          <p className="muted">
            Tous les candidats acceptés sont déjà inscrits à cette épreuve.
          </p>
        ) : (
          <>
            <div className="enroll-ai">
              <span className="field-label">
                Cocher avec l’assistant
                <Help text="Décrivez les candidats à cocher, par exemple « au moins 10 ans d’expérience » ou « formation en finance, poste de direction ». L’IA traduit seulement votre demande en critères : elle ne voit pas les dossiers. Le résultat est une proposition, vérifiez la liste avant d’inscrire." />
              </span>
              <div className="enroll-ai-row">
                <input
                  value={ask}
                  maxLength={2000}
                  aria-label="Demande à l’assistant"
                  placeholder="Ex. au moins 10 ans d’expérience dans la banque"
                  onChange={(e) => setAsk(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void pickWithAssistant();
                    }
                  }}
                />
                <button
                  type="button"
                  className="secondary"
                  disabled={!ask.trim() || asking}
                  onClick={() => void pickWithAssistant()}
                >
                  {asking ? "Recherche…" : "Cocher les correspondants"}
                </button>
              </div>
              {aiNote && (
                <p className="m2-muted" role="status">
                  {aiNote}
                </p>
              )}
            </div>
            <div className="enroll-tools">
              <Field
                label="Rechercher"
                help="Un nom, un code candidat, un diplôme, un poste ou un employeur."
              >
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ex. Benali, Master, banque…"
                />
              </Field>
              <Field
                label="Regrouper par"
                help="Range la liste en groupes : par années d’expérience, par diplôme, par employeur, ou en paquets de même taille (pratique pour répartir les candidats sur plusieurs horaires)."
              >
                <select
                  value={grouping}
                  onChange={(e) => setGrouping(e.target.value as Grouping)}
                >
                  {Object.entries(GROUPINGS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
              {grouping === "paquets" && (
                <Field
                  label="Taille d’un paquet"
                  help="Nombre de candidats par groupe, par ordre alphabétique. Par exemple, le nombre de places d’un horaire."
                >
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={size}
                    onChange={(e) =>
                      setSize(Math.max(1, Math.min(500, Number(e.target.value) || 1)))
                    }
                  />
                </Field>
              )}
            </div>
            <div className="enroll-summary">
              <strong>
                {picked.length} coché{picked.length > 1 ? "s" : ""}
              </strong>
              <span className="m2-muted inline">
                sur {available.length} disponible{available.length > 1 ? "s" : ""}
                {visible.length !== available.length
                  ? " (" + visible.length + " affiché" + (visible.length > 1 ? "s" : "") + ")"
                  : ""}
              </span>
              {visible.length > 0 && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setMany(visible.map((c) => c.id), !allVisible)}
                >
                  {allVisible
                    ? "Tout décocher"
                    : search
                      ? "Cocher les candidats affichés"
                      : "Tout cocher"}
                </button>
              )}
              {picked.length > 0 && !allVisible && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setPicked([])}
                >
                  Tout décocher
                </button>
              )}
            </div>
            {visible.length === 0 ? (
              <p className="muted">Aucun candidat ne correspond à la recherche.</p>
            ) : (
              <div className="enroll-list">
                {groups.map((g) => {
                  const ids = g.items.map((c) => c.id);
                  const done = ids.filter((id) => picked.includes(id)).length;
                  return (
                    <div className="enroll-group" key={g.key}>
                      {g.label && (
                        <div className="enroll-group-head">
                          <strong>{g.label}</strong>
                          <span className="m2-muted inline">
                            {g.items.length} candidat{g.items.length > 1 ? "s" : ""}
                            {done ? " · " + done + " coché" + (done > 1 ? "s" : "") : ""}
                          </span>
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => setMany(ids, done < ids.length)}
                          >
                            {done < ids.length ? "Cocher ce groupe" : "Décocher ce groupe"}
                          </button>
                        </div>
                      )}
                      <div className="check-list">
                        {g.items.map((c) => (
                          <label className="m2-check" key={c.id}>
                            <input
                              type="checkbox"
                              checked={picked.includes(c.id)}
                              onChange={(e) =>
                                setPicked((old) => toggle(old, c.id, e.target.checked))
                              }
                            />
                            <span>
                              {c.name}{" "}
                              <small className="m2-muted inline">
                                {[c.code, ...profileLine(c)].join(" · ")}
                              </small>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </Group>
      <Group
        label="3. Évaluateurs"
        help="Les personnes qui vont noter ces candidats. Par défaut, tous les membres du jury de cet horaire sont cochés."
      >
        <div className="check-list">
          {jury?.membres.map((m) => (
            <label className="m2-check" key={m.id}>
              <input
                type="checkbox"
                checked={evaluators.includes(m.id)}
                onChange={(e) =>
                  setEvaluators((old) => toggle(old, m.id, e.target.checked))
                }
              />
              {m.name}
            </label>
          ))}
        </div>
      </Group>
      <div className="form-actions">
        <button
          className="primary"
          disabled={!available.length || !picked.length}
        >
          Inscrire {picked.length || ""} candidat{picked.length > 1 ? "s" : ""}
        </button>
      </div>
    </form>
  );
}
function EnrolledPanel({ plan, refresh, closed }: Ctx) {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const a = useAction();
  const rows = plan.affectations.filter((c) =>
    (c.candidat + " " + c.candidat_code)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <section className="panel">
      <h2>Candidats inscrits ({plan.affectations.length})</h2>
      <Feedback {...a} />
      {plan.affectations.length > 5 && (
        <Field
          label="Rechercher un candidat"
          help="Tapez un nom ou un identifiant pour filtrer la liste."
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
      )}
      {plan.affectations.length === 0 ? (
        <p className="muted">Personne n’est encore inscrit.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Épreuve et horaire</th>
                <th>Évaluateurs</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.flatMap((c) => [
                <tr key={c.id}>
                  <td>
                    <strong>{c.candidat}</strong>
                    <small>{c.candidat_code}</small>
                    <Link
                      className="small"
                      href={"/coordination/" + c.candidature_id}
                    >
                      Voir le dossier
                    </Link>
                  </td>
                  <td>
                    {c.epreuve}
                    <small>
                      {slotWhen(c.debut, c.fin)} · {c.lieu} · {c.commission}
                    </small>
                  </td>
                  <td>
                    {c.evaluations.map((e) => (
                      <div key={e.id} className="eval-line">
                        {e.name}{" "}
                        <Badge tone={e.etat === "validee" ? "ok" : "wait"}>
                          {label(labels.evaluation, e.etat)}
                        </Badge>
                      </div>
                    ))}
                  </td>
                  <td className="cell-actions">
                    {!closed && !locked(c) && (
                      <button
                        className="secondary small-button"
                        onClick={() => setEdit(edit === c.id ? null : c.id)}
                      >
                        {edit === c.id ? "Fermer" : "Changer"}
                      </button>
                    )}
                    {locked(c) && (
                      <small className="m2-muted">
                        Ne peut plus changer
                        <Help text="Une convocation a été créée ou une note validée : l’inscription est figée." />
                      </small>
                    )}
                    <AssignmentReview id={c.id} />
                  </td>
                </tr>,
                edit === c.id && (
                  <tr key={c.id + "-edit"} className="edit-row">
                    <td colSpan={4}>
                      <ChangeAssignment
                        assignment={c}
                        plan={plan}
                        action={a}
                        onDone={async (saved) => {
                          if (saved) await refresh();
                          setEdit(null);
                        }}
                      />
                    </td>
                  </tr>
                ),
              ])}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
function ChangeAssignment({
  assignment: x,
  plan,
  action: a,
  onDone,
}: {
  assignment: Assignment;
  plan: Plan;
  action: ReturnType<typeof useAction>;
  onDone: (saved: boolean) => Promise<void>;
}) {
  const [slotId, setSlotId] = useState(x.creneau_id);
  const slot = plan.creneaux.find((s) => s.id === slotId);
  const jury = plan.commissions.find((c) => c.id === slot?.commission_id);
  const [evaluators, setEvaluators] = useState<string[]>(
    x.evaluations.map((e) => e.evaluateur_id),
  );
  return (
    <form
      className="inline-form"
      onSubmit={(e) => {
        e.preventDefault();
        const ids = evaluators.filter((id) =>
          jury?.membres.some((m) => m.id === id),
        );
        if (!ids.length) return a.setError("Cochez au moins un évaluateur.");
        void a.run(async () => {
          await send("affectations/" + x.id, "PATCH", {
            revision: x.revision,
            creneauId: slotId,
            evaluateurIds: ids,
          });
          await onDone(true);
        }, "Inscription modifiée.");
      }}
    >
      <Field
        label="Horaire"
        help="Vous pouvez déplacer le candidat sur un autre horaire de la même épreuve."
      >
        <select value={slotId} onChange={(e) => setSlotId(e.target.value)}>
          {plan.creneaux
            .filter((c) => c.epreuve_id === x.epreuve_id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {slotLabel(c)}
              </option>
            ))}
        </select>
      </Field>
      <Group
        label="Évaluateurs"
        help="Les membres du jury de l’horaire choisi qui noteront ce candidat."
      >
        <div className="check-list">
          {jury?.membres.map((m) => (
            <label className="m2-check" key={m.id}>
              <input
                type="checkbox"
                checked={evaluators.includes(m.id)}
                onChange={(e) =>
                  setEvaluators((old) =>
                    e.target.checked
                      ? [...old, m.id]
                      : old.filter((id) => id !== m.id),
                  )
                }
              />
              {m.name}
            </label>
          ))}
        </div>
      </Group>
      <div className="form-actions">
        <button className="primary" disabled={a.busy}>
          Enregistrer
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => void onDone(false)}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

/* ---------- Étape 4 : convocations ---------- */

function ConvocationsStep({ plan, refresh, closed, go }: Ctx) {
  const a = useAction();
  if (!plan.affectations.length)
    return (
      <Missing
        text="Inscrivez d’abord des candidats : chaque convocation correspond à une inscription."
        action="Aller à l’étape 3"
        onClick={() => go(2)}
      />
    );
  const missing = plan.affectations.filter((x) => !x.convocations.length);
  const toQueue = plan.affectations
    .map((x) => x.convocations[0])
    .filter((cv) => cv && (!cv.envoi || cv.envoi === "a_traiter"));
  const createAll = (list: Assignment[]) =>
    void (async () => {
      a.setError("");
      a.setMessage("");
      const r = await runEach(
        list,
        (x) => send("affectations/" + x.id + "/convocations", "POST", {}),
        (x) => x.candidat,
      );
      await refresh();
      if (r.done)
        a.setMessage(
          r.done +
            " convocation(s) créée(s). Les candidats les voient déjà dans leur espace.",
        );
      if (r.failures.length) a.setError(r.failures.join(" · "));
    })();
  const queueAll = (ids: string[], renvoyer = false) =>
    void (async () => {
      if (
        !renvoyer &&
        !window.confirm(
          `Envoyer ${ids.length} convocation${ids.length > 1 ? "s" : ""} par e-mail ?

Chaque candidat reçoit un message personnalisé avec sa convocation en pièce jointe (PDF).`,
        )
      )
        return;
      a.setError("");
      a.setMessage("");
      const states: string[] = [];
      const r = await runEach(
        ids,
        async (id) => {
          const m = await send<{ etat: string }>(
            "convocations/" + id + "/envoi",
            "POST",
            { renvoyer },
          );
          states.push(m.etat);
        },
        () => "E-mail",
      );
      await refresh();
      const sent = states.filter((s) => s === "envoye").length;
      const failed = states.filter((s) => s === "echec").length;
      const other = states.length - sent - failed;
      if (r.done)
        a.setMessage(
          [
            sent ? `${sent} e-mail(s) envoyé(s)` : "",
            other ? `${other} non envoyé(s) (adresse d’essai ou démonstration)` : "",
          ]
            .filter(Boolean)
            .join(" · ") + ".",
        );
      if (failed)
        a.setError(
          `${failed} envoi(s) en échec : voir la colonne « E-mail », puis « Renvoyer ».`,
        );
      if (r.failures.length) a.setError(r.failures.join(" · "));
    })();
  return (
    <section className="panel">
      <h2 className="with-help">
        Convocations
        <Help text="La convocation est un document PDF qui indique au candidat le jour, l’heure et le lieu de son épreuve. Dès qu’elle est créée, le candidat la retrouve dans son espace." />
      </h2>
      <Feedback {...a} />
      {!closed && (
        <div className="actions bulk-actions">
          <button
            className="primary"
            disabled={!missing.length}
            onClick={() => createAll(missing)}
          >
            Créer les convocations manquantes ({missing.length})
          </button>
          <button
            className="secondary"
            disabled={!toQueue.length}
            onClick={() => queueAll(toQueue.map((cv) => cv.id))}
          >
            Envoyer par e-mail ({toQueue.length})
          </button>
          <Help text="Chaque candidat reçoit un e-mail personnalisé (épreuve, date, heure, lieu, pièces à apporter) avec sa convocation officielle en pièce jointe. Il la retrouve aussi dans son espace. Un candidat ne reçoit jamais deux fois la même convocation." />
        </div>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Candidat</th>
              <th>Épreuve et horaire</th>
              <th>Convocation</th>
              <th>E-mail</th>
            </tr>
          </thead>
          <tbody>
            {plan.affectations.map((x) => {
              const cv = x.convocations[0];
              return (
                <tr key={x.id}>
                  <td>
                    <strong>{x.candidat}</strong>
                    <small>{x.candidat_code}</small>
                  </td>
                  <td>
                    {x.epreuve}
                    <small>
                      {slotWhen(x.debut, x.fin)} · {x.lieu}
                    </small>
                  </td>
                  <td>
                    {cv ? (
                      <>
                        <a
                          className="file-link"
                          href={"/api/v1/convocations/" + cv.id + "/pdf"}
                        >
                          Télécharger (PDF)
                        </a>
                        <small>Créée le {dateTime(cv.generee_le)}</small>
                      </>
                    ) : closed ? (
                      <span className="muted">Pas de convocation</span>
                    ) : (
                      <button
                        className="secondary small-button"
                        onClick={() => createAll([x])}
                      >
                        Créer
                      </button>
                    )}
                  </td>
                  <td>
                    {!cv ? (
                      <span className="muted">—</span>
                    ) : cv.envoi && cv.envoi !== "a_traiter" ? (
                      <>
                        <Badge
                          tone={
                            cv.envoi === "envoye"
                              ? "ok"
                              : cv.envoi === "echec"
                                ? "warn"
                                : "wait"
                          }
                        >
                          {label(labels.envoi, cv.envoi)}
                        </Badge>
                        {cv.envoi === "echec" && (
                          <>
                            <small>{cv.erreur}</small>
                            {!closed && (
                              <button
                                className="secondary small-button"
                                onClick={() => queueAll([cv.id], true)}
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
                        onClick={() => queueAll([cv.id])}
                      >
                        Envoyer l’e-mail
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

/* ---------- Étape 5 : présences et incidents ---------- */

function PresenceStep({ plan, refresh, closed, go }: Ctx) {
  const [exam, setExam] = useState("");
  const a = useAction();
  if (!plan.affectations.length)
    return (
      <Missing
        text="Inscrivez d’abord des candidats aux épreuves."
        action="Aller à l’étape 3"
        onClick={() => go(2)}
      />
    );
  const rows = plan.affectations.filter((x) => !exam || x.epreuve_id === exam);
  return (
    <section className="panel">
      <h2 className="with-help">
        Présences le jour de l’épreuve
        <Help text="Indiquez pour chaque candidat s’il était présent ou absent. Si un problème survient (retard, malaise, incident de salle…), signalez-le." />
      </h2>
      <Feedback {...a} />
      {plan.epreuves.length > 1 && (
        <Field
          label="Épreuve"
          help="Affichez seulement les candidats d’une épreuve."
        >
          <select value={exam} onChange={(e) => setExam(e.target.value)}>
            <option value="">Toutes les épreuves</option>
            {plan.epreuves.map((e) => (
              <option key={e.id} value={e.id}>
                {e.libelle}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Candidat</th>
              <th>Épreuve et horaire</th>
              <th>
                <span className="with-help">
                  Présence
                  <Help text="Cliquez sur « Présent » ou « Absent ». Pour corriger un choix déjà enregistré, il faudra indiquer pourquoi." />
                </span>
              </th>
              <th>Incidents</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <PresenceRow
                key={x.id}
                assignment={x}
                closed={closed}
                action={a}
                refresh={refresh}
              />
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
        await send("affectations/" + x.id + "/presence", "PUT", {
          statut,
          motif,
        });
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
            {slotWhen(x.debut, x.fin)} · {x.lieu}
          </small>
        </td>
        <td>
          <div
            className="toggle-group"
            role="group"
            aria-label={"Présence de " + x.candidat}
          >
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
          {!x.presence && (
            <small className="m2-muted">Pas encore indiquée</small>
          )}
        </td>
        <td>
          {x.incidents.length > 0 && (
            <small>{x.incidents.length} incident(s)</small>
          )}
          <button
            type="button"
            className="text-button"
            onClick={() => setIncident((v) => !v)}
          >
            {incident
              ? "Fermer"
              : x.incidents.length
                ? "Voir / signaler"
                : closed
                  ? ""
                  : "Signaler un incident"}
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
                label={
                  "Raison du changement en « " +
                  labels.presence[correcting] +
                  " » (facultatif)"
                }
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
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setCorrecting(null)}
                >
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
                    await send("affectations/" + x.id + "/incidents", "POST", {
                      description: text,
                    });
                    setText("");
                    await refresh();
                  }, "Incident enregistré.");
                }}
              >
                <Field
                  label="Décrire l’incident (facultatif)"
                  help="Facultatif : ce qui s’est passé, en quelques mots (retard, malaise, problème de salle…). La date et votre nom sont ajoutés automatiquement."
                >
                  <textarea
                    maxLength={4000}
                    rows={2}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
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
