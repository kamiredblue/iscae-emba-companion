"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  useResource,
  useAction,
  Feedback,
  Loading,
  Field,
  Help,
  Badge,
  labels,
  label,
  send,
  grade,
  type Grid,
  type Criterion,
  type Session,
} from "./common";
import { RuleForm } from "./results";

/* Les codes techniques sont déduits des noms : l’utilisateur ne les saisit jamais. */
const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
function uniqueCode(base: string, taken: string[], sep: string) {
  let code = base,
    n = 2;
  while (taken.includes(code)) code = base + sep + n++;
  return code;
}
function gridCode(name: string, taken: string[]) {
  let base = slug(name).toUpperCase().slice(0, 40) || "GRILLE";
  if (!/^[A-Z]/.test(base)) base = "G-" + base;
  return uniqueCode(base.slice(0, 44), taken, "-");
}
function criterionCode(name: string, taken: string[]) {
  let base =
    slug(name).toLowerCase().replace(/-/g, "_").slice(0, 40) || "critere";
  if (!/^[a-z]/.test(base)) base = "c_" + base;
  return uniqueCode(base.slice(0, 44), taken, "_");
}

export function ConfigurationPage({
  tab,
  grid,
}: {
  tab?: string;
  grid?: string;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(
    tab === "regles" ? "regles" : "grilles",
  );
  const select = (t: string) => {
    setCurrent(t);
    router.replace(
      t === "regles" ? "/configuration?onglet=regles" : "/configuration",
      {
        scroll: false,
      },
    );
  };
  return (
    <>
      <p className="eyebrow">RESPONSABLE PÉDAGOGIQUE EXECUTIVE MBA</p>
      <h1>Grille de l’oral et règle de calcul</h1>
      <p className="lead">
        L’épreuve écrite est notée directement sur 20 (pas de grille).
        L’entretien oral est noté avec une grille en points dont le total fait
        20. La note finale combine l’écrit et l’oral (1 et 1 par défaut).
      </p>
      <nav className="page-tabs" aria-label="Rubriques">
        {[
          ["grilles", "1. Grille de l’oral"],
          ["regles", "2. Règle de calcul"],
        ].map(([key, name]) => (
          <button
            key={key}
            aria-current={current === key ? "page" : undefined}
            onClick={() => select(key)}
          >
            {name}
          </button>
        ))}
      </nav>
      {current === "grilles" ? <GridsTab initial={grid} /> : <RulesTab />}
    </>
  );
}

function GridsTab({ initial }: { initial?: string }) {
  const r = useResource<{ items: Grid[] }>("grilles");
  const [open, setOpen] = useState<string | null>(initial || null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const a = useAction();
  const items = r.data?.items || [];
  const byCode = new Map<string, Grid[]>();
  for (const g of items) byCode.set(g.code, [...(byCode.get(g.code) || []), g]);
  const groups = [...byCode.entries()];
  return (
    <>
      <section className="panel">
        <h2 className="with-help">
          Grille de l’entretien oral
          <Help text="La grille est la liste de ce que le jury note pendant l’oral, avec des points. Exemple : présentation 5 points, échange 6 points, projet 9 points = 20 points. La note de l’oral est la somme des points." />
        </h2>
        <ol className="mini-steps">
          <li>Créez la grille et donnez-lui un nom.</li>
          <li>
            Ajoutez ce qui est noté avec ses points : le total doit faire 20.
          </li>
          <li>
            Publiez-la : la dernière grille publiée sert pour les oraux à venir.
          </li>
        </ol>
        <Feedback {...a} />
        {creating ? (
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              void a.run(async () => {
                const g = await send<Grid>("grilles", "POST", {
                  code: gridCode(
                    name,
                    items.map((x) => x.code),
                  ),
                  libelle: name,
                  criteres: [],
                });
                setCreating(false);
                setName("");
                await r.refresh();
                setOpen(g.id);
              }, "Grille créée. Ajoutez maintenant ses critères.");
            }}
          >
            <Field
              label="Nom de la grille"
              help="Un nom clair qui dit à quoi sert la grille. Exemple : « Grille de l’oral 2027 »."
            >
              <input
                required
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Grille de l’oral 2027"
              />
            </Field>
            <div className="form-actions">
              <button className="primary" disabled={a.busy}>
                Créer la grille
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => setCreating(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        ) : (
          <button className="primary" onClick={() => setCreating(true)}>
            + Nouvelle grille
          </button>
        )}
      </section>
      <Loading loading={r.loading && !r.data} error={r.error} />
      {r.data && !items.length && (
        <p className="muted">Aucune grille pour l’instant.</p>
      )}
      {groups.map(([code, versions]) => (
        <section className="panel grid-card" key={code}>
          <h3>{versions[0].libelle}</h3>
          {versions.map((g) => (
            <div key={g.id}>
              <div className="item-line">
                <span>
                  Version {g.numero}{" "}
                  <Badge
                    tone={
                      g.etat === "publie"
                        ? "ok"
                        : g.etat === "brouillon"
                          ? "wait"
                          : undefined
                    }
                  >
                    {label(labels.grille, g.etat)}
                  </Badge>{" "}
                  <small className="m2-muted inline">
                    {g.criteres_count} critère(s)
                  </small>
                </span>
                <button
                  className="secondary small-button"
                  onClick={() => setOpen(open === g.id ? null : g.id)}
                >
                  {open === g.id
                    ? "Fermer"
                    : g.etat === "brouillon"
                      ? "Modifier"
                      : "Voir"}
                </button>
              </div>
              {open === g.id && (
                <GridEditor id={g.id} onChanged={r.refresh} onOpen={setOpen} />
              )}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

function GridEditor({
  id,
  onChanged,
  onOpen,
}: {
  id: string;
  onChanged: () => Promise<unknown>;
  onOpen: (id: string) => void;
}) {
  const r = useResource<Grid>("grilles/" + id);
  // Les messages vivent ici : le formulaire est recréé à chaque nouvelle révision.
  const a = useAction();
  if (!r.data) return <Loading {...r} />;
  return (
    <GridForm
      key={id + ":" + r.data.revision}
      grid={r.data}
      action={a}
      reload={async () => {
        await r.refresh();
        await onChanged();
      }}
      onOpen={async (next) => {
        await onChanged();
        onOpen(next);
      }}
    />
  );
}

type EditCriterion = {
  code: string;
  libelle: string;
  noteMin: number;
  noteMax: number;
  coefficient: number;
  commentaireRequis: boolean;
};
const blank = (): EditCriterion => ({
  code: "",
  libelle: "",
  noteMin: 0,
  noteMax: 5,
  coefficient: 1,
  commentaireRequis: false,
});
/** Total des points d’une grille (chaque critère va de 0 à ses points). */
const totalOf = (list: EditCriterion[]) =>
  Math.round(list.reduce((n, c) => n + (c.noteMax - c.noteMin), 0) * 100) / 100;
function GridForm({
  grid,
  reload,
  onOpen,
  action: a,
}: {
  grid: Grid;
  reload: () => Promise<unknown>;
  onOpen: (id: string) => Promise<void>;
  action: ReturnType<typeof useAction>;
}) {
  const locked = grid.etat !== "brouillon";
  const [name, setName] = useState(grid.libelle);
  const [criteria, setCriteria] = useState<EditCriterion[]>(
    grid.criteres.length || locked
      ? grid.criteres.map((c: Criterion) => ({
          code: c.code,
          libelle: c.libelle,
          noteMin: Number(c.note_min),
          noteMax: Number(c.note_max),
          coefficient: Number(c.coefficient),
          commentaireRequis: c.commentaire_requis,
        }))
      : [blank()],
  );
  const [dirty, setDirty] = useState(!locked && !grid.criteres.length);
  const update = (
    index: number,
    key: keyof EditCriterion,
    value: string | number | boolean,
  ) => {
    setDirty(true);
    setCriteria((old) =>
      old.map((c, i) => (i === index ? { ...c, [key]: value } : c)),
    );
  };
  function check() {
    const names = criteria.map((c) => c.libelle.trim().toLowerCase());
    if (!criteria.length) return "Ajoutez au moins un critère.";
    if (names.some((n) => !n)) return "Chaque critère doit avoir un nom.";
    if (new Set(names).size !== names.length)
      return "Deux critères portent le même nom.";
    const bad = criteria.find((c) => !(c.noteMax > 0));
    if (bad)
      return "« " + bad.libelle + " » : indiquez un nombre de points plus grand que 0.";
    return "";
  }
  const total = totalOf(criteria);
  async function save() {
    const taken = criteria.map((c) => c.code).filter(Boolean);
    // Grille en points : minimum 0, sans coefficient.
    const criteres = criteria.map((c) => {
      const points = { ...c, noteMin: 0, coefficient: 1, libelle: c.libelle.trim() };
      if (c.code) return points;
      const code = criterionCode(c.libelle, taken);
      taken.push(code);
      return { ...points, code };
    });
    return send<Grid>("grilles/" + grid.id, "PATCH", {
      revision: grid.revision,
      code: grid.code,
      libelle: name,
      criteres,
    });
  }
  if (locked)
    return (
      <div className="grid-view">
        <p className="muted small">
          {grid.etat === "publie"
            ? "Cette grille est publiée : elle ne peut plus être modifiée, pour que les notes déjà données restent cohérentes."
            : "Ancienne version, remplacée par une version plus récente. Les notes déjà données avec elle sont conservées."}
        </p>
        <table className="mini">
          <thead>
            <tr>
              <th>Ce qui est noté</th>
              <th>Points</th>
              <th>Commentaire</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.code}>
                <td>{c.libelle}</td>
                <td>
                  {grade(c.noteMax - c.noteMin)}
                  {c.coefficient !== 1 ? " (poids " + grade(c.coefficient) + ")" : ""}
                </td>
                <td>{c.commentaireRequis ? "Conseillé" : "Facultatif"}</td>
              </tr>
            ))}
            <tr>
              <td>
                <strong>Total</strong>
              </td>
              <td>
                <strong>{grade(total)} points</strong>
              </td>
              <td />
            </tr>
          </tbody>
        </table>
        <Feedback {...a} />
        <div className="form-actions">
          <button
            className="secondary"
            disabled={a.busy}
            onClick={() =>
              void a.run(async () => {
                const next = await send<Grid>("grilles", "POST", {
                  code: grid.code,
                  libelle: grid.libelle,
                  sourceId: grid.id,
                  criteres: [],
                });
                await onOpen(next.id);
              }, "Nouvelle version créée : vous pouvez la modifier.")
            }
          >
            Créer une nouvelle version modifiable
          </button>
          <Help text="Copie cette grille dans un nouveau brouillon que vous pourrez modifier puis publier. Les épreuves déjà notées gardent l’ancienne version." />
        </div>
      </div>
    );
  return (
    <form
      className="grid-form"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = check();
        if (problem) return a.setError(problem);
        void a.run(async () => {
          await save();
          await reload();
        }, "Brouillon enregistré.");
      }}
    >
      <Field
        label="Nom de la grille"
        help="Le nom que la coordination verra au moment de choisir la grille d’une épreuve."
      >
        <input
          value={name}
          maxLength={200}
          required
          onChange={(e) => {
            setName(e.target.value);
            setDirty(true);
          }}
        />
      </Field>
      {criteria.map((c, i) => (
        <fieldset className="m2-criterion" key={i}>
          <legend>Critère {i + 1}</legend>
          <div className="criterion-grid">
            <Field
              label="Ce qui est noté"
              help="Le nom du critère, tel que l’évaluateur le verra. Exemple : « Qualité de l’analyse »."
            >
              <input
                required
                value={c.libelle}
                maxLength={200}
                placeholder="Ex. Qualité de l’analyse"
                onChange={(e) => update(i, "libelle", e.target.value)}
              />
            </Field>
            <Field
              label="Points"
              help="Le nombre de points de ce critère. Exemple : 5. Le jury donne une note entre 0 et ce nombre (demi-points possibles). Le total de tous les critères doit faire 20."
            >
              <input
                type="number"
                min="0.5"
                max="20"
                step="0.5"
                required
                value={c.noteMax}
                onChange={(e) => update(i, "noteMax", Number(e.target.value))}
              />
            </Field>
          </div>
          <div className="criterion-foot">
            <span className="check-row">
              <label className="m2-check">
                <input
                  type="checkbox"
                  checked={c.commentaireRequis}
                  onChange={(e) =>
                    update(i, "commentaireRequis", e.target.checked)
                  }
                />
                Commentaire conseillé
              </label>
              <Help text="Si c’est coché, l’évaluateur est invité à commenter ce critère. Le commentaire reste facultatif : il ne bloque jamais la validation des notes." />
            </span>
            <button
              type="button"
              className="text-button danger"
              onClick={() => {
                setDirty(true);
                setCriteria((old) => old.filter((_, n) => n !== i));
              }}
            >
              Retirer ce critère
            </button>
          </div>
        </fieldset>
      ))}
      <p className={"grid-total" + (total === 20 ? " ok" : " warn")} role="status">
        Total : <strong>{grade(total)} / 20 points</strong>
        {total === 20
          ? " ✓ la grille peut être publiée."
          : total < 20
            ? " · il manque " + grade(20 - total) + " point(s) pour arriver à 20."
            : " · " + grade(total - 20) + " point(s) de trop : le total doit faire 20."}
      </p>
      <Feedback {...a} />
      <div className="form-actions">
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setDirty(true);
            setCriteria((old) => [...old, blank()]);
          }}
          disabled={criteria.length >= 50}
        >
          + Ajouter un critère
        </button>
        <button className="secondary" disabled={a.busy || !dirty}>
          Enregistrer le brouillon
        </button>
        <button
          type="button"
          className="primary"
          disabled={a.busy}
          onClick={() => {
            const problem =
              check() ||
              (total !== 20
                ? "Le total des points doit faire exactement 20 (actuellement " + grade(total) + ")."
                : "");
            if (problem) return a.setError(problem);
            if (
              !window.confirm(
                "Une fois publiée, la grille ne pourra plus être modifiée (vous pourrez créer une nouvelle version). Publier maintenant ?",
              )
            )
              return;
            void a.run(async () => {
              const revision = dirty ? (await save()).revision : grid.revision;
              await send("grilles/" + grid.id + "/publication", "POST", {
                revision,
              });
              await reload();
            }, "Grille publiée : elle sert maintenant pour les entretiens oraux à venir.");
          }}
        >
          Publier la grille
        </button>
        <Help text="Publier rend la grille utilisable pour l’oral. La dernière grille publiée est utilisée pour les jurys dont l’oral n’est pas encore planifié ; les oraux déjà planifiés gardent leur grille." />
      </div>
    </form>
  );
}

function RulesTab() {
  const sessions = useResource<{ items: Session[] }>("sessions-concours");
  const [id, setId] = useState("");
  const items = sessions.data?.items || [];
  const current = id || items[0]?.id || "";
  return (
    <section className="panel">
      <h2 className="with-help">
        Règle de calcul de la note finale
        <Help text="Chaque session (année universitaire) a sa règle : le poids de l’écrit et de l’oral (1 et 1 par défaut), l’arrondi et, si vous le souhaitez, un seuil d’admission automatique. Une nouvelle version remplace la précédente ; les anciennes restent consultables." />
      </h2>
      <Loading
        loading={sessions.loading && !sessions.data}
        error={sessions.error}
      />
      {sessions.data && !items.length && (
        <p className="notice">
          Aucune session n’existe encore. La Coordination Concours la crée dans
          le menu « Concours ».
        </p>
      )}
      {items.length > 0 && (
        <Field label="Session" help="L’année universitaire concernée par la règle.">
          <select value={current} onChange={(e) => setId(e.target.value)}>
            {items.map((s) => (
              <option key={s.id} value={s.id}>
                {s.annee ? "Session " + s.annee : s.libelle} ·{" "}
                {label(labels.session, s.etat)}
              </option>
            ))}
          </select>
        </Field>
      )}
      {current && <RuleForm key={current} sessionId={current} />}
    </section>
  );
}
