"use client";
import { useEffect, useRef, useState } from "react";
import type { Category, Piece } from "@/lib/m1-types";

/** « 240 Ko », « 1,4 Mo ». */
export function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + " o";
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " Ko";
  return (
    (bytes / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) +
    " Mo"
  );
}
const FORMAT_NAMES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPEG",
  "image/webp": "WebP",
};
export const formatName = (mime: string) =>
  FORMAT_NAMES[mime] ?? (mime.split("/")[1] || mime).toUpperCase();
function formatList(formats: string[]) {
  const names = [...new Set(formats.map(formatName))];
  return names.length > 1
    ? names.slice(0, -1).join(", ") + " ou " + names[names.length - 1]
    : names[0] ?? "";
}

function FileIcon({ mime }: { mime: string }) {
  const pdf = mime === "application/pdf";
  return (
    <span className={"pu-icon " + (pdf ? "pdf" : "img")} aria-hidden="true">
      {pdf ? (
        "PDF"
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
          <circle cx="9" cy="10" r="1.8" />
          <path d="M20.5 16l-5-5-8.5 8.5" />
        </svg>
      )}
    </span>
  );
}

/**
 * Pièce du dossier : fichier déjà joint (nom, format, poids, date, état) et zone
 * d’envoi par clic ou glisser-déposer, avec contrôle du format et du poids avant
 * l’envoi. Le serveur refait les mêmes contrôles.
 */
export function PieceUpload({
  category,
  piece,
  writable,
  blocked,
  onUpload,
}: {
  category: Category;
  piece?: Piece;
  writable: boolean;
  /** Raison pour laquelle l’envoi est momentanément impossible. */
  blocked?: string;
  onUpload: (file: File) => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const formats = formatList(category.formats);
  const limit = fileSize(category.max_octets);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function choose(file?: File) {
    setError("");
    setSent(false);
    if (!file || sending) return;
    if (file.type && category.formats.length && !category.formats.includes(file.type)) {
      setError(`« ${file.name} » n’est pas accepté : formats ${formats}.`);
      return;
    }
    if (file.size > category.max_octets) {
      setError(
        `« ${file.name} » pèse ${fileSize(file.size)} : la limite est de ${limit}. Réduisez-le (par exemple en l’exportant en PDF compressé) puis réessayez.`,
      );
      return;
    }
    setSending(file);
    setPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    try {
      await onUpload(file);
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(null);
      setPreview(null);
    }
  }

  const disabled = !!blocked || !!sending;
  const state =
    piece?.etat_verification === "conforme"
      ? { label: "Vérifiée", tone: "ok" }
      : piece?.etat_verification === "a_remplacer"
        ? { label: "À remplacer", tone: "warn" }
        : piece
          ? { label: "Pas encore vérifiée", tone: "wait" }
          : null;

  return (
    <div className="pu">
      {piece ? (
        <div className={"pu-file" + (sent ? " just-sent" : "")}>
          {piece.mime.startsWith("image/") ? (
            <img
              className="pu-thumb"
              src={`/api/v1/pieces/${piece.id}/contenu`}
              alt=""
              loading="lazy"
            />
          ) : (
            <FileIcon mime={piece.mime} />
          )}
          <div className="pu-meta">
            <a href={`/api/v1/pieces/${piece.id}/contenu`} title="Télécharger le fichier">
              {piece.nom_original}
            </a>
            <span>
              {formatName(piece.mime)} · {fileSize(Number(piece.octets))} · ajouté le{" "}
              {new Date(piece.depose_le).toLocaleString("fr-FR", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          {state && <span className={"pu-state " + state.tone}>{state.label}</span>}
        </div>
      ) : (
        !writable && <p className="pu-missing">Aucun fichier joint.</p>
      )}
      {sent && (
        <p className="pu-ok" role="status">
          Fichier bien reçu ✓
        </p>
      )}
      {writable && (
        <div
          className={
            "pu-drop" +
            (dragging ? " dragging" : "") +
            (sending ? " sending" : "") +
            (piece ? " compact" : "") +
            (disabled && !sending ? " blocked" : "")
          }
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!disabled) void choose(e.dataTransfer.files[0]);
          }}
        >
          <input
            ref={input}
            type="file"
            className="visually-hidden"
            accept={category.formats.join(",")}
            disabled={disabled}
            aria-label={(piece ? "Remplacer " : "Joindre ") + category.libelle}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void choose(file);
            }}
          />
          {sending ? (
            <div className="pu-sending" role="status">
              {preview ? (
                <img className="pu-thumb" src={preview} alt="" />
              ) : (
                <FileIcon mime={sending.type} />
              )}
              <div className="pu-meta">
                <strong>{sending.name}</strong>
                <span>{fileSize(sending.size)} · envoi en cours…</span>
                <i className="pu-bar" aria-hidden="true" />
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="pu-pick"
              disabled={disabled}
              onClick={() => input.current?.click()}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 16V4M7 9l5-5 5 5" />
                <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
              </svg>
              <span>
                <strong>
                  {piece ? "Remplacer le fichier" : "Choisir un fichier"}
                </strong>{" "}
                ou glissez-le ici
                <small>
                  {formats} · {limit} maximum
                  {piece ? " · le nouveau fichier remplace l’actuel" : ""}
                </small>
              </span>
            </button>
          )}
        </div>
      )}
      {blocked && writable && !sending && <p className="pu-blocked">{blocked}</p>}
      {error && (
        <p className="pu-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
