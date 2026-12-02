"use client";
import { useEffect, useState } from "react";
import { api } from "./api";
import { Help } from "../m2/common";

type Setting = {
  actif: boolean;
  disponible: boolean;
  modifieLe: string | null;
  modifiePar: string | null;
};

/** Interrupteur de l’administrateur : bouton « mode démonstration » visible ou non sur l’accueil. */
export function DemoModeSetting() {
  const [setting, setSetting] = useState<Setting | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Setting>("admin/parametres")
      .then(setSetting)
      .catch((e) => setError(e.message));
  }, []);
  const on = !!setting?.actif && !!setting?.disponible;
  async function toggle() {
    if (!setting) return;
    setBusy(true);
    setError("");
    try {
      setSetting(
        await api<Setting>("admin/parametres/mode-demonstration", {
          method: "PUT",
          body: JSON.stringify({ actif: !setting.actif }),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={"demo-setting" + (on ? " on" : "")}>
      <div className="demo-setting-text">
        <p className="eyebrow">RÉGLAGE DU SITE</p>
        <h2 className="with-help">
          Mode démonstration
          <Help text="Activé : un bouton en bas de l’accueil permet d’entrer en mode démonstration (profils fictifs en un clic, assistant simulé). Désactivé : le bouton disparaît pour tout le monde et personne ne peut activer ce mode, même s’il l’avait déjà ouvert." />
        </h2>
        <p>
          {!setting
            ? "Chargement…"
            : !setting.disponible
              ? "Indisponible sur ce serveur : les données fictives ne sont pas autorisées (DEMO_SEED_ENABLED)."
              : on
                ? "Activé : le bouton « Activer le mode démonstration » est visible en bas de la page d’accueil."
                : "Désactivé : personne ne voit le bouton ni ne peut entrer en mode démonstration."}
        </p>
        {setting?.modifieLe && (
          <p className="small muted">
            Dernier changement le{" "}
            {new Date(setting.modifieLe).toLocaleString("fr-FR")}
            {setting.modifiePar ? " par " + setting.modifiePar : ""}.
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Mode démonstration"
        className="big-switch"
        disabled={!setting || !setting.disponible || busy}
        onClick={() => void toggle()}
      >
        <span className="big-switch-track">
          <span className="big-switch-thumb" />
        </span>
        <span className="big-switch-label">{on ? "ACTIVÉ" : "DÉSACTIVÉ"}</span>
      </button>
    </section>
  );
}
