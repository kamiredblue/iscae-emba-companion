"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "./api";
import { useActor } from "./shell";
import { statusLabels } from "@/lib/m1-types";
type Campaign = {
  id: string;
  libelle: string;
  cloture: string;
  numero: number;
};
type Row = {
  id: string;
  statut: string;
  campagne: string;
  code_candidat: string;
  candidate_name: string;
};
export function Dashboard() {
  const actor = useActor();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const abort = new AbortController();
    Promise.all([
      api<{ items: Campaign[] }>("campagnes/ouvertes", {
        signal: abort.signal,
      }),
      api<{ items: Row[] }>("candidatures", { signal: abort.signal }),
    ])
      .then(([c, r]) => {
        setCampaigns(c.items);
        setRows(r.items);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, []);
  const coord = actor.roles.includes("coordination");
  return (
    <>
      <p className="eyebrow">
        {coord ? "COORDINATION EMBA" : "ESPACE CANDIDAT"}
      </p>
      <div className="page-title">
        <div>
          <h1>Bonjour, {actor.name.split(" ")[0]}</h1>
          <p className="muted">
            {coord
              ? "Retrouvez les candidatures déposées dans votre périmètre."
              : "Complétez votre dossier à votre rythme et suivez son avancement."}
          </p>
        </div>
        {actor.candidateCode && (
          <span className="badge">{actor.candidateCode}</span>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">Chargement des dossiers…</p>
      ) : (
        <>
          <section className="panel" id="dossiers">
            <h2>{coord ? "Dossiers à instruire" : "Mes candidatures"}</h2>
            {!rows.length && (
              <p className="muted">Aucun dossier pour le moment.</p>
            )}
            <div className="card-list">
              {rows.map((row) => (
                <article key={row.id} className="dossier-card">
                  <div>
                    <span className="badge">{statusLabels[row.statut]}</span>
                    <h3>{row.campagne}</h3>
                    <p className="muted">
                      {coord ? row.candidate_name : row.code_candidat}
                    </p>
                  </div>
                  <Link
                    className="primary"
                    href={
                      coord
                        ? `/coordination/${row.id}`
                        : `/candidatures/${row.id}`
                    }
                  >
                    {coord ? "Consulter le dossier" : "Ouvrir mon dossier"} →
                  </Link>
                </article>
              ))}
            </div>
            {coord && (
              <Link className="secondary" href="/coordination">
                Rechercher et filtrer les candidatures
              </Link>
            )}
          </section>
          {actor.roles.includes("candidat") && (
            <section className="panel">
              <h2>Campagnes ouvertes</h2>
              <div className="card-list">
                {campaigns.map((c) => (
                  <article className="dossier-card" key={c.id}>
                    <div>
                      <h3>{c.libelle}</h3>
                      <p className="muted">
                        Clôture :{" "}
                        {new Date(c.cloture).toLocaleDateString("fr-FR")} ·
                        Formulaire v{c.numero}
                      </p>
                    </div>
                    <button
                      className="secondary"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          const d = await api<{ id: string }>("candidatures", {
                            method: "POST",
                            body: JSON.stringify({ campagneId: c.id }),
                          });
                          router.push(`/candidatures/${d.id}`);
                        } catch (e) {
                          setError((e as Error).message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Créer ou reprendre mon dossier
                    </button>
                  </article>
                ))}
              </div>
              {!campaigns.length && (
                <p className="muted">Aucune campagne ouverte.</p>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
