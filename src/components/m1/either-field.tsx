"use client";
import { useState } from "react";
import type { Category, Piece, Question } from "@/lib/m1-types";
import { isEmptyAnswer } from "@/lib/dossier";
import { Help } from "../m2/common";
import { QuestionField } from "./questions";
import { PieceUpload } from "./piece-upload";

/** Libellé sans la précision « (ou lettre en PDF) » des anciennes versions du formulaire. */
export const eitherTitle = (q: Question) =>
  q.libelle.replace(/\s*\(ou lettre[^)]*\)\s*$/i, "");

/**
 * Réponse « texte OU pièce » (motivation écrite ou lettre de motivation jointe) :
 * le candidat choisit l’une des deux façons ; l’une des deux est obligatoire pour
 * déposer le dossier. Changer de façon n’efface rien.
 */
export function EitherField({
  question,
  value,
  answers,
  category,
  pieces,
  writable,
  disabled,
  onChange,
  onUpload,
  onWithdraw,
}: {
  question: Question;
  value: unknown;
  answers: Record<string, unknown>;
  /** Catégorie de la pièce qui remplace la réponse (lettre de motivation). */
  category?: Category;
  /** Fichiers déjà joints dans cette catégorie. */
  pieces: Piece[];
  writable: boolean;
  disabled: boolean;
  onChange: (value: unknown) => void;
  onUpload: (file: File) => Promise<void>;
  onWithdraw: (piece: Piece) => Promise<void>;
}) {
  const written = !isEmptyAnswer(value);
  const [mode, setMode] = useState<"ecrire" | "joindre" | null>(
    written ? "ecrire" : pieces.length ? "joindre" : null,
  );
  const title = eitherTitle(question);
  const name = "facon-" + question.code;
  const letter = category?.libelle.replace(/\s*\(.*\)\s*$/, "") ?? "Lettre";
  return (
    <fieldset className="either">
      <legend className="with-help">
        {title} *
        <Help
          text={`Obligatoire, au choix : écrivez votre texte ici OU joignez votre ${letter.toLowerCase()} (PDF, PNG ou JPEG). L’un des deux suffit pour déposer le dossier.`}
        />
      </legend>
      <div className="either-options">
        <label className={"either-option" + (mode === "ecrire" ? " on" : "")}>
          <input
            type="radio"
            name={name}
            checked={mode === "ecrire"}
            disabled={disabled}
            onChange={() => setMode("ecrire")}
          />
          <span>
            <strong>Je l’écris ici</strong>
            <small>{written ? "Texte enregistré" : "100 caractères au moins"}</small>
          </span>
        </label>
        <label className={"either-option" + (mode === "joindre" ? " on" : "")}>
          <input
            type="radio"
            name={name}
            checked={mode === "joindre"}
            disabled={disabled}
            onChange={() => setMode("joindre")}
          />
          <span>
            <strong>Je joins ma {letter.toLowerCase()}</strong>
            <small>
              {pieces.length
                ? "Fichier joint : " + pieces[pieces.length - 1].nom_original
                : "PDF, PNG ou JPEG · 5 Mo maximum"}
            </small>
          </span>
        </label>
      </div>
      {mode === "ecrire" && (
        <QuestionField
          question={{ ...question, libelle: "Votre texte", obligatoire: true }}
          value={value}
          answers={answers}
          disabled={disabled}
          onChange={onChange}
        />
      )}
      {mode === "joindre" &&
        (category ? (
          <PieceUpload
            category={category}
            pieces={pieces}
            writable={writable}
            blocked={disabled ? "Patientez un instant…" : undefined}
            onUpload={onUpload}
            onWithdraw={onWithdraw}
          />
        ) : (
          <p className="small muted">Ajoutez la lettre dans l’onglet « Pièces ».</p>
        ))}
      {mode === null && (
        <p className="either-hint">
          Choisissez l’une des deux façons : l’une des deux est obligatoire pour
          déposer le dossier.
        </p>
      )}
      {mode === "joindre" && written && (
        <p className="small muted">
          Votre texte écrit reste aussi enregistré : la coordination verra les deux.
        </p>
      )}
    </fieldset>
  );
}
