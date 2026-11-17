"use client";
import { useResource, Loading, dateTime } from "./common";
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
export function Convocations() {
  const r = useResource<{ items: Convocation[] }>("convocations");
  return (
    <>
      <p className="eyebrow">MON CONCOURS</p>
      <h1>Mes convocations</h1>
      <p>
        Retrouvez les convocations générées par la coordination pour votre
        dossier.
      </p>
      <Loading {...r} />
      {r.data?.items.length === 0 && (
        <section className="panel">
          <p>Aucune convocation disponible pour le moment.</p>
        </section>
      )}
      {r.data?.items.map((c) => (
        <section className="panel" key={c.id}>
          <h2>{c.contenu_fige.epreuve}</h2>
          <p>
            {c.contenu_fige.session}
            <br />
            {dateTime(c.contenu_fige.debut)} → {dateTime(c.contenu_fige.fin)} ·
            heure de Casablanca
            <br />
            {c.contenu_fige.lieu}
          </p>
          <p>{c.contenu_fige.corps}</p>
          <a className="primary" href={"/api/v1/convocations/" + c.id + "/pdf"}>
            Télécharger ma convocation PDF
          </a>
        </section>
      ))}
    </>
  );
}
