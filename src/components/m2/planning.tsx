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
  fd,
  val,
  dateOnly,
  dateTime,
  localInput,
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

export function Sessions() {
  const [q, setQ] = useState("");
  const r = useResource<{ items: Session[] }>(
    "sessions-concours?q=" + encodeURIComponent(q),
  );
  const o = useResource<Options>("concours/options");
  const a = useAction();
  return (
    <>
      <p className="eyebrow">COORDINATION EMBA</p>
      <h1>Concours écrit et oral</h1>
      <p>
        Organisez les épreuves des campagnes qui vous sont confiées, à partir
        des dossiers recevables M1.
      </p>
      <Feedback {...a} />
      <Loading loading={r.loading || o.loading} error={r.error || o.error} />
      <section className="panel">
        <h2>Créer une session</h2>
        <form
          className="question-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = fd(form);
            void a.run(async () => {
              await send("sessions-concours", "POST", {
                campagneId: val(d, "campagne"),
                libelle: val(d, "libelle"),
                debuteLe: val(d, "debut"),
                finitLe: val(d, "fin"),
              });
              form.reset();
              await r.refresh();
            });
          }}
        >
          <Field label="Campagne">
            <select required name="campagne">
              <option value="">Choisir</option>
              {o.data?.campagnes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Nom de la session">
            <input name="libelle" required maxLength={200} />
          </Field>
          <Field label="Premier jour">
            <input type="date" name="debut" required />
          </Field>
          <Field label="Dernier jour">
            <input type="date" name="fin" required />
          </Field>
          <button className="primary" disabled={a.busy}>
            Créer la session
          </button>
        </form>
      </section>
      <section className="panel">
        <Field label="Filtrer les sessions">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={100}
          />
        </Field>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Session</th>
                <th>Campagne</th>
                <th>Dates</th>
                <th>État</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((s) => (
                <tr key={s.id}>
                  <td>{s.libelle}</td>
                  <td>{s.campagne}</td>
                  <td>
                    {dateOnly(s.debute_le)} → {dateOnly(s.finit_le)}
                  </td>
                  <td>
                    <Badge>{s.etat}</Badge>
                  </td>
                  <td>
                    <Link href={"/concours/" + s.id}>Organiser</Link>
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
type Context = {
  plan: Plan;
  options: Options;
  refresh: () => Promise<unknown>;
};
function SessionForm({ plan, refresh }: Context) {
  const a = useAction();
  return (
    <section className="panel">
      <h2>Paramètres de la session</h2>
      <Feedback {...a} />
      <form
        className="question-grid"
        key={plan.revision}
        onSubmit={(e) => {
          e.preventDefault();
          const d = fd(e.currentTarget);
          void a.run(async () => {
            await send("sessions-concours/" + plan.id, "PATCH", {
              revision: plan.revision,
              libelle: val(d, "libelle"),
              debuteLe: val(d, "debut"),
              finitLe: val(d, "fin"),
              etat: val(d, "etat"),
            });
            await refresh();
          });
        }}
      >
        <Field label="Libellé">
          <input
            name="libelle"
            defaultValue={plan.libelle}
            required
            maxLength={200}
          />
        </Field>
        <Field label="État">
          <select name="etat" defaultValue={plan.etat}>
            <option value="preparation">Préparation</option>
            <option value="ouverte">Ouverte</option>
            <option value="cloturee">
              Clôturée (irréversible dans cette version)
            </option>
          </select>
        </Field>
        <Field label="Début">
          <input
            type="date"
            name="debut"
            required
            defaultValue={dateOnly(plan.debute_le)}
          />
        </Field>
        <Field label="Fin">
          <input
            type="date"
            name="fin"
            required
            defaultValue={dateOnly(plan.finit_le)}
          />
        </Field>
        <button
          className="primary"
          disabled={a.busy || plan.etat === "cloturee"}
        >
          Enregistrer les paramètres
        </button>
      </form>
    </section>
  );
}
function Exams({ plan, options, refresh }: Context) {
  const [edit, setEdit] = useState<Exam | null>(null),
    a = useAction();
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <h2>{edit ? "Modifier l’épreuve" : "Créer une épreuve"}</h2>
        <form
          className="question-grid"
          key={edit?.id || "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = fd(form);
            void a.run(async () => {
              const b = {
                libelle: val(d, "libelle"),
                type: val(d, "type"),
                grilleVersionId: val(d, "grille") || null,
              };
              await send(
                edit
                  ? "epreuves/" + edit.id
                  : "sessions-concours/" + plan.id + "/epreuves",
                edit ? "PATCH" : "POST",
                edit ? { ...b, revision: edit.revision } : b,
              );
              setEdit(null);
              form.reset();
              await refresh();
            });
          }}
        >
          <Field label="Nom de l’épreuve">
            <input
              name="libelle"
              required
              defaultValue={edit?.libelle}
              maxLength={200}
            />
          </Field>
          <Field label="Type">
            <select name="type" defaultValue={edit?.type || "ecrit"}>
              <option value="ecrit">Écrit</option>
              <option value="oral">Oral</option>
            </select>
          </Field>
          <Field label="Grille publiée">
            <select name="grille" defaultValue={edit?.grille_version_id || ""}>
              <option value="">À configurer</option>
              {options.grilles.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.libelle} · {g.code} v{g.numero}
                </option>
              ))}
              {edit?.grille_version_id &&
                !options.grilles.some(
                  (g) => g.id === edit.grille_version_id,
                ) && (
                  <option value={edit.grille_version_id}>
                    {edit.grille_code} v{edit.grille_numero} · retirée,
                    conservée pour cette épreuve
                  </option>
                )}
            </select>
          </Field>
          <div className="actions">
            <button
              className="primary"
              disabled={a.busy || plan.etat === "cloturee"}
            >
              {edit ? "Enregistrer" : "Créer l’épreuve"}
            </button>
            {edit && (
              <button type="button" onClick={() => setEdit(null)}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="panel">
        <h2>Épreuves</h2>
        {plan.epreuves.map((e) => (
          <div className="m2-row" key={e.id}>
            <span>
              <strong>{e.libelle}</strong> · {e.type}
              <small className="m2-muted">
                {e.grille_code
                  ? e.grille_code + " v" + e.grille_numero
                  : "Grille non choisie"}
              </small>
            </span>
            <button onClick={() => setEdit(e)}>Modifier</button>
          </div>
        ))}
      </section>
    </>
  );
}
function Commissions({ plan, options, refresh }: Context) {
  const [edit, setEdit] = useState<Commission | null>(null),
    a = useAction();
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <h2>{edit ? "Modifier la commission" : "Créer une commission"}</h2>
        <form
          key={edit?.id || "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = fd(form);
            void a.run(async () => {
              const b = {
                libelle: val(d, "libelle"),
                evaluateurIds: d.getAll("evaluateurs").map(String),
              };
              await send(
                "sessions-concours/" +
                  plan.id +
                  "/commissions" +
                  (edit ? "/" + edit.id : ""),
                edit ? "PATCH" : "POST",
                edit ? { ...b, revision: edit.revision } : b,
              );
              setEdit(null);
              form.reset();
              await refresh();
            });
          }}
        >
          <Field label="Nom de la commission">
            <input
              name="libelle"
              required
              maxLength={200}
              defaultValue={edit?.libelle}
            />
          </Field>
          <fieldset className="m2-criterion">
            <legend>Évaluateurs membres</legend>
            {options.evaluateurs.map((u) => (
              <label className="m2-check" key={u.id}>
                <input
                  type="checkbox"
                  name="evaluateurs"
                  value={u.id}
                  defaultChecked={edit?.membres.some((m) => m.id === u.id)}
                />
                {u.name} · {u.email}
              </label>
            ))}
            {options.evaluateurs.length === 0 && (
              <p>
                Créez d’abord un compte avec le rôle évaluateur depuis Comptes
                et rôles.
              </p>
            )}
          </fieldset>
          <div className="actions">
            <button
              className="primary"
              disabled={a.busy || plan.etat === "cloturee"}
            >
              {edit ? "Enregistrer" : "Créer la commission"}
            </button>
            {edit && (
              <button type="button" onClick={() => setEdit(null)}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="panel">
        <h2>Commissions</h2>
        {plan.commissions.map((c) => (
          <div className="m2-row" key={c.id}>
            <span>
              <strong>{c.libelle}</strong>
              <small className="m2-muted">
                {c.membres.map((m) => m.name).join(", ")}
              </small>
            </span>
            <button onClick={() => setEdit(c)}>Modifier</button>
          </div>
        ))}
      </section>
    </>
  );
}
function Slots({ plan, refresh }: Context) {
  const [edit, setEdit] = useState<Slot | null>(null),
    a = useAction();
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <h2>{edit ? "Modifier le créneau" : "Créer un créneau"}</h2>
        <p>
          Les champs de saisie utilisent le fuseau de votre ordinateur. Les
          listes affichent l’heure de Casablanca. Les chevauchements de
          commission ou d’évaluateur sont refusés.
        </p>
        <form
          className="question-grid"
          key={edit?.id || "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = fd(form);
            void a.run(async () => {
              const b = {
                commissionId: val(d, "commission"),
                lieu: val(d, "lieu"),
                debut: new Date(val(d, "debut")).toISOString(),
                fin: new Date(val(d, "fin")).toISOString(),
              };
              await send(
                "epreuves/" +
                  (edit?.epreuve_id || val(d, "epreuve")) +
                  "/creneaux" +
                  (edit ? "/" + edit.id : ""),
                edit ? "PATCH" : "POST",
                edit ? { ...b, revision: edit.revision } : b,
              );
              setEdit(null);
              form.reset();
              await refresh();
            });
          }}
        >
          <Field label="Épreuve">
            <select
              name="epreuve"
              required
              defaultValue={edit?.epreuve_id || ""}
              disabled={!!edit}
            >
              <option value="">Choisir</option>
              {plan.epreuves.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Commission">
            <select
              required
              name="commission"
              defaultValue={edit?.commission_id || ""}
            >
              <option value="">Choisir</option>
              {plan.commissions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lieu">
            <input
              name="lieu"
              required
              maxLength={200}
              defaultValue={edit?.lieu}
            />
          </Field>
          <Field label="Début">
            <input
              type="datetime-local"
              name="debut"
              required
              defaultValue={edit ? localInput(edit.debut) : undefined}
            />
          </Field>
          <Field label="Fin">
            <input
              type="datetime-local"
              name="fin"
              required
              defaultValue={edit ? localInput(edit.fin) : undefined}
            />
          </Field>
          <div className="actions">
            <button
              className="primary"
              disabled={a.busy || plan.etat === "cloturee"}
            >
              {edit ? "Enregistrer" : "Créer le créneau"}
            </button>
            {edit && (
              <button type="button" onClick={() => setEdit(null)}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="panel">
        <h2>Créneaux</h2>
        {plan.creneaux.map((c) => (
          <div className="m2-row" key={c.id}>
            <span>
              <strong>
                {c.epreuve} · {c.commission}
              </strong>
              <small className="m2-muted">
                {dateTime(c.debut)} → {dateTime(c.fin)} · {c.lieu}
              </small>
            </span>
            <button onClick={() => setEdit(c)}>Modifier</button>
          </div>
        ))}
      </section>
    </>
  );
}
function Assignments({ plan, refresh }: Context) {
  const [edit, setEdit] = useState<Assignment | null>(null),
    [slotId, setSlotId] = useState(""),
    [q, setQ] = useState("");
  const a = useAction();
  const slot = plan.creneaux.find((s) => s.id === slotId),
    commission = plan.commissions.find((c) => c.id === slot?.commission_id);
  return (
    <>
      <Feedback {...a} />
      <section className="panel">
        <h2>
          {edit ? "Modifier l’affectation" : "Affecter un dossier recevable"}
        </h2>
        <form
          key={edit?.id || "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = fd(form);
            void a.run(async () => {
              const b = {
                creneauId: slotId,
                evaluateurIds: d.getAll("evaluateurs").map(String),
              };
              await send(
                edit
                  ? "affectations/" + edit.id
                  : "epreuves/" + slot!.epreuve_id + "/affectations",
                edit ? "PATCH" : "POST",
                edit
                  ? { ...b, revision: edit.revision }
                  : { ...b, candidatureId: val(d, "candidature") },
              );
              setEdit(null);
              setSlotId("");
              form.reset();
              await refresh();
            });
          }}
        >
          <div className="question-grid">
            <Field label="Dossier M1">
              <select
                name="candidature"
                required
                disabled={!!edit}
                defaultValue={edit?.candidature_id || ""}
              >
                <option value="">Choisir un dossier recevable</option>
                {plan.candidats.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name} · {c.code}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Épreuve / créneau">
              <select
                required
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
              >
                <option value="">Choisir</option>
                {plan.creneaux
                  .filter((c) => !edit || c.epreuve_id === edit.epreuve_id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.epreuve} · {dateTime(c.debut)} · {c.commission} ·{" "}
                      {c.lieu}
                    </option>
                  ))}
              </select>
            </Field>
          </div>
          <fieldset
            className="m2-criterion"
            key={slotId + ":" + (edit?.id || "new")}
          >
            <legend>Évaluateurs désignés de la commission</legend>
            {commission?.membres.map((m) => (
              <label className="m2-check" key={m.id}>
                <input
                  type="checkbox"
                  name="evaluateurs"
                  value={m.id}
                  defaultChecked={edit?.evaluations.some(
                    (e) => e.evaluateur_id === m.id,
                  )}
                />
                {m.name}
              </label>
            ))}
            {!commission && <p>Choisissez un créneau.</p>}
          </fieldset>
          <div className="actions">
            <button
              className="primary"
              disabled={a.busy || !slot || plan.etat === "cloturee"}
            >
              {edit ? "Enregistrer" : "Affecter le candidat"}
            </button>
            {edit && (
              <button
                type="button"
                onClick={() => {
                  setEdit(null);
                  setSlotId("");
                }}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="panel">
        <Field label="Filtrer par candidat">
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Épreuve / créneau</th>
                <th>Évaluateurs</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {plan.affectations
                .filter((c) =>
                  (c.candidat + " " + c.candidat_code)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((c) => (
                  <tr key={c.id}>
                    <td>
                      {c.candidat}
                      <small className="m2-muted">{c.candidat_code}</small>
                      <Link href={"/coordination/" + c.candidature_id}>
                        Dossier M1
                      </Link>
                    </td>
                    <td>
                      {c.epreuve}
                      <br />
                      {dateTime(c.debut)} · {c.lieu}
                      <br />
                      {c.commission}
                    </td>
                    <td>
                      {c.evaluations.map((e) => (
                        <div key={e.id}>
                          {e.name} · <Badge>{e.etat}</Badge>
                        </div>
                      ))}
                    </td>
                    <td>
                      <button
                        onClick={() => {
                          setEdit(c);
                          setSlotId(c.creneau_id);
                        }}
                      >
                        Modifier
                      </button>
                      <AssignmentReview id={c.id} />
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
function Operations({ plan, refresh, tab }: Context & { tab: string }) {
  const a = useAction();
  return (
    <>
      <Feedback {...a} />
      {tab === "Convocations" && (
        <p>
          Génération PDF et accès candidat opérationnels. « Mettre en file »
          prépare une notification ; aucun courriel n’est envoyé tant que le
          transport n’est pas branché.
        </p>
      )}
      {plan.affectations.map((c) => (
        <section className="panel" key={c.id}>
          <h2>
            {c.candidat} · {c.epreuve}
          </h2>
          <p>
            {dateTime(c.debut)} · {c.lieu} · {c.commission}
          </p>
          {tab === "Convocations" ? (
            <>
              <button
                className="primary"
                disabled={a.busy || plan.etat === "cloturee"}
                onClick={() =>
                  void a.run(async () => {
                    await send(
                      "affectations/" + c.id + "/convocations",
                      "POST",
                      {},
                    );
                    await refresh();
                  }, "Convocation générée et accessible au candidat.")
                }
              >
                Générer la convocation
              </button>
              {c.convocations.map((cv) => (
                <div className="m2-row" key={cv.id}>
                  <span>
                    Version {cv.numero} · {dateTime(cv.generee_le)}
                    <small className="m2-muted">
                      Notification : {cv.envoi || "non mise en file"}
                    </small>
                  </span>
                  <div className="actions">
                    <a href={"/api/v1/convocations/" + cv.id + "/pdf"}>
                      Télécharger le PDF
                    </a>
                    <button
                      disabled={a.busy || plan.etat === "cloturee"}
                      onClick={() =>
                        void a.run(async () => {
                          await send(
                            "convocations/" + cv.id + "/envoi",
                            "POST",
                            {},
                          );
                          await refresh();
                        }, "Notification en attente de transport. Aucun courriel envoyé.")
                      }
                    >
                      Mettre en file
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              <form
                className="question-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = fd(e.currentTarget);
                  void a.run(async () => {
                    await send("affectations/" + c.id + "/presence", "PUT", {
                      statut: val(d, "statut"),
                      motif: val(d, "motif"),
                    });
                    await refresh();
                  });
                }}
              >
                <Field label="Présence">
                  <select
                    name="statut"
                    defaultValue={c.presence || ""}
                    required
                  >
                    <option value="">Non relevée</option>
                    <option value="present">Présent</option>
                    <option value="absent">Absent</option>
                  </select>
                </Field>
                <Field label="Motif si correction">
                  <input name="motif" maxLength={2000} />
                </Field>
                <button disabled={a.busy || plan.etat === "cloturee"}>
                  Enregistrer la présence
                </button>
              </form>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget,
                    d = fd(form);
                  void a.run(async () => {
                    await send("affectations/" + c.id + "/incidents", "POST", {
                      description: val(d, "description"),
                    });
                    form.reset();
                    await refresh();
                  });
                }}
              >
                <Field label="Signaler un incident">
                  <textarea required name="description" maxLength={4000} />
                </Field>
                <button disabled={a.busy || plan.etat === "cloturee"}>
                  Enregistrer l’incident
                </button>
              </form>
              {c.incidents.map((i) => (
                <p key={i.id}>
                  {i.description}
                  <small className="m2-muted">
                    {i.auteur} · {dateTime(i.date_action)}
                  </small>
                </p>
              ))}
            </>
          )}
        </section>
      ))}
    </>
  );
}
const tabs = [
  "Session",
  "Épreuves",
  "Commissions",
  "Créneaux",
  "Affectations",
  "Convocations",
  "Présences et incidents",
  "Résultats",
];
export function SessionDetail({ id }: { id: string }) {
  const r = useResource<Plan>("sessions-concours/" + id),
    o = useResource<Options>("concours/options");
  const [tab, setTab] = useState("Session");
  const ctx =
    r.data && o.data
      ? { plan: r.data, options: o.data, refresh: r.refresh }
      : null;
  return (
    <>
      <Link href="/concours">← Concours</Link>
      <p className="eyebrow">COORDINATION EMBA</p>
      <h1>{r.data?.libelle || "Session de concours"}</h1>
      <p>{r.data?.campagne}</p>
      <Loading loading={r.loading || o.loading} error={r.error || o.error} />
      <nav className="m2-tabs" aria-label="Organisation de la session">
        {tabs.map((t) => (
          <button
            key={t}
            aria-current={tab === t ? "page" : undefined}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      {ctx && (
        <>
          {ctx.plan.etat === "cloturee" && (
            <p className="notice">
              Session clôturée : consultation et exports uniquement.
            </p>
          )}
          {tab === "Session" && <SessionForm {...ctx} />}{" "}
          {tab === "Épreuves" && <Exams {...ctx} />}{" "}
          {tab === "Commissions" && <Commissions {...ctx} />}{" "}
          {tab === "Créneaux" && <Slots {...ctx} />}{" "}
          {tab === "Affectations" && <Assignments {...ctx} />}{" "}
          {["Convocations", "Présences et incidents"].includes(tab) && (
            <Operations {...ctx} tab={tab} />
          )}{" "}
          {tab === "Résultats" && <Results plan={ctx.plan} />}
        </>
      )}
    </>
  );
}
