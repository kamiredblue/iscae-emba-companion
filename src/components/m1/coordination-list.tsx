"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "./api";
import { useActor } from "./shell";
import { statusLabels } from "@/lib/m1-types";
import { Field, Help } from "../m2/common";
import { Avatar } from "./avatar";
type Row = {
  id: string;
  candidate_name: string;
  code_candidat: string;
  candidate_email: string;
  candidate_photo: string | null;
  statut: string;
  campagne: string;
  annee: string | null;
  depose_le: string;
};
type Year = {
  id: string;
  annee: string | null;
  libelle: string;
  ouverte: boolean;
  candidats: number;
};

/**
 * Candidatures de la Coordination Concours : une session (année universitaire)
 * à la fois, avec export Excel (liste + statistiques) et téléchargement de
 * tous les documents en ZIP.
 */
export function CoordinationList({ initialSession }: { initialSession?: string }) {
  const actor = useActor();
  const router = useRouter();
  const [years, setYears] = useState<Year[] | null>(null);
  const [session, setSession] = useState(initialSession || "");
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ status: "", search: "" });
  const [cursor, setCursor] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const allowed = actor.roles.includes("coordination");
  useEffect(() => {
    if (!allowed) return;
    api<{ items: Year[] }>("documents")
      .then((r) => setYears(r.items))
      .catch((e) => setError(e.message));
  }, [allowed]);
  const current = years?.find((y) => y.id === session)?.id || years?.[0]?.id || "";
  useEffect(() => {
    if (!current) {
      if (years) setLoading(false);
      return;
    }
    const abort = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ limit: "50", campagneId: current });
    if (filter.status) params.set("statut", filter.status);
    if (filter.search) params.set("q", filter.search);
    if (cursor) params.set("cursor", cursor);
    api<{ items: Row[]; nextCursor: string | null }>("candidatures?" + params, {
      signal: abort.signal,
    })
      .then((r) => {
        setRows(r.items);
        setNext(r.nextCursor);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [filter, cursor, current, years]);
  if (!allowed)
    return (
      <p className="error">
        Cet espace est réservé à la Coordination Concours habilitée.
      </p>
    );
  const year = years?.find((y) => y.id === current);
  const exportParams = new URLSearchParams({ campagneId: current });
  if (filter.status) exportParams.set("statut", filter.status);
  if (filter.search) exportParams.set("q", filter.search);
  const zipParams = new URLSearchParams();
  if (filter.status) zipParams.set("statut", filter.status);
  const choose = (id: string) => {
    setSession(id);
    setCursor(null);
    router.replace("/coordination?session=" + id, { scroll: false });
  };
  return (
    <>
      <p className="eyebrow">COORDINATION CONCOURS</p>
      <div className="page-title">
        <div>
          <h1>Candidatures</h1>
          <p className="muted">
            Les dossiers déposés pour une session. Ouvrez un dossier pour le
            vérifier puis enregistrer votre décision.
          </p>
        </div>
      </div>
      <section className="panel">
        {years && years.length > 0 && (
          <div className="session-picker">
            <Field
              label="Session"
              help="L’année universitaire pour laquelle les candidats ont postulé. Seuls les dossiers de cette session sont affichés."
            >
              <select value={current} onChange={(e) => choose(e.target.value)}>
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.libelle} · {y.candidats} dossier(s) déposé(s) ·{" "}
                    {y.ouverte ? "ouverte" : "fermée"}
                  </option>
                ))}
              </select>
            </Field>
            <div className="actions">
              <a
                className="secondary"
                href={"/api/v1/candidatures/export?" + exportParams}
              >
                Exporter en Excel
              </a>
              <Help text="Un fichier Excel avec la liste des candidats affichés (filtres compris) et une feuille « Statistiques » : statuts, femmes et hommes, âges, expérience, diplômes, secteurs, établissements." />
              <a
                className="secondary"
                href={`/api/v1/documents/sessions/${current}/zip?${zipParams}`}
              >
                Tous les documents (ZIP)
              </a>
              <Help text="Une archive ZIP avec un dossier par candidat : fiche récapitulative, pièces justificatives, convocations et courriers. Le téléchargement peut prendre un moment." />
            </div>
          </div>
        )}
        {years && !years.length && (
          <p className="notice">
            Aucune session ne vous est attribuée. Créez une session dans
            « Concours » ou demandez l’accès à l’administrateur.
          </p>
        )}
        <form
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setCursor(null);
            setFilter({ status, search });
          }}
        >
          <Field
            label="Rechercher un candidat"
            help="Tapez un nom ou un identifiant candidat (EMBA-…), puis cliquez sur « Rechercher »."
          >
            <input
              type="search"
              placeholder="Nom ou identifiant candidat"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              maxLength={100}
            />
          </Field>
          <Field
            label="Statut"
            help="Déposé : à prendre en charge. En vérification : vous l’examinez. Complément demandé : en attente du candidat. Recevable (présélectionné) / Non recevable : décision prise."
          >
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous les statuts</option>
              {Object.entries(statusLabels)
                .filter(([s]) => s !== "brouillon")
                .map(([s, label]) => (
                  <option value={s} key={s}>
                    {label}
                  </option>
                ))}
            </select>
          </Field>
          <button className="primary" disabled={loading}>
            Rechercher
          </button>
        </form>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <p role="status">Chargement…</p>
        ) : (
          <div className="table-scroll">
            <table>
              <caption className="visually-hidden">
                Candidatures déposées · {year?.libelle}
              </caption>
              <thead>
                <tr>
                  <th>Candidat</th>
                  <th>Statut</th>
                  <th>Dépôt</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="person-cell">
                        <Avatar
                          name={r.candidate_name}
                          src={
                            r.candidate_photo
                              ? `/api/v1/candidatures/${r.id}/photo?v=${r.candidate_photo}`
                              : null
                          }
                          size={36}
                        />
                        <span>
                          <strong>{r.candidate_name}</strong>
                          <small>
                            {r.code_candidat} · {r.candidate_email}
                          </small>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="badge">{statusLabels[r.statut]}</span>
                    </td>
                    <td>
                      {r.depose_le
                        ? new Date(r.depose_le).toLocaleDateString("fr-FR")
                        : "—"}
                    </td>
                    <td>
                      <Link className="secondary" href={`/coordination/${r.id}`}>
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && (
              <p className="muted empty-state">
                Aucune candidature pour cette session et ces filtres.
              </p>
            )}
          </div>
        )}
        <div className="actions">
          {cursor && (
            <button className="secondary" onClick={() => setCursor(null)}>
              Première page
            </button>
          )}
          {next && (
            <button className="secondary" onClick={() => setCursor(next)}>
              Page suivante →
            </button>
          )}
        </div>
      </section>
    </>
  );
}
