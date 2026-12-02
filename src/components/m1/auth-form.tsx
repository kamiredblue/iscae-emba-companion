"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Brand } from "./shell";
import { api } from "./api";
import { Field } from "../m2/common";
import "@fontsource/playfair-display/700.css";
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
          ? "Inscription impossible. Vérifiez l’adresse et choisissez un mot de passe d’au moins 8 caractères. Si ce compte existe déjà, connectez-vous."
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
            Un même dossier, à remplir avec le formulaire ou avec l’assistant.
          </p>
        </section>
        <section className="panel auth-panel">
          <p className="eyebrow">ESPACE PERSONNEL</p>
          <h2>{register ? "Créer mon compte" : "Se connecter"}</h2>
          <p className="muted">
            {register
              ? "Quelques secondes suffisent. Vous pourrez ensuite remplir votre dossier à votre rythme."
              : "Entrez l’adresse e-mail et le mot de passe choisis à l’inscription."}
          </p>
          <form onSubmit={submit} key={register ? "inscription" : "connexion"}>
            {register && (
              <Field
                label="Nom et prénom"
                help="Votre nom complet, tel qu’il apparaîtra sur votre dossier."
              >
                <input
                  name="name"
                  required
                  maxLength={150}
                  autoComplete="name"
                />
              </Field>
            )}
            <Field
              label="Adresse e-mail"
              help={
                register
                  ? "Une adresse que vous consultez : elle servira à vous connecter et à recevoir les messages de la coordination."
                  : "L’adresse utilisée lors de votre inscription."
              }
            >
              <input name="email" type="email" required autoComplete="email" />
            </Field>
            <Field
              label="Mot de passe"
              help={
                register
                  ? "Au moins 8 caractères. Astuce : une petite phrase facile à retenir, par exemple « MonMBA-2027 »."
                  : "Le mot de passe choisi à l’inscription (8 caractères minimum)."
              }
            >
              <input
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
              />
            </Field>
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
