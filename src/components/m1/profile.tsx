"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { roleLabels, type Role } from "@/lib/account-types";
import { api } from "./api";
import { Avatar } from "./avatar";
import { useActor } from "./shell";
import { Help } from "../m2/common";

const MAX = 2 * 1024 * 1024;

/** Page « Mon profil » : photo de profil, nom, adresse et rôles. */
export function ProfilePage() {
  const actor = useActor();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dragging, setDragging] = useState(false);
  const current = actor.photoVersion
    ? "/api/v1/me/photo?v=" + actor.photoVersion
    : null;
  function choose(f: File | undefined) {
    setError("");
    setNotice("");
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
      return setError("Choisissez une photo JPEG, PNG ou WebP.");
    if (f.size > MAX)
      return setError(
        "La photo dépasse 2 Mo. Choisissez une image plus légère.",
      );
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }
  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setFile(null);
      setPreview(null);
      setNotice(done);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p className="eyebrow">MON COMPTE</p>
      <h1>Mon profil</h1>
      <p className="lead">
        Ajoutez une photo pour être reconnu : elle apparaît en haut du site et
        sur votre dossier, visible par vous et par la coordination qui le
        traite.
      </p>
      <section className="panel profile-panel">
        <div
          className={"photo-drop" + (dragging ? " dragging" : "")}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            choose(e.dataTransfer.files[0]);
          }}
        >
          <div className="photo-preview">
            {preview ? (
              <img src={preview} alt="Aperçu de la nouvelle photo" />
            ) : (
              <Avatar name={actor.name} src={current} size={160} />
            )}
          </div>
          <div className="photo-actions">
            <h2 className="with-help">
              Photo de profil
              <Help text="Une photo de vous, de face, nette et récente. Formats JPEG, PNG ou WebP, 2 Mo maximum. Les informations de localisation contenues dans les photos JPEG sont retirées." />
            </h2>
            <p className="muted small">
              Glissez une image ici, ou choisissez-la sur votre appareil.
            </p>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="visually-hidden"
              aria-label="Choisir une photo de profil"
              onChange={(e) => {
                choose(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() => input.current?.click()}
              >
                Choisir une photo
              </button>
              {file && (
                <button
                  type="button"
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const form = new FormData();
                      form.set("photo", file);
                      await api("me/photo", { method: "POST", body: form });
                    }, "Photo enregistrée.")
                  }
                >
                  {busy ? "Envoi…" : "Enregistrer cette photo"}
                </button>
              )}
              {file && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                >
                  Annuler
                </button>
              )}
              {!file && current && (
                <button
                  type="button"
                  className="text-button danger"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => api("me/photo", { method: "DELETE" }),
                      "Photo retirée.",
                    )
                  }
                >
                  Retirer ma photo
                </button>
              )}
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="success" role="status">
                ✓ {notice}
              </p>
            )}
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>Mes informations</h2>
        <dl className="answers-list">
          <div>
            <dt>Nom</dt>
            <dd>{actor.name}</dd>
          </div>
          <div>
            <dt>Adresse e-mail</dt>
            <dd>{actor.email}</dd>
          </div>
          {actor.candidateCode && (
            <div>
              <dt>Identifiant candidat</dt>
              <dd>{actor.candidateCode}</dd>
            </div>
          )}
          <div>
            <dt>Rôles</dt>
            <dd>
              {actor.roles.map((r) => roleLabels[r as Role] || r).join(" · ")}
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
}
