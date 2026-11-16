"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Brand } from "./shell";
import { api } from "./api";
export function AuthForm({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/auth/" + (register ? "sign-up/email" : "sign-in/email"), {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          ...(register ? { name: form.get("name") } : {}),
        }),
      });
      router.push("/espace");
      router.refresh();
    } catch {
      setError(
        register
          ? "Inscription impossible. Vérifiez l’adresse et choisissez un mot de passe d’au moins 12 caractères. Si ce compte existe déjà, connectez-vous."
          : "Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="portal-header">
        <Brand />
        <Link href="/">Accueil du portail</Link>
      </header>
      <main className="auth-layout">
        <section className="auth-intro">
          <p className="eyebrow">EXECUTIVE MBA · ISCAE</p>
          <h1>
            Votre parcours
            <br />
            commence ici.
          </h1>
          <p>
            Préparez votre candidature, retrouvez vos pièces et suivez
            l’instruction de votre dossier dans un espace personnel.
          </p>
          <p className="gold-rule">
            Un même dossier, avec le formulaire ou l’assistant simulé.
          </p>
        </section>
        <section className="panel auth-panel">
          <p className="eyebrow">ESPACE PERSONNEL</p>
          <h2>{register ? "Créer mon compte" : "Se connecter"}</h2>
          <p className="muted">
            Utilisez des données fictives pour les essais.
          </p>
          <form onSubmit={submit} key={register ? "inscription" : "connexion"}>
            {register && (
              <label>
                Nom et prénom
                <input
                  name="name"
                  required
                  maxLength={150}
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Adresse e-mail
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Mot de passe
              <input
                name="password"
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
              />
            </label>
            {register && (
              <p className="small muted">
                Votre compte vous permet de préparer, enregistrer et suivre
                votre candidature.
              </p>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="primary" disabled={busy}>
              {busy
                ? "Connexion…"
                : register
                  ? "Créer mon compte"
                  : "Se connecter"}
            </button>
          </form>
          <Link
            className="text-button"
            href={register ? "/connexion" : "/inscription"}
          >
            {register ? "J’ai déjà un compte" : "Créer un compte candidat"}
          </Link>
          <p className="muted small">
            Besoin d’aide pour accéder à votre compte ? Contactez la
            coordination EMBA.
          </p>
        </section>
      </main>
    </>
  );
}
