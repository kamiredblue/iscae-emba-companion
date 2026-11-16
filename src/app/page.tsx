import Link from "next/link";
import { Brand } from "@/components/m1/shell";

export default function HomePage() {
  return (
    <>
      <header className="portal-header">
        <Brand />
        <div className="actions">
          <Link className="header-link" href="/connexion">
            Se connecter →
          </Link>
          <Link className="secondary" href="/inscription">
            Créer un compte
          </Link>
        </div>
      </header>
      <main className="landing">
        <section className="landing-hero">
          <div>
            <p className="eyebrow">ISCAE · EXECUTIVE MBA</p>
            <h1>
              Donnez une nouvelle
              <br />
              dimension à votre parcours.
            </h1>
            <p>
              Préparez votre candidature Executive MBA, joignez vos pièces et
              suivez votre dossier dans un espace personnel.
            </p>
            <div className="actions">
              <Link className="primary gold" href="/inscription">
                Commencer ma candidature →
              </Link>
              <Link className="light-link" href="/aide">
                Poser une question
              </Link>
            </div>
          </div>
          <aside>
            <span className="hero-number">01</span>
            <h2>
              Un dossier.
              <br />
              Deux façons de le remplir.
            </h2>
            <p>
              Choisissez le formulaire classique ou faites-vous accompagner par
              l’assistant simulé. Retrouvez les mêmes réponses et pièces à
              chaque connexion.
            </p>
          </aside>
        </section>
        <section className="landing-steps">
          <article>
            <span>01</span>
            <h2>Préparer</h2>
            <p>
              Créez votre espace et renseignez vos informations. Vous pouvez
              reprendre votre brouillon.
            </p>
          </article>
          <article>
            <span>02</span>
            <h2>Déposer</h2>
            <p>
              Joignez vos pièces, relisez votre candidature et confirmez le
              dépôt.
            </p>
          </article>
          <article>
            <span>03</span>
            <h2>Suivre</h2>
            <p>
              Consultez le statut du dossier et les éventuelles demandes de
              complément de la coordination.
            </p>
          </article>
        </section>
        <section className="landing-footer">
          <p>
            Environnement d’essai · Utilisez des données fictives. Les règles de
            la campagne sont à valider par l’ISCAE.
          </p>
          <Link href="/aide">Aide à la candidature</Link>
        </section>
      </main>
    </>
  );
}
