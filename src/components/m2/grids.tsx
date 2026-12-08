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
      <p className="eyebrow">ADMINISTRATION FONCTIONNELLE</p>
      <h1>Grilles et règles</h1>
      <p className="lead">
        Préparez ici ce qui sert à noter les candidats : les grilles de notation
        (les critères notés) et la règle de calcul de la note finale.
      </p>
      <nav className="page-tabs" aria-label="Rubriques">
        {[
          ["grilles", "1. Grilles de notation"],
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
          Grilles de notation
          <Help text="Une grille de notation est la liste des critères notés pendant une épreuve, par exemple « Analyse » sur 20 et « Expression » sur 10." />
        </h2>
        <ol className="mini-steps">
          <li>Créez la grille et donnez-lui un nom.</li>
          <li>Ajoutez les critères (ce qu’on note) avec leur note maximum.</li>
          <li>
            Publiez-la : la coordination pourra la choisir pour une épreuve.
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
              help="Un nom clair qui dit à quoi sert la grille. Exemple : « Grille de l’écrit 2027 »."
            >
              <input
                required
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Grille de l’écrit 2027"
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
  noteMax: 20,
  coefficient: 1,
  commentaireRequis: false,
});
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
    const bad = criteria.find((c) => !(c.noteMax > c.noteMin));
    if (bad)
      return (
        "« " +
        bad.libelle +
        " » : la note maximum doit être plus grande que la note minimum."
      );
    if (criteria.some((c) => !(c.coefficient > 0)))
      return "Le poids de chaque critère doit être plus grand que 0.";
    return "";
  }
  async function save() {
    const taken = criteria.map((c) => c.code).filter(Boolean);
    const criteres = criteria.map((c) => {
      if (c.code) return { ...c, libelle: c.libelle.trim() };
      const code = criterionCode(c.libelle, taken);
      taken.push(code);
      return { ...c, code, libelle: c.libelle.trim() };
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
              <th>Critère</th>
              <th>Barème</th>
              <th>Poids</th>
              <th>Commentaire</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.code}>
                <td>{c.libelle}</td>
                <td>
                  de {grade(c.noteMin)} à {grade(c.noteMax)}
                </td>
                <td>{grade(c.coefficient)}</td>
                <td>{c.commentaireRequis ? "Conseillé" : "Facultatif"}</td>
              </tr>
            ))}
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
              label="Note minimum"
              help="La plus petite note possible pour ce critère. En général 0."
            >
              <input
                type="number"
                min="0"
                max="1000"
                step="any"
                required
                value={c.noteMin}
                onChange={(e) => update(i, "noteMin", Number(e.target.value))}
              />
            </Field>
            <Field
              label="Note maximum"
              help="La meilleure note possible pour ce critère. Exemple : 20."
            >
              <input
                type="number"
                min="0"
                max="1000"
                step="any"
                required
                value={c.noteMax}
                onChange={(e) => update(i, "noteMax", Number(e.target.value))}
              />
            </Field>
            <Field
              label="Poids"
              help="L’importance du critère dans la note de l’épreuve. Un critère de poids 2 compte deux fois plus qu’un critère de poids 1."
            >
              <input
                type="number"
                min="0.001"
                max="1000"
                step="any"
                required
                value={c.coefficient}
                onChange={(e) =>
                  update(i, "coefficient", Number(e.target.value))
                }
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
            const problem = check();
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
            }, "Grille publiée : la coordination peut maintenant la choisir pour une épreuve.");
          }}
        >
          Publier la grille
        </button>
        <Help text="Publier rend la grille utilisable par la coordination. Si une version précédente était publiée, elle est remplacée pour les nouvelles épreuves." />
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
        <Help text="Chaque session de concours a sa propre règle : le poids de chaque épreuve et l’arrondi. Une nouvelle version remplace la précédente ; les anciennes restent consultables." />
      </h2>
      <Loading
        loading={sessions.loading && !sessions.data}
        error={sessions.error}
      />
      {sessions.data && !items.length && (
        <p className="notice">
          Aucune session de concours n’existe encore. La coordination la crée
          dans le menu « Concours ».
        </p>
      )}
      {items.length > 0 && (
        <Field label="Session" help="Le concours concerné par la règle.">
          <select value={current} onChange={(e) => setId(e.target.value)}>
            {items.map((s) => (
              <option key={s.id} value={s.id}>
                {s.libelle} · {s.campagne} · {label(labels.session, s.etat)}
              </option>
            ))}
          </select>
        </Field>
      )}
      {current && <RuleForm key={current} sessionId={current} />}
    </section>
  );
}
