import Link from "next/link";
import type { CSSProperties } from "react";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "./landing.css";
import { Brand } from "@/components/m1/shell";
import { DemoProfiles, DemoSwitch } from "@/components/mode-demonstration";
import { LandingEffects } from "@/components/landing-effects";
import { demoActive, demoAvailable } from "@/server/mode-demonstration";

/** Site officiel : les informations du programme ci-dessous en sont reprises. */
const OFFICIAL = "https://groupeiscae.ma/fr/executive-mba/";
const ALBUM = "https://digitalpublishing.cloud/EMBA-ISCAE-/";
const delay = (s: number) => ({ "--d": s + "s" }) as CSSProperties;

const brief = [
  ["Durée", "24 mois (hors thèse)"],
  ["Rythme", "Vendredi 15h – 22h · Samedi 9h – 17h"],
  ["Fréquence", "3 semaines sur 4 — une semaine libérée par mois"],
  ["Niveau requis", "Diplôme de 2ème cycle (Bac+4) + 5 ans d’expérience"],
  ["Campus", "ISCAE-Casablanca"],
];
const ticker = [
  "Accrédité AMBA depuis 2017",
  "N°3 des Executive MBA en Afrique · Eduniversal 2021",
  "Vendredi 15h – 22h · Samedi 9h – 17h",
  "Séminaire résidentiel",
  "Voyage d’étude",
  "Thèse professionnelle",
  "Intervenants locaux et étrangers",
  "ISCAE-Casablanca",
];
const steps = [
  [
    "Créez votre compte",
    "Une adresse e-mail et un mot de passe : deux minutes suffisent.",
  ],
  [
    "Remplissez votre dossier",
    "Avec le formulaire ou avec l’assistant. Enregistrez et revenez quand vous voulez.",
  ],
  [
    "Joignez vos pièces",
    "CV, diplômes, attestations : en PDF ou en photo, directement en ligne.",
  ],
  [
    "Déposez et suivez",
    "Confirmez le dépôt, puis suivez l’avancement et vos convocations.",
  ],
];
const objectives = [
  "Renforcer une vision stratégique et globale de l’entreprise et de son environnement",
  "Développer les aptitudes de leadership et de pilotage de la performance",
  "Accompagner un projet de carrière ambitieux par une montée en compétences managériales",
  "Confronter les acquis théoriques à la réalité du terrain : cas, séminaire résidentiel et voyage d’étude",
];
const journey = [
  [
    "Modules d’enseignement",
    "Un socle de management stratégique et opérationnel, évalué en contrôle continu sur les dimensions techniques et comportementales.",
  ],
  [
    "Séminaire résidentiel",
    "Un temps fort immersif consacré au travail collectif et au développement du leadership.",
  ],
  [
    "Voyage d’étude",
    "Une ouverture internationale au contact d’autres environnements économiques et d’entreprises.",
  ],
  [
    "Thèse professionnelle",
    "La rédaction et la soutenance d’une thèse professionnelle viennent couronner le parcours.",
  ],
];
const conditions = [
  "Qualités personnelles, capacités professionnelles et forte motivation",
  "Être porteur d’un projet de carrière ambitieux",
  "Être titulaire d’un diplôme universitaire de niveau 2ème cycle",
  "Justifier d’au moins 5 années d’expérience professionnelle en qualité de cadre (4 ans peuvent être acceptés si le jury de présélection les juge probants)",
];
const selection = [
  [
    "Présélection sur dossier",
    "Étude du dossier de candidature et de la qualité de l’expérience professionnelle.",
  ],
  [
    "Test écrit",
    "Pour les candidats présélectionnés : une épreuve appréciant les aptitudes linguistiques, logiques et intellectuelles.",
  ],
  [
    "Entretien devant le jury",
    "Avec des professeurs de l’ISCAE et des experts du monde des affaires. Présenter un projet personnel ou professionnel est un atout.",
  ],
];
const pieces = [
  "Dossier de candidature dûment renseigné",
  "Attestation de travail (minimum 5 ans d’expérience)",
  "Photocopie de la CIN",
  "4 photos d’identité",
  "Photocopies des diplômes",
  "CV et note de synthèse sur l’expérience professionnelle",
  "Lettre de motivation",
  "Justificatifs d’équivalence des diplômes (le cas échéant)",
  "Deux lettres de recommandation, dont une d’un employeur",
  "Justificatif TOEFL ou GMAT (éventuel)",
  "Frais de dossier non remboursables",
];
const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export default async function HomePage() {
  const [demo, demoAllowed] = await Promise.all([
    demoActive(),
    demoAvailable(),
  ]);
  return (
    <div className="landing2">
      <LandingEffects />
      <div className="l2-progress" aria-hidden="true" />
      <header className="portal-header l2-header">
        <Brand />
        <nav className="l2-nav" aria-label="Sections de la page">
          <a href="#programme">Le programme</a>
          <a href="#admission">Admission</a>
          <a href="#frais">Frais</a>
          <a href="#candidater" className="l2-nav-cta">
            Candidater
          </a>
        </nav>
        <div className="actions">
          <Link className="header-link" href="/connexion">
            Se connecter
          </Link>
          <Link className="primary gold" href="/inscription">
            Créer un compte
          </Link>
        </div>
      </header>

      <main>
        {/* ---------- Héros ---------- */}
        <section className="l2-hero">
          <div className="l2-hero-main">
            <span className="l2-ring r1" aria-hidden="true" />
            <span className="l2-ring r2" aria-hidden="true" />
            <span className="l2-ring r3" aria-hidden="true" />
            <p className="l2-eyebrow l2-rise" style={delay(0.05)}>
              <span className="l2-dash" /> FORMATION CONTINUE DIPLÔMANTE
            </p>
            <h1 className="l2-title">
              <span className="l2-rise" style={delay(0.15)}>
                Executive
              </span>{" "}
              <em className="l2-rise l2-shimmer" style={delay(0.3)}>
                MBA
              </em>
            </h1>
            <p className="l2-lead l2-rise" style={delay(0.45)}>
              Un programme diplômant de haut niveau destiné aux cadres seniors
              qui souhaitent franchir un cap décisif dans leur carrière. Une
              pédagogie portée par des intervenants locaux et étrangers, alliant
              connaissance théorique et expertise pratique.
            </p>
            <div className="l2-cta-row l2-rise" style={delay(0.6)}>
              <Link className="l2-btn l2-btn-navy" href="/inscription">
                CANDIDATER EN LIGNE <span aria-hidden="true">→</span>
              </Link>
              <a className="l2-link" href="#programme">
                Voir le programme
              </a>
            </div>
            <div className="l2-chips l2-rise" style={delay(0.75)}>
              <span className="l2-chip">● ISCAE-Casablanca</span>
              <span className="l2-chip">✦ Accrédité AMBA depuis 2017</span>
              <Link className="l2-chip l2-chip-link" href="/connexion">
                J’ai déjà un compte →
              </Link>
            </div>
          </div>
          <aside className="l2-hero-brief" aria-label="Le programme en bref">
            <p className="l2-eyebrow l2-on-dark">
              <span className="l2-dash" /> LE PROGRAMME EN BREF
            </p>
            <dl>
              {brief.map(([k, v], i) => (
                <div
                  key={k}
                  className="l2-brief-row"
                  style={delay(0.35 + i * 0.12)}
                >
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </section>

        {/* ---------- Chiffres ---------- */}
        <section className="l2-stats" aria-label="Chiffres clés">
          {[
            ["24", "", "Mois de formation"],
            ["3", "n°", "Executive MBA en Afrique"],
            ["5", "", "Ans d’expérience min."],
            ["1", "", "Campus — Casablanca"],
          ].map(([n, prefix, text], i) => (
            <div
              key={text}
              className="l2-stat"
              data-reveal="up"
              style={delay(i * 0.1)}
            >
              <strong>
                {prefix && <small>{prefix}</small>}
                <span data-count={n}>{n}</span>
              </strong>
              <span>{text}</span>
            </div>
          ))}
        </section>

        <div className="l2-ticker" aria-hidden="true">
          <div className="l2-ticker-track">
            {[...ticker, ...ticker].map((t, i) => (
              <span key={i}>
                {t} <b>✦</b>
              </span>
            ))}
          </div>
        </div>

        {/* ---------- Candidature ---------- */}
        <section className="l2-apply" id="candidater">
          <div className="l2-section-head" data-reveal="up">
            <p className="l2-eyebrow">
              <span className="l2-dash" /> CANDIDATURE EN LIGNE
            </p>
            <h2>
              Candidatez en <em>4 étapes</em>, à votre rythme
            </h2>
            <p>
              Votre dossier est enregistré au fur et à mesure : vous pouvez
              commencer aujourd’hui et terminer plus tard.
            </p>
          </div>
          <ol className="l2-steps" data-reveal="up">
            {steps.map(([title, text], i) => (
              <li key={title} style={delay(0.15 + i * 0.15)}>
                <span className="l2-step-num">{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="l2-apply-cta" data-reveal="zoom">
            <Link className="l2-btn l2-btn-gold l2-pulse" href="/inscription">
              COMMENCER MA CANDIDATURE <span aria-hidden="true">→</span>
            </Link>
            <Link className="l2-btn l2-btn-ghost" href="/connexion">
              Reprendre mon dossier
            </Link>
            <Link className="l2-link light" href="/aide">
              Une question ? Demandez à l’assistant
            </Link>
          </div>
        </section>

        {/* ---------- Présentation ---------- */}
        <section className="l2-section" id="programme">
          <div className="l2-split">
            <div data-reveal="left">
              <p className="l2-eyebrow">
                <span className="l2-dash" /> PRÉSENTATION
              </p>
              <h2>
                L’Executive MBA du <em>Groupe ISCAE</em>
              </h2>
              <p>
                L’Executive MBA s’adresse aux cadres seniors disposant d’une
                expérience professionnelle pertinente et d’un potentiel de
                développement de carrière avéré. Conçu pour s’articuler avec une
                activité professionnelle à temps plein, le programme libère une
                semaine par mois afin de concilier exigence académique et
                responsabilités managériales.
              </p>
              <p>
                La formation s’appuie sur des intervenants locaux et étrangers.
                Au-delà des enseignements, elle intègre un séminaire résidentiel
                et un voyage d’étude, et se conclut par la rédaction et la
                soutenance d’une thèse professionnelle.
              </p>
              <div className="l2-award" data-reveal="zoom" style={delay(0.2)}>
                <span className="l2-stars" aria-label="4 étoiles">
                  ★★★★
                </span>
                <div>
                  <strong>Eduniversal 2021</strong>
                  <span>
                    Classé n°3 des Executive MBA en Afrique au classement
                    Eduniversal Best Masters (4 étoiles).
                  </span>
                </div>
              </div>
            </div>
            <div className="l2-objectives">
              <h3 data-reveal="up">Objectifs</h3>
              {objectives.map((o, i) => (
                <article
                  key={i}
                  className="l2-card"
                  data-reveal="right"
                  style={delay(i * 0.1)}
                >
                  <span className="l2-card-num">0{i + 1}</span>
                  <p>{o}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Parcours ---------- */}
        <section className="l2-section l2-dark">
          <div className="l2-section-head" data-reveal="up">
            <p className="l2-eyebrow l2-on-dark">
              <span className="l2-dash" /> PARCOURS
            </p>
            <h2>Les temps forts du cursus</h2>
          </div>
          <ol className="l2-timeline" data-reveal="up">
            {journey.map(([title, text], i) => (
              <li key={title} style={delay(0.2 + i * 0.18)}>
                <span className="l2-dot">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Organisation ---------- */}
        <section className="l2-section">
          <div className="l2-split">
            <div data-reveal="left">
              <p className="l2-eyebrow">
                <span className="l2-dash" /> ORGANISATION
              </p>
              <h2>
                Un rythme pensé pour les <em>cadres en poste</em>
              </h2>
              <p>
                La formation se déroule dans les locaux de l’ISCAE-Casablanca,
                dans un format compatible avec une activité professionnelle. Le
                corps professoral réunit des professeurs et des experts du monde
                des affaires, locaux et étrangers.
              </p>
              <p className="l2-note">
                3 semaines sur 4 · 24 mois de formation · hors finalisation de
                la thèse
              </p>
            </div>
            <div className="l2-week" data-reveal="right">
              <div className="l2-days">
                {days.map((d) => (
                  <div
                    key={d}
                    className={
                      "l2-day" + (d === "Ven" || d === "Sam" ? " on" : "")
                    }
                  >
                    <span>{d}</span>
                    {d === "Ven" && <small>15h – 22h</small>}
                    {d === "Sam" && <small>9h – 17h</small>}
                  </div>
                ))}
              </div>
              <div className="l2-month">
                {[1, 2, 3, 4].map((w) => (
                  <div
                    key={w}
                    className={"l2-week-cell" + (w === 4 ? " free" : "")}
                  >
                    {w === 4 ? "Semaine libérée" : "Semaine " + w}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Admission ---------- */}
        <section className="l2-section l2-soft" id="admission">
          <div className="l2-section-head" data-reveal="up">
            <p className="l2-eyebrow">
              <span className="l2-dash" /> ADMISSION &amp; SÉLECTION
            </p>
            <h2>Qui peut candidater, et comment se passe la sélection</h2>
          </div>
          <div className="l2-split">
            <div data-reveal="left">
              <h3>Conditions d’accès</h3>
              <ul className="l2-checks">
                {conditions.map((c, i) => (
                  <li key={i} style={delay(i * 0.08)}>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 data-reveal="up">Processus de sélection</h3>
              <ol className="l2-selection">
                {selection.map(([title, text], i) => (
                  <li key={title} data-reveal="right" style={delay(i * 0.12)}>
                    <span className="l2-step-num small">{i + 1}</span>
                    <div>
                      <strong>{title}</strong>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="l2-pieces" data-reveal="up">
            <h3>Pièces à fournir</h3>
            <ul>
              {pieces.map((p, i) => (
                <li key={i} style={delay(i * 0.04)}>
                  {p}
                </li>
              ))}
            </ul>
            <p className="l2-note">
              Avec le portail, vous préparez votre dossier et joignez vos pièces
              en ligne, puis la coordination l’étudie.
            </p>
          </div>
        </section>

        {/* ---------- Frais ---------- */}
        <section className="l2-section" id="frais">
          <div className="l2-section-head" data-reveal="up">
            <p className="l2-eyebrow">
              <span className="l2-dash" /> FRAIS &amp; DURÉE
            </p>
            <h2>Investir dans votre carrière</h2>
          </div>
          <div className="l2-fees">
            {[
              [
                "Frais de formation",
                "110 000 DH",
                "Hors frais du voyage d’étude et du séminaire résidentiel",
              ],
              [
                "Frais d’inscription",
                "1 000 DH",
                "Frais de dossier non remboursables",
              ],
              [
                "Durée de la formation",
                "24 mois",
                "Hors finalisation de la thèse professionnelle",
              ],
            ].map(([label, value, note], i) => (
              <article
                key={label}
                className="l2-fee"
                data-reveal="up"
                style={delay(i * 0.12)}
              >
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{note}</small>
              </article>
            ))}
          </div>
          <p className="l2-note center">
            Montants indiqués sur le site officiel du Groupe ISCAE ; en cas de
            différence, le site officiel fait foi.
          </p>
        </section>

        {/* ---------- Album ---------- */}
        <section className="l2-album" data-reveal="zoom">
          <div>
            <p className="l2-eyebrow l2-on-dark">
              <span className="l2-dash" /> ÉDITION INTERACTIVE
            </p>
            <h2>Feuilletez l’album de la promotion</h2>
            <p>
              Portraits de la promotion, temps forts du cursus et regards
              croisés des participants.
            </p>
          </div>
          <a
            className="l2-btn l2-btn-gold"
            href={ALBUM}
            target="_blank"
            rel="noopener noreferrer"
          >
            OUVRIR L’ALBUM <span aria-hidden="true">↗</span>
          </a>
        </section>

        {demo && <DemoProfiles />}

        {/* ---------- Appel final ---------- */}
        <section className="l2-final" data-reveal="up">
          <h2>
            Prêt à franchir un cap dans <em>votre carrière</em> ?
          </h2>
          <p>Déposez votre candidature à l’Executive MBA du Groupe ISCAE.</p>
          <div className="l2-cta-row center">
            <Link className="l2-btn l2-btn-navy l2-pulse" href="/inscription">
              CANDIDATER MAINTENANT <span aria-hidden="true">→</span>
            </Link>
            <Link className="l2-link" href="/connexion">
              J’ai déjà un compte
            </Link>
          </div>
        </section>
      </main>

      <footer className="l2-footer">
        <a
          className="l2-official"
          href={OFFICIAL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>
            <small>SITE OFFICIEL</small>
            <strong>Executive MBA · Groupe ISCAE</strong>
            <em>groupeiscae.ma/fr/executive-mba</em>
          </span>
          <span className="l2-official-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
        <div className="l2-footer-grid">
          <div>
            <strong>ISCAE-Casablanca</strong>
            <p>
              Km 9,5 Route de Nouasseur, BP 8114
              <br />
              Casablanca — Maroc
              <br />
              Tél. : +212 5 22 33 54 82 à 85
            </p>
          </div>
          <div>
            <strong>Portail de candidature</strong>
            <p>
              <Link href="/inscription">Créer un compte</Link>
              <br />
              <Link href="/connexion">Se connecter</Link>
              <br />
              <Link href="/aide">Aide à la candidature</Link>
            </p>
          </div>
          <div>
            <strong>À propos de cette page</strong>
            <p>
              Les informations du programme sont reprises du site officiel du
              Groupe ISCAE, qui fait foi en cas de différence.
            </p>
          </div>
        </div>
        <div className="l2-footer-bottom">
          <span>ISCAE · Executive MBA</span>
          {demoAllowed && <DemoSwitch active={demo} />}
        </div>
      </footer>

      <Link className="l2-floating" href="/inscription">
        Candidater <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
