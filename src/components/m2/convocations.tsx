"use client";
import { useResource, Loading, slotWhen } from "./common";
type Convocation = {
  id: string;
  numero: number;
  generee_le: string;
  contenu_fige: {
    session: string;
    epreuve: string;
    lieu: string;
    debut: string;
    fin: string;
    corps: string;
  };
};
/** Section « Mes convocations » du tableau de bord candidat. */
export function MyConvocations() {
  const r = useResource<{ items: Convocation[] }>("convocations");
  return (
    <section className="panel" id="convocations">
      <h2>Mes convocations</h2>
      <Loading loading={r.loading && !r.data} error={r.error} />
      {r.data?.items.length === 0 && (
        <p className="muted">
          Aucune convocation pour le moment. Si votre dossier est accepté, la
          coordination vous convoquera au concours et votre convocation
          apparaîtra ici.
        </p>
      )}
      <div className="card-list">
        {r.data?.items.map((c) => (
          <article className="dossier-card" key={c.id}>
            <div>
              <h3>{c.contenu_fige.epreuve}</h3>
              <p>
                {slotWhen(c.contenu_fige.debut, c.contenu_fige.fin)} (heure du
                Maroc)
                <br />
                {c.contenu_fige.lieu}
              </p>
              <p className="muted small">{c.contenu_fige.session}</p>
            </div>
            <a
              className="primary"
              href={"/api/v1/convocations/" + c.id + "/pdf"}
            >
              Télécharger ma convocation (PDF)
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
