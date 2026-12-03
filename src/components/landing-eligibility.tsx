"use client";
import Link from "next/link";
import { useState } from "react";

/** Auto-évaluation indicative des conditions d’accès (la décision revient au jury). */
export function Eligibility() {
  const [degree, setDegree] = useState<"bac3" | "bac4" | null>(null);
  const [years, setYears] = useState(5);
  const [project, setProject] = useState<"oui" | "non" | null>(null);
  const done = degree !== null && project !== null;
  const verdict = !done
    ? null
    : degree === "bac3"
      ? {
          tone: "no",
          title: "Un diplôme de 2ᵉ cycle est demandé",
          text: "Le programme s’adresse aux titulaires d’un Bac+4 ou plus. Contactez la coordination si vous avez une équivalence.",
        }
      : years >= 5
        ? {
            tone: "ok",
            title:
              project === "oui"
                ? "Votre profil correspond aux conditions d’accès"
                : "Vous remplissez les conditions de base",
            text:
              project === "oui"
                ? "Diplôme, expérience et projet : vous pouvez préparer votre dossier dès maintenant."
                : "Prenez le temps de formuler votre projet de carrière : c’est un vrai atout devant le jury.",
          }
        : years === 4
          ? {
              tone: "maybe",
              title: "Possible, selon votre expérience",
              text: "Quatre années peuvent être acceptées si le jury de présélection juge votre expérience probante.",
            }
          : {
              tone: "no",
              title: "Encore un peu d’expérience",
              text: "Il faut en principe 5 ans d’expérience en tant que cadre. Revenez nous voir bientôt !",
            };
  return (
    <div className="ac-elig-card">
      <fieldset>
        <legend>Votre plus haut diplôme</legend>
        <div className="ac-seg">
          <button type="button" aria-pressed={degree === "bac3"} onClick={() => setDegree("bac3")}>
            Bac+2 ou Bac+3
          </button>
          <button type="button" aria-pressed={degree === "bac4"} onClick={() => setDegree("bac4")}>
            Bac+4, Bac+5 ou plus
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>
          Années d’expérience en tant que cadre : <strong>{years === 20 ? "20 et plus" : years}</strong>
        </legend>
        <input
          type="range"
          min={0}
          max={20}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          aria-label="Années d’expérience"
          style={{ ["--v" as string]: `${(years / 20) * 100}%` }}
        />
        <div className="ac-range-scale" aria-hidden="true">
          <span>0</span>
          <span>5</span>
          <span>10</span>
          <span>15</span>
          <span>20+</span>
        </div>
      </fieldset>
      <fieldset>
        <legend>Avez-vous un projet de carrière précis ?</legend>
        <div className="ac-seg">
          <button type="button" aria-pressed={project === "oui"} onClick={() => setProject("oui")}>
            Oui
          </button>
          <button type="button" aria-pressed={project === "non"} onClick={() => setProject("non")}>
            Pas encore
          </button>
        </div>
      </fieldset>
      <div className={"ac-verdict" + (verdict ? " " + verdict.tone : "")} aria-live="polite">
        {verdict ? (
          <>
            <strong>{verdict.title}</strong>
            <p>{verdict.text}</p>
            {verdict.tone !== "no" && (
              <Link href="/inscription">Préparer mon dossier →</Link>
            )}
          </>
        ) : (
          <p>Répondez aux trois questions pour voir le résultat.</p>
        )}
      </div>
      <p className="ac-fine">Indication seulement : la décision appartient au jury de présélection.</p>
    </div>
  );
}
