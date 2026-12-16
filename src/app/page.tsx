import Link from "next/link";
import type { CSSProperties } from "react";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "./accueil.css";
import { Brand } from "@/components/m1/shell";
import { DemoProfiles, DemoSwitch } from "@/components/mode-demonstration";
import { LandingEffects } from "@/components/landing-effects";
import { Eligibility } from "@/components/landing-eligibility";
import { demoActive, demoAvailable } from "@/server/mode-demonstration";

/** Les faits sur le programme proviennent du site officiel, qui fait foi. */
const OFFICIAL = "https://groupeiscae.ma/fr/executive-mba/";
const ALBUM = "https://digitalpublishing.cloud/EMBA-ISCAE-/";
const d = (s: number) => ({ "--d": s + "s" }) as CSSProperties;

const checklist = [
  "Compte créé",
  "Parcours académique",
  "Expérience professionnelle",
  "CV et diplômes joints",
  "Dossier déposé",
];
const facts = [
  ["24", "mois", "pour obtenir le diplôme, thèse en plus"],
  ["2", "jours", "par semaine : vendredi soir et samedi"],
  ["1", "semaine", "libre chaque mois pour souffler"],
  ["5", "ans", "d’expérience de cadre pour candidater"],
];
const online = [
  ["Créer votre compte", "Une adresse e-mail, un mot de passe. C’est fait."],
  ["Raconter votre parcours", "Formulaire guidé ou conversation avec l’assistant : vous choisissez."],
  ["Joindre vos pièces", "PDF ou photo, depuis l’ordinateur ou le téléphone."],
  ["Déposer", "Un récapitulatif, une confirmation, et le dossier part à la coordination."],
];
const jury = [
  ["Présélection", "La coordination et le jury étudient votre dossier et votre expérience."],
  ["Test écrit", "Aptitudes logiques, linguistiques et intellectuelles."],
  ["Entretien", "Face à des professeurs et des dirigeants. Venez avec votre projet."],
  ["Admission", "Votre lettre d’acceptation arrive dans votre espace, et par e-mail."],
];
const faq = [
  [
    "Puis-je suivre le programme sans quitter mon poste ?",
    "Oui, c’est même le principe. Les cours ont lieu le vendredi de 15h à 22h et le samedi de 9h à 17h, trois semaines sur quatre, pendant 24 mois (hors finalisation de la thèse).",
  ],
  [
    "Combien coûte la formation ?",
    "110 000 DH de frais de formation, hors voyage d’étude et séminaire résidentiel, et 1 000 DH de frais de dossier non remboursables. Le site officiel du Groupe ISCAE fait foi en cas de différence.",
  ],
  [
    "Quels documents dois-je préparer ?",
    "Votre CV, la copie de vos diplômes et de votre pièce d’identité, une attestation de travail, une photo d’identité, deux lettres de recommandation (dont une de l’employeur), le justificatif de paiement des frais de dossier (1 000 DH, non remboursables) et, le cas échéant, les équivalences et un score TOEFL ou GMAT. Pour la motivation, écrivez-la directement dans le formulaire ou joignez une lettre en PDF : l’un ou l’autre suffit.",
  ],
  [
    "Combien de temps faut-il pour remplir le dossier ?",
    "Comptez une petite heure, mais rien ne presse : chaque réponse est enregistrée et vous reprenez exactement où vous en étiez, sur n’importe quel appareil.",
  ],
  [
    "Que fait l’assistant IA avec mes informations ?",
    "Il comprend vos phrases et vous propose les valeurs à enregistrer : rien n’entre dans votre dossier sans votre confirmation. Pour les questions, il répond à partir des documents officiels de la campagne et cite ses sources.",
  ],
  [
    "Comment saurai-je si je suis admis(e) ?",
    "Vous suivez chaque étape dans votre espace. En cas d’admission, vous recevez un e-mail de félicitations et vous téléchargez votre lettre d’acceptation depuis votre espace.",
  ],
];

export default async function HomePage() {
  const [demo, demoAllowed] = await Promise.all([demoActive(), demoAvailable()]);
  return (
    <div className="accueil">
      <LandingEffects />
      <div className="ac-progress" aria-hidden="true" />
      <header className="portal-header ac-header">
        <Brand />
        <nav className="ac-nav" aria-label="Sections de la page">
          <a href="#eligibilite">Éligibilité</a>
          <a href="#parcours">Parcours</a>
          <a href="#programme">Le programme</a>
          <a href="#questions">Questions</a>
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
        <section className="ac-hero">
          <span className="ac-glow g1" aria-hidden="true" />
          <span className="ac-glow g2" aria-hidden="true" />
          <div className="ac-hero-text">
            <p className="ac-pill ac-in" style={d(0.05)}>
              <i aria-hidden="true" /> Candidatures en ligne · Executive MBA du Groupe ISCAE
            </p>
            <h1 className="ac-in" style={d(0.15)}>
              Votre prochain cap
              <br />
              commence <em>ici</em>.
            </h1>
            <p className="ac-lead ac-in" style={d(0.3)}>
              Préparez votre candidature à l’Executive MBA depuis chez vous : un
              dossier guidé, enregistré à chaque étape, et un assistant qui
              répond à vos questions en citant les documents officiels.
            </p>
            <div className="ac-ctas ac-in" style={d(0.45)}>
              <Link className="ac-btn gold" href="/inscription">
                Commencer ma candidature <span aria-hidden="true">→</span>
              </Link>
              <Link className="ac-btn ghost" href="/connexion">
                Reprendre mon dossier
              </Link>
            </div>
            <ul className="ac-trust ac-in" style={d(0.6)}>
              <li>Accréditation AMBA</li>
              <li>Top 3 en Afrique · Eduniversal 2021</li>
              <li>Campus de Casablanca</li>
            </ul>
          </div>
          <div className="ac-hero-visual" aria-hidden="true">
            <div className="ac-dossier">
              <div className="ac-dossier-head">
                <span className="ac-avatar">VD</span>
                <div>
                  <strong>Votre dossier</strong>
                  <small>Executive MBA · candidature en ligne</small>
                </div>
                <span className="ac-state">
                  <b className="draft">Brouillon</b>
                  <b className="sent">Déposé ✓</b>
                </span>
              </div>
              <div className="ac-dossier-body">
                <svg className="ac-ring" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" />
                  <circle className="bar" cx="60" cy="60" r="50" />
                </svg>
                <span className="ac-ring-label">
                  <b>100</b>%
                </span>
                <ul>
                  {checklist.map((c, i) => (
                    <li key={c} style={d(0.9 + i * 0.45)}>
                      <span className="tick" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="ac-float f1">
              <span>💾</span> Enregistré automatiquement
            </div>
            <div className="ac-float f2">
              <span className="ac-mini-avatar">✦</span>
              « Quelles pièces dois-je joindre ? »
            </div>
          </div>
        </section>

        {/* ---------- Chiffres ---------- */}
        <section className="ac-facts" aria-label="Le programme en chiffres">
          {facts.map(([n, unit, text], i) => (
            <div key={text} className="ac-fact" data-reveal="up" style={d(i * 0.08)}>
              <strong>
                <span data-count={n}>{n}</span> <small>{unit}</small>
              </strong>
              <span>{text}</span>
            </div>
          ))}
        </section>

        {/* ---------- Éligibilité ---------- */}
        <section className="ac-section ac-elig" id="eligibilite">
          <div data-reveal="left">
            <p className="ac-eyebrow">Avant de commencer</p>
            <h2>
              Êtes-vous prêt(e) ? <em>Vérifiez en 20 secondes.</em>
            </h2>
            <p>
              L’Executive MBA s’adresse aux cadres expérimentés qui veulent
              élargir leur vision et prendre plus de responsabilités. Trois
              questions suffisent pour savoir si votre profil correspond aux
              conditions d’accès.
            </p>
            <ul className="ac-ticks">
              <li>Un diplôme universitaire de 2ᵉ cycle (Bac+4 ou plus)</li>
              <li>Au moins 5 ans d’expérience en tant que cadre</li>
              <li>Un projet de carrière ambitieux et une vraie motivation</li>
            </ul>
          </div>
          <div data-reveal="right">
            <Eligibility />
          </div>
        </section>

        {/* ---------- Parcours ---------- */}
        <section className="ac-section ac-journey" id="parcours">
          <div className="ac-head" data-reveal="up">
            <p className="ac-eyebrow">Le chemin</p>
            <h2>
              Du premier clic à la <em>lettre d’admission</em>
            </h2>
            <p>
              Quatre étapes en ligne, à votre rythme. Puis trois rendez-vous
              avec la sélection, que vous suivez depuis votre espace.
            </p>
          </div>
          <div className="ac-lanes">
            <div className="ac-lane" data-reveal="up">
              <h3>
                <span>En ligne</span> à votre rythme
              </h3>
              <ol>
                {online.map(([t, x], i) => (
                  <li key={t} style={d(0.15 + i * 0.12)}>
                    <b>{i + 1}</b>
                    <div>
                      <strong>{t}</strong>
                      <p>{x}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="ac-lane dark" data-reveal="up" style={d(0.15)}>
              <h3>
                <span>La sélection</span> avec le jury
              </h3>
              <ol>
                {jury.map(([t, x], i) => (
                  <li key={t} style={d(0.3 + i * 0.12)}>
                    <b>{i + 5}</b>
                    <div>
                      <strong>{t}</strong>
                      <p>{x}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ---------- Programme ---------- */}
        <section className="ac-section ac-bento-wrap" id="programme">
          <div className="ac-head" data-reveal="up">
            <p className="ac-eyebrow">Le programme</p>
            <h2>
              Ce que vous allez <em>vivre</em>
            </h2>
          </div>
          <div className="ac-bento">
            <article className="ac-tile wide" data-reveal="up">
              <p className="ac-tag">Format</p>
              <h3>Pensé pour les cadres en poste</h3>
              <p>
                Le vendredi en fin de journée et le samedi, trois semaines sur
                quatre. La quatrième semaine est libre : vous gardez le rythme
                sans sacrifier votre travail.
              </p>
              <div className="ac-week" aria-label="Une semaine type">
                {["L", "M", "M", "J", "V", "S", "D"].map((x, i) => (
                  <span key={i} className={i === 4 || i === 5 ? "on" : ""}>
                    {x}
                    {i === 4 && <small>15h–22h</small>}
                    {i === 5 && <small>9h–17h</small>}
                  </span>
                ))}
              </div>
            </article>
            <article className="ac-tile gold" data-reveal="up" style={d(0.08)}>
              <p className="ac-tag">Immersion</p>
              <h3>Séminaire résidentiel</h3>
              <p>Quelques jours ensemble pour travailler son leadership et la force du collectif.</p>
            </article>
            <article className="ac-tile" data-reveal="up" style={d(0.16)}>
              <p className="ac-tag">Ouverture</p>
              <h3>Voyage d’étude</h3>
              <p>Rencontrer des entreprises et d’autres façons de faire, hors du Maroc.</p>
            </article>
            <article className="ac-tile navy" data-reveal="up" style={d(0.24)}>
              <p className="ac-tag">Aboutissement</p>
              <h3>Thèse professionnelle</h3>
              <p>Un sujet ancré dans votre réalité d’entreprise, rédigé puis soutenu devant un jury.</p>
            </article>
            <article className="ac-tile span2" data-reveal="up" style={d(0.32)}>
              <p className="ac-tag">Enseignants</p>
              <h3>Professeurs et praticiens</h3>
              <p>Des intervenants marocains et étrangers, entre théorie solide et retours de terrain.</p>
            </article>
          </div>
          <div className="ac-badges" data-reveal="up">
            <div>
              <strong>AMBA</strong>
              <span>Programme accrédité par l’Association of MBAs depuis 2017</span>
            </div>
            <div>
              <strong>N°3</strong>
              <span>des Executive MBA en Afrique · Eduniversal Best Masters 2021</span>
            </div>
            <a href={ALBUM} target="_blank" rel="noopener noreferrer">
              <strong>Album ↗</strong>
              <span>Feuilletez les portraits et les temps forts d’une promotion</span>
            </a>
          </div>
        </section>

        {/* ---------- Assistant ---------- */}
        <section className="ac-assistant" data-reveal="up">
          <div>
            <p className="ac-eyebrow light">Assistant de candidature</p>
            <h2>
              Une question ? <em>Posez-la.</em>
            </h2>
            <p>
              Frais, pièces, calendrier : l’assistant répond en quelques secondes
              à partir des documents publiés pour la campagne, et vous indique
              ses sources. S’il ne sait pas, il vous oriente vers la
              coordination.
            </p>
            <Link className="ac-btn gold" href="/aide">
              Essayer l’assistant <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="ac-chat" aria-hidden="true">
            <p className="me">Je travaille depuis 4 ans, je peux candidater ?</p>
            <p className="typing">
              <i />
              <i />
              <i />
            </p>
            <p className="bot">
              Il faut en principe 5 ans d’expérience de cadre. Quatre années
              peuvent être acceptées si le jury de présélection les juge
              probantes.
              <small>Source · Conditions d’admission</small>
            </p>
          </div>
        </section>

        {/* ---------- Questions ---------- */}
        <section className="ac-section ac-faq" id="questions">
          <div className="ac-head" data-reveal="up">
            <p className="ac-eyebrow">Questions fréquentes</p>
            <h2>
              Les réponses, <em>sans détour</em>
            </h2>
          </div>
          <div className="ac-faq-list" data-reveal="up">
            {faq.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {demo && <DemoProfiles />}

        {/* ---------- Appel final ---------- */}
        <section className="ac-final" data-reveal="zoom">
          <h2>
            Quatre étapes en ligne.
            <br />
            <em>La première prend deux minutes.</em>
          </h2>
          <div className="ac-ctas center">
            <Link className="ac-btn navy" href="/inscription">
              Créer mon compte <span aria-hidden="true">→</span>
            </Link>
            <Link className="ac-text-link" href="/connexion">
              J’ai déjà un compte
            </Link>
          </div>
        </section>
      </main>

      <footer className="ac-footer">
        <a className="ac-official" href={OFFICIAL} target="_blank" rel="noopener noreferrer">
          <span>
            <small>Site officiel</small>
            <strong>Executive MBA · Groupe ISCAE</strong>
            <em>groupeiscae.ma/fr/executive-mba</em>
          </span>
          <span className="arrow" aria-hidden="true">
            ↗
          </span>
        </a>
        <div className="ac-footer-grid">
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
            <strong>Votre candidature</strong>
            <p>
              <Link href="/inscription">Créer un compte</Link>
              <br />
              <Link href="/connexion">Se connecter</Link>
              <br />
              <Link href="/aide">Poser une question</Link>
            </p>
          </div>
          <div>
            <strong>Bon à savoir</strong>
            <p>
              Ce portail sert à préparer et suivre votre candidature. Pour toute
              information officielle sur le programme, le site du Groupe ISCAE
              fait foi.
            </p>
          </div>
        </div>
        <div className="ac-footer-bottom">
          <span>ISCAE · Executive MBA · portail de candidature</span>
          {demoAllowed && <DemoSwitch active={demo} />}
        </div>
      </footer>

      <Link className="ac-floating" href="/inscription">
        Candidater <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
