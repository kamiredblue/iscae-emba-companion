"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "./api";
import { useActor } from "./shell";
import { statusLabels } from "@/lib/m1-types";
import { Field } from "../m2/common";
import { Avatar } from "./avatar";
type Row = {
  id: string;
  candidate_name: string;
  code_candidat: string;
  candidate_email: string;
  candidate_photo: string | null;
  statut: string;
  campagne: string;
  depose_le: string;
};
export function CoordinationList() {
  const actor = useActor();
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ status: "", search: "" });
  const [cursor, setCursor] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ limit: "30" });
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
  }, [filter, cursor]);
  if (!actor.roles.includes("coordination"))
    return (
      <p className="error">
        Cet espace est réservé à la coordination habilitée.
      </p>
    );
  return (
    <>
      <p className="eyebrow">COORDINATION · M1</p>
      <div className="page-title">
        <div>
          <h1>Candidatures</h1>
          <p className="muted">
            Les dossiers déposés par les candidats. Ouvrez un dossier pour le
            vérifier puis enregistrer votre décision.
          </p>
        </div>
      </div>
      <section className="panel">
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
            help="Déposé : à prendre en charge. En vérification : vous l’examinez. Complément demandé : en attente du candidat. Recevable / Non recevable : décision prise."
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
                Candidatures soumises
              </caption>
              <thead>
                <tr>
                  <th>Candidat</th>
                  <th>Campagne</th>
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
                          <small>{r.code_candidat}</small>
                        </span>
                      </span>
                    </td>
                    <td>{r.campagne}</td>
                    <td>
                      <span className="badge">{statusLabels[r.statut]}</span>
                    </td>
                    <td>{new Date(r.depose_le).toLocaleDateString("fr-FR")}</td>
                    <td>
                      <Link
                        className="secondary"
                        href={`/coordination/${r.id}`}
                      >
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && (
              <p className="muted empty-state">
                Aucune candidature dans ce périmètre et ces filtres.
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
