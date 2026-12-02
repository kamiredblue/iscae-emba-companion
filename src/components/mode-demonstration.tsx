"use client";
import { useState } from "react";
import { DEMO_COOKIE, demoProfiles, demoScenario } from "@/lib/mode-demonstration";
import { api } from "./m1/api";

function setDemoCookie(on: boolean) {
  document.cookie =
    DEMO_COOKIE +
    "=" +
    (on ? "1" : "") +
    "; path=/; samesite=lax; max-age=" +
    (on ? 60 * 60 * 24 * 30 : 0);
}
async function enter(key: string) {
  const r = await api<{ redirect: string }>("mode-demonstration/connexion", {
    method: "POST",
    body: JSON.stringify({ profil: key }),
  });
  // Rechargement complet : le menu et les droits suivent le nouveau compte.
  window.location.assign(r.redirect);
}
async function leave() {
  setDemoCookie(false);
  try {
    await api("/api/auth/sign-out", { method: "POST", body: "{}" });
  } catch {
    // Aucune session ouverte.
  }
  window.location.assign("/");
}

/** Bouton discret en bas de l’accueil. */
export function DemoSwitch({ active }: { active: boolean }) {
  return (
    <button
      type="button"
      className="demo-switch"
      onClick={() => {
        if (active) void leave();
        else {
          setDemoCookie(true);
          // Rechargement complet pour que le serveur affiche les profils.
          window.location.hash = "demonstration";
          window.location.reload();
        }
      }}
    >
      {active
        ? "Quitter le mode démonstration"
        : "Activer le mode démonstration"}
    </button>
  );
}

/** Bandeau affiché sur toutes les pages quand le mode est actif. */
export function DemoBar() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="demo-bar" role="region" aria-label="Mode démonstration">
      <strong>MODE DÉMONSTRATION</strong>
      <span className="demo-bar-text">Données fictives</span>
      <label className="demo-bar-select">
        <span>Entrer en tant que</span>
        <select
          defaultValue=""
          disabled={busy}
          onChange={async (e) => {
            const key = e.target.value;
            if (!key) return;
            setBusy(true);
            setError("");
            try {
              await enter(key);
            } catch (err) {
              setError((err as Error).message);
              setBusy(false);
              e.target.value = "";
            }
          }}
        >
          <option value="">Choisir un profil…</option>
          {demoProfiles.map((p) => (
            <option key={p.key} value={p.key}>
              {p.person} · {p.role}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={() => void leave()}>
        Quitter
      </button>
      {error && (
        <span className="demo-bar-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/** Profils en un clic et parcours conseillé, sur l’accueil. */
export function DemoProfiles() {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  return (
    <section className="demo-section" id="demonstration">
      <p className="eyebrow">MODE DÉMONSTRATION</p>
      <h2>Choisissez un profil pour découvrir le site</h2>
      <p className="muted">
        Un clic suffit : vous êtes connecté avec un compte fictif. Le bandeau en
        haut de page permet de changer de profil à tout moment.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="demo-grid">
        {demoProfiles.map((p) => (
          <article key={p.key} className="demo-card">
            <span className="demo-role">{p.role}</span>
            <h3>{p.person}</h3>
            <p>{p.task}</p>
            <button
              className="primary"
              disabled={!!busy}
              onClick={async () => {
                setBusy(p.key);
                setError("");
                try {
                  await enter(p.key);
                } catch (e) {
                  setError((e as Error).message);
                  setBusy("");
                }
              }}
            >
              {busy === p.key
                ? "Connexion…"
                : "Entrer comme " + p.person + " →"}
            </button>
          </article>
        ))}
      </div>
      <details className="demo-scenario">
        <summary>Parcours conseillé pour une démonstration complète</summary>
        <ol>
          {demoScenario.map(([who, what], i) => (
            <li key={i}>
              <strong>{who}</strong> {what}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
