"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "./api";
import { useActor } from "./shell";
import { statusLabels } from "@/lib/m1-types";
import { MyConvocations } from "../m2/convocations";
import { AdmissionBanner } from "./admission-banner";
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
  campagne_id: string;
  code_candidat: string;
  candidate_name: string;
  depose_le: string | null;
};
/** Ce que signifie chaque statut, en une phrase, pour le candidat. */
const candidateStatus: Record<string, string> = {
  brouillon:
    "Pas encore déposé. Terminez-le, puis cliquez sur « Confirmer le dépôt » dans l’onglet Récapitulatif.",
  soumis: "Déposé. La coordination va bientôt le vérifier.",
  en_verification: "La coordination est en train de vérifier votre dossier.",
  incomplet:
    "La coordination vous demande un complément. Ouvrez votre dossier pour voir ce qui manque.",
  recevable:
    "Dossier accepté. Vous serez convoqué(e) au concours : la convocation apparaîtra ci-dessous.",
  non_recevable:
    "Dossier non retenu. Contactez la coordination pour plus d’informations.",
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
      api<{ items: Row[] }>("candidatures?limit=100", {
        signal: abort.signal,
      }),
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
  const candidate = actor.roles.includes("candidat");
  const mine = rows.filter((r) => r.code_candidat === actor.candidateCode);
  const toReview = rows.filter((r) =>
    ["soumis", "en_verification"].includes(r.statut),
  );
  const start = async (campaignId: string) => {
    setBusy(true);
    try {
      const d = await api<{ id: string }>("candidatures", {
        method: "POST",
        body: JSON.stringify({ campagneId: campaignId }),
      });
      // Nouveau dossier : on commence avec l’assistant (CV, puis questions une par une).
      router.push(`/candidatures/${d.id}/assistant`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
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
              ? "Que voulez-vous faire aujourd’hui ?"
              : "Préparez votre dossier à votre rythme : tout est enregistré."}
          </p>
        </div>
        {actor.candidateCode && (
          <span className="badge" title="Votre identifiant candidat">
            {actor.candidateCode}
          </span>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {candidate && <AdmissionBanner />}
      {loading ? (
        <p role="status" className="muted">
          Chargement…
        </p>
      ) : (
        <>
          {coord && (
            <div className="home-actions">
              <Link className="home-card" href="/coordination">
                <span className="home-card-num">1</span>
                <strong>Vérifier les dossiers</strong>
                <span>
                  {toReview.length
                    ? toReview.length + " dossier(s) déposé(s) à vérifier."
                    : "Ouvrir la liste des candidatures déposées."}
                </span>
              </Link>
              <Link className="home-card" href="/concours">
                <span className="home-card-num">2</span>
                <strong>Organiser le concours</strong>
                <span>
                  Épreuves, horaires, candidats, convocations, présences et
                  résultats, étape par étape.
                </span>
              </Link>
            </div>
          )}
          {coord && toReview.length > 0 && (
            <section className="panel">
              <h2>Dossiers à vérifier</h2>
              <div className="card-list">
                {toReview.slice(0, 5).map((row) => (
                  <article key={row.id} className="dossier-card">
                    <div>
                      <span className="badge">{statusLabels[row.statut]}</span>
                      <h3>{row.candidate_name}</h3>
                      <p className="muted">{row.campagne}</p>
                    </div>
                    <Link className="primary" href={`/coordination/${row.id}`}>
                      Ouvrir le dossier →
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
          {candidate && (
            <>
              {!mine.length && (
                <ol className="mini-steps lead-steps">
                  <li>Cliquez sur « Commencer mon dossier » ci-dessous.</li>
                  <li>
                    L’assistant lit votre CV et vous pose les questions qui
                    manquent. Joignez vos pièces (PDF ou photo). Tout est
                    enregistré : vous pouvez revenir plus tard.
                  </li>
                  <li>Relisez le récapitulatif et confirmez le dépôt.</li>
                </ol>
              )}
              <section className="panel" id="dossiers">
                <h2>Mon dossier de candidature</h2>
                {!mine.length && (
                  <p className="muted">Vous n’avez pas encore de dossier.</p>
                )}
                <div className="card-list">
                  {mine.map((row) => (
                    <article key={row.id} className="dossier-card">
                      <div>
                        <span className="badge">
                          {statusLabels[row.statut]}
                        </span>
                        <h3>{row.campagne}</h3>
                        <p>{candidateStatus[row.statut]}</p>
                      </div>
                      <div className="actions">
                        {row.statut === "brouillon" ? (
                          <>
                            <Link
                              className="primary"
                              href={`/candidatures/${row.id}/assistant`}
                            >
                              Continuer mon dossier →
                            </Link>
                            <Link
                              className="secondary"
                              href={`/candidatures/${row.id}`}
                            >
                              Remplir le formulaire
                            </Link>
                          </>
                        ) : (
                          <Link
                            className="primary"
                            href={`/candidatures/${row.id}`}
                          >
                            Ouvrir mon dossier →
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                  {campaigns
                    .filter((c) => !mine.some((r) => r.campagne_id === c.id))
                    .map((c) => (
                      <article className="dossier-card" key={c.id}>
                        <div>
                          <span className="badge">Candidatures ouvertes</span>
                          <h3>{c.libelle}</h3>
                          <p className="muted">
                            Date limite :{" "}
                            {new Date(c.cloture).toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <button
                          className="primary"
                          disabled={busy}
                          onClick={() => void start(c.id)}
                        >
                          Commencer mon dossier →
                        </button>
                      </article>
                    ))}
                </div>
                {!campaigns.length && !mine.length && (
                  <p className="muted">
                    Aucune campagne de candidature n’est ouverte pour le moment.
                  </p>
                )}
              </section>
              <MyConvocations />
            </>
          )}
        </>
      )}
    </>
  );
}
