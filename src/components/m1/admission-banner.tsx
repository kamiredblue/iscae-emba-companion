"use client";
import { useEffect, useState } from "react";
import { api } from "./api";
type Item = {
  id: string;
  reference: string;
  decision: "admis" | "non_admis";
  session: string;
  decide_le: string;
};
/** Décision après le concours : félicitations et lettre, ou réponse du jury (candidat). */
export function AdmissionBanner() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    const abort = new AbortController();
    api<{ items: Item[] }>("me/admissions", { signal: abort.signal })
      .then((r) => setItems(r.items))
      .catch(() => undefined);
    return () => abort.abort();
  }, []);
  return (
    <>
      {items.map((x) =>
        x.decision === "non_admis" ? (
          <section key={x.id} className="decision-card" aria-live="polite">
            <div>
              <p className="eyebrow">RÉPONSE DU JURY</p>
              <h2>Votre candidature n’a pas été retenue</h2>
              <p>
                Merci pour votre participation au concours « {x.session} ». Le
                jury n’a pas pu retenir votre candidature pour cette promotion ;
                votre courrier explique la suite possible.
              </p>
            </div>
            <a href={`/api/v1/admissions/${x.id}/lettre`}>
              Lire mon courrier (PDF)
            </a>
          </section>
        ) : (
        <section key={x.id} className="admitted-banner" aria-live="polite">
          <div>
            <p className="eyebrow">FÉLICITATIONS</p>
            <h2>Vous êtes admis(e) à l’Executive MBA</h2>
            <p>
              Le jury a retenu votre candidature à l’issue du concours « {x.session} ».
              Votre lettre d’acceptation officielle est prête.
            </p>
          </div>
          <a href={`/api/v1/admissions/${x.id}/lettre`}>
            Télécharger ma lettre (PDF)
          </a>
        </section>
        ),
      )}
    </>
  );
}
