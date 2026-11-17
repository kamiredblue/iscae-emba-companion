"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  useResource,
  useAction,
  Feedback,
  Loading,
  Field,
  Badge,
  send,
  fd,
  val,
  type Grid,
  type Criterion,
} from "./common";
export function Grids() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const r = useResource<{ items: Grid[] }>(
    "grilles?q=" + encodeURIComponent(q),
  );
  const a = useAction();
  return (
    <>
      <p className="eyebrow">ADMINISTRATION FONCTIONNELLE</p>
      <h1>Grilles de notation</h1>
      <p>
        Une version publiée est figée. Les évaluations conservent la version qui
        leur a été affectée.
      </p>
      <Feedback {...a} />
      <Loading {...r} />
      <section className="panel">
        <h2>Créer une grille</h2>
        <form
          className="question-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const d = fd(e.currentTarget);
            void a.run(async () => {
              const g = await send<Grid>("grilles", "POST", {
                code: val(d, "code"),
                libelle: val(d, "libelle"),
                criteres: [],
              });
              router.push("/configuration/grilles/" + g.id);
            });
          }}
        >
          <Field label="Code stable">
            <input
              name="code"
              required
              pattern="[A-Za-z][A-Za-z0-9_-]{0,49}"
              maxLength={50}
            />
          </Field>
          <Field label="Libellé">
            <input name="libelle" required maxLength={200} />
          </Field>
          <button className="primary" disabled={a.busy}>
            Créer le brouillon
          </button>
        </form>
      </section>
      <section className="panel">
        <Field label="Filtrer les grilles">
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
                <th>Grille</th>
                <th>Version</th>
                <th>État</th>
                <th>Critères</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((g) => (
                <tr key={g.id}>
                  <td>
                    {g.libelle}
                    <small className="m2-muted">{g.code}</small>
                  </td>
                  <td>{g.numero}</td>
                  <td>
                    <Badge>{g.etat}</Badge>
                  </td>
                  <td>{g.criteres_count}</td>
                  <td>
                    <Link href={"/configuration/grilles/" + g.id}>Ouvrir</Link>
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
  refresh,
}: {
  grid: Grid;
  refresh: () => Promise<unknown>;
}) {
  const router = useRouter(),
    a = useAction();
  const [name, setName] = useState(grid.libelle);
  const [dirty, setDirty] = useState(false);
  const [criteria, setCriteria] = useState<EditCriterion[]>(
    grid.criteres.map((c: Criterion) => ({
      code: c.code,
      libelle: c.libelle,
      noteMin: Number(c.note_min),
      noteMax: Number(c.note_max),
      coefficient: Number(c.coefficient),
      commentaireRequis: c.commentaire_requis,
    })),
  );
  const locked = grid.etat !== "brouillon";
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
  return (
    <>
      <Feedback {...a} />
      <div className="actions">
        <Badge>
          {grid.etat} · v{grid.numero}
        </Badge>
        <button
          disabled={a.busy}
          onClick={() =>
            void a.run(async () => {
              const next = await send<Grid>("grilles", "POST", {
                code: grid.code,
                libelle: grid.libelle,
                sourceId: grid.id,
                criteres: [],
              });
              router.push("/configuration/grilles/" + next.id);
            })
          }
        >
          Créer une nouvelle version
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void a.run(async () => {
            await send("grilles/" + grid.id, "PATCH", {
              revision: grid.revision,
              code: grid.code,
              libelle: name,
              criteres: criteria,
            });
            await refresh();
          });
        }}
      >
        <section className="panel">
          <Field label="Libellé">
            <input
              value={name}
              maxLength={200}
              required
              onChange={(e) => {
                setName(e.target.value);
                setDirty(true);
              }}
              disabled={locked}
            />
          </Field>
          <p>
            Code : {grid.code}. Barème de chaque critère et coefficient
            strictement positif. Le commentaire obligatoire est contrôlé lors de
            la validation.
          </p>
          {criteria.map((c, i) => (
            <fieldset className="m2-criterion" key={i} disabled={locked}>
              <legend>Critère {i + 1}</legend>
              <div className="question-grid">
                <Field label="Code">
                  <input
                    required
                    pattern="[A-Za-z][A-Za-z0-9_]{0,49}"
                    value={c.code}
                    onChange={(e) => update(i, "code", e.target.value)}
                  />
                </Field>
                <Field label="Libellé">
                  <input
                    required
                    value={c.libelle}
                    maxLength={200}
                    onChange={(e) => update(i, "libelle", e.target.value)}
                  />
                </Field>
                <Field label="Minimum">
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    step="any"
                    required
                    value={c.noteMin}
                    onChange={(e) =>
                      update(i, "noteMin", Number(e.target.value))
                    }
                  />
                </Field>
                <Field label="Maximum">
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    step="any"
                    required
                    value={c.noteMax}
                    onChange={(e) =>
                      update(i, "noteMax", Number(e.target.value))
                    }
                  />
                </Field>
                <Field label="Coefficient">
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
                <label className="m2-check">
                  <input
                    type="checkbox"
                    checked={c.commentaireRequis}
                    onChange={(e) =>
                      update(i, "commentaireRequis", e.target.checked)
                    }
                  />{" "}
                  Commentaire obligatoire
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setCriteria((old) => old.filter((_, n) => n !== i));
                }}
              >
                Retirer ce critère
              </button>
            </fieldset>
          ))}
          {!locked && (
            <div className="actions">
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setCriteria((old) => [...old, blank()]);
                }}
                disabled={criteria.length >= 50}
              >
                Ajouter un critère
              </button>
              <button className="primary" disabled={a.busy}>
                Enregistrer le brouillon
              </button>
            </div>
          )}
        </section>
      </form>
      {!locked && (
        <section className="panel">
          <h2>Publication</h2>
          <p>
            Enregistrez vos changements avant publication. Celle-ci fige les
            critères et retire la précédente version du catalogue des nouvelles
            affectations.
          </p>
          <button
            className="primary"
            disabled={a.busy || dirty || criteria.length === 0}
            onClick={() =>
              void a.run(async () => {
                await send("grilles/" + grid.id + "/publication", "POST", {
                  revision: grid.revision,
                });
                await refresh();
              }, "Version publiée. Les évaluations existantes gardent leur grille.")
            }
          >
            Publier la version enregistrée
          </button>
          {dirty && <p>Enregistrez les modifications avant de publier.</p>}
        </section>
      )}
    </>
  );
}
export function GridDetail({ id }: { id: string }) {
  const r = useResource<Grid>("grilles/" + id);
  return (
    <>
      <Link href="/configuration/grilles">← Grilles</Link>
      <h1>{r.data?.libelle || "Grille de notation"}</h1>
      <Loading {...r} />
      {r.data && (
        <GridForm
          key={id + ":" + r.data.revision}
          grid={r.data}
          refresh={r.refresh}
        />
      )}
    </>
  );
}
