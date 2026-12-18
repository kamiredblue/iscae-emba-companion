"use client";
import { useState } from "react";
import type { GroupField, Question } from "@/lib/m1-types";
import { Help } from "../m2/common";
import { alertFor, labelFor } from "@/lib/dossier";
import { dateBounds, problemOf, todayIso, yearMax } from "@/lib/controles";

/** Explications simples, par question connue du formulaire. */
const questionHelp: Record<string, string> = {
  nom: "Votre nom de famille, comme sur votre pièce d’identité.",
  prenom: "Votre prénom, comme sur votre pièce d’identité.",
  telephone:
    "Un numéro où la coordination peut vous joindre : des chiffres seulement, avec « + » pour un numéro étranger. Exemple : 06 12 34 56 78.",
  adresse: "Votre adresse postale actuelle (rue, ville).",
  nationalite: "Votre nationalité. Exemple : marocaine.",
  cin: "Le numéro de votre carte d’identité nationale (CIN).",
  type_piece_identite:
    "La pièce que vous allez utiliser : CIN si vous êtes de nationalité marocaine, sinon votre passeport ou votre carte de séjour.",
  numero_piece_identite:
    "Le numéro inscrit sur la pièce choisie, sans espaces (exemple : AB123456). Un même numéro ne peut servir qu’à une seule candidature par campagne.",
  validite_piece_identite:
    "La date de fin de validité inscrite sur la pièce. Une pièce expirée n’est pas acceptée : renouvelez-la ou choisissez une autre pièce en cours de validité.",
  naissance: "Votre date de naissance, comme sur votre pièce d’identité.",
  degree:
    "Le diplôme le plus élevé que vous avez obtenu. Exemple : Master en finance.",
  school: "L’école ou l’université qui vous a délivré ce diplôme.",
  year: "L’année où vous avez obtenu ce diplôme. Exemple : 2018.",
  experience:
    "Le nombre total d’années pendant lesquelles vous avez travaillé. Exemple : 7. L’Executive MBA demande au moins 5 ans d’expérience comme cadre.",
  position:
    "L’intitulé de votre poste actuel. Exemple : Responsable financier.",
  company: "Le nom de l’entreprise où vous travaillez aujourd’hui.",
  motivation:
    "Expliquez pourquoi vous voulez suivre cet Executive MBA et ce que vous voulez en faire (au moins 100 caractères). Vous préférez envoyer une lettre ? Laissez ce champ vide et joignez votre lettre de motivation en PDF dans « Pièces » : l’un ou l’autre suffit.",
  sexe: "Indiquez Femme ou Homme. Cette information sert uniquement aux statistiques et à équilibrer la composition des jurys.",
  secteur:
    "Le secteur d’activité de votre employeur actuel. Choisissez « Autre » s’il n’est pas dans la liste.",
  exactitude:
    "Obligatoire pour déposer : vous confirmez que vos réponses sont vraies.",
  communication:
    "Facultatif : cochez si vous voulez recevoir les actualités du programme.",
  autres_etudes:
    "Facultatif : ajoutez les formations, diplômes ou certificats suivis après votre dernier diplôme (même en cours). Cliquez sur « + » pour chacun.",
  autres_experiences:
    "Facultatif : ajoutez vos autres expériences professionnelles, par exemple vos postes précédents. Cliquez sur « + » pour chacune.",
};
function helpFor(q: Question) {
  // Version 7 : tous les autres diplômes et formations, sans condition de date.
  if (q.code === "autres_etudes" && q.options.tousDiplomes)
    return "Facultatif : ajoutez vos autres diplômes (licence, master…), certificats et formations continues, même en cours. Cliquez sur « + » pour chacun.";
  if (questionHelp[q.code]) return questionHelp[q.code];
  if (q.type === "date") return "Choisissez la date dans le calendrier.";
  if (q.type === "nombre")
    return (
      "Écrivez un nombre" +
      (q.options.min !== undefined && q.options.max !== undefined
        ? " entre " + q.options.min + " et " + q.options.max
        : "") +
      "."
    );
  if (q.type === "choix") return "Choisissez une réponse dans la liste.";
  if (q.type === "groupe")
    return "Facultatif : cliquez sur « + » pour ajouter un élément, autant de fois que nécessaire.";
  if (q.type === "booleen") return "Cochez la case si c’est le cas.";
  return "Écrivez votre réponse. Vous pourrez la modifier tant que le dossier n’est pas déposé.";
}

export function QuestionField({
  question: q,
  value,
  disabled,
  onChange,
  answers,
}: {
  question: Question;
  value: unknown;
  disabled: boolean;
  onChange: (value: unknown) => void;
  /** Autres réponses du dossier : libellé adapté (« Numéro de passeport »). */
  answers?: Record<string, unknown>;
}) {
  const id = "answer-" + q.code;
  const label = labelFor(q, answers) + (q.obligatoire ? " *" : "");
  const alert = alertFor(q, value);
  // Le contrôle s’affiche après la saisie (sortie du champ), pas à chaque lettre.
  const [touched, setTouched] = useState(false);
  const today = todayIso();
  const problem =
    touched && !disabled ? problemOf(q, value, answers ?? {}, today) : null;
  if (q.type === "groupe" && q.options.champs?.length)
    return (
      <GroupAnswer
        question={q}
        value={value}
        disabled={disabled}
        onChange={onChange}
        help={helpFor(q)}
        problem={problem}
        onBlur={() => setTouched(true)}
      />
    );
  if (q.type === "booleen")
    return (
      <div className="check-row question-check">
        <label className="check-label" htmlFor={id}>
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
          />
          {label}
        </label>
        <Help text={helpFor(q)} />
      </div>
    );
  const describedBy =
    [problem && id + "-error", alert && id + "-alert"].filter(Boolean).join(" ") ||
    undefined;
  const bounds = q.type === "date" ? dateBounds(q, today) : null;
  const shared = {
    id,
    disabled,
    "aria-required": q.obligatoire,
    "aria-invalid": problem ? true : undefined,
    "aria-describedby": describedBy,
    onBlur: () => setTouched(true),
    value: typeof value === "string" || typeof value === "number" ? value : "",
    onChange: (e: { target: { value: string } }) =>
      onChange(
        q.type === "nombre"
          ? e.target.value === ""
            ? null
            : Number(e.target.value)
          : e.target.value,
      ),
  };
  return (
    <div className="m2-field">
      <span className="field-label">
        <label htmlFor={id}>{label}</label>
        <Help text={helpFor(q)} />
      </span>
      {q.type === "choix" ? (
        <select {...shared}>
          <option value="">Sélectionner</option>
          {q.options.choix?.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : q.type === "groupe" ? (
        <textarea
          id={id}
          disabled={disabled}
          value={
            typeof value === "string"
              ? value
              : JSON.stringify(value ?? [], null, 2)
          }
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          aria-describedby={id + "-hint"}
        />
      ) : q.code === "motivation" ? (
        <textarea
          {...shared}
          maxLength={q.options.maxLength ?? 2000}
          rows={5}
        />
      ) : (
        <input
          {...shared}
          type={
            q.type === "nombre"
              ? "number"
              : q.type === "date"
                ? "date"
                : q.options.format === "telephone"
                  ? "tel"
                  : "text"
          }
          min={bounds ? bounds.min : q.options.min}
          max={bounds ? bounds.max : yearMax(q.options, today)}
          step={q.type === "nombre" ? "any" : undefined}
          maxLength={q.options.maxLength ?? 2000}
          {...(q.options.format === "identifiant"
            ? { autoCapitalize: "characters", spellCheck: false, autoComplete: "off" }
            : q.options.format === "telephone"
              ? { inputMode: "tel" as const, autoComplete: "tel" }
              : {})}
        />
      )}
      {problem && (
        <p className="field-error" id={id + "-error"} role="alert">
          {problem}
        </p>
      )}
      {alert && (
        <p className="field-alert" id={id + "-alert"} role="alert">
          {alert}
        </p>
      )}
      {q.type === "groupe" && (
        <small id={id + "-hint"} className="m2-muted">
          Format technique (liste JSON). Demandez de l’aide à la coordination si
          besoin.
        </small>
      )}
    </div>
  );
}
const groupItems = (value: unknown): Record<string, unknown>[] => {
  if (typeof value === "string")
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  return Array.isArray(value)
    ? value.filter((v) => v && typeof v === "object")
    : [];
};
const filled = (v: unknown) => v !== undefined && v !== null && v !== "";

/** Rubrique répétable : un bloc par élément et un bouton « + » pour en ajouter. */
function GroupAnswer({
  question: q,
  value,
  disabled,
  onChange,
  help,
  problem,
  onBlur,
}: {
  question: Question;
  value: unknown;
  disabled: boolean;
  onChange: (value: unknown) => void;
  help: string;
  /** Contrôle de saisie à corriger (année dans le futur, fin avant début…). */
  problem: string | null;
  onBlur: () => void;
}) {
  const today = todayIso();
  const items = groupItems(value);
  const fields = q.options.champs || [];
  const element = q.options.element || "Élément";
  const max = q.options.maxElements ?? 30;
  const id = "answer-" + q.code;
  const update = (index: number, code: string, v: unknown) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, [code]: v } : item)),
    );
  const input = (f: GroupField, index: number) => {
    const fieldId = id + "-" + index + "-" + f.code;
    const v = items[index][f.code];
    return (
      <div className="m2-field" key={f.code}>
        <span className="field-label">
          <label htmlFor={fieldId}>
            {f.libelle}
            {f.obligatoire ? " *" : ""}
          </label>
          {f.aide && <Help text={f.aide} />}
        </span>
        <input
          id={fieldId}
          disabled={disabled}
          type={
            f.type === "nombre" ? "number" : f.type === "date" ? "date" : "text"
          }
          min={f.min}
          max={f.type === "nombre" ? yearMax(f, today) : f.max}
          maxLength={f.type === "texte" ? 300 : undefined}
          value={typeof v === "string" || typeof v === "number" ? v : ""}
          onChange={(e) =>
            update(
              index,
              f.code,
              f.type === "nombre"
                ? e.target.value === ""
                  ? null
                  : Number(e.target.value)
                : e.target.value,
            )
          }
        />
      </div>
    );
  };
  return (
    <div
      className="group-answer"
      role="group"
      aria-labelledby={id + "-label"}
      onBlur={onBlur}
    >
      <span className="field-label">
        <span id={id + "-label"}>
          {q.libelle + (q.obligatoire ? " *" : "")}
        </span>
        <Help text={help} />
      </span>
      {items.length === 0 && (
        <p className="muted small">
          {disabled ? "Aucune." : "Aucune pour l’instant."}
        </p>
      )}
      {items.map((_, index) => (
        <fieldset className="group-item" key={index}>
          <legend>
            {element} {index + 1}
          </legend>
          <div className="group-grid">{fields.map((f) => input(f, index))}</div>
          {!disabled && (
            <button
              type="button"
              className="text-button danger"
              onClick={() => onChange(items.filter((__, i) => i !== index))}
            >
              Retirer {element.toLowerCase()} {index + 1}
            </button>
          )}
        </fieldset>
      ))}
      {!disabled && (
        <button
          type="button"
          className="secondary add-item"
          disabled={items.length >= max}
          onClick={() => onChange([...items, {}])}
        >
          + {q.options.ajout || "Ajouter"}
        </button>
      )}
      {problem && (
        <p className="field-error" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}

/** Valeur lisible pour le récapitulatif, y compris les rubriques répétables. */
export function AnswerValue({
  question: q,
  value,
}: {
  question: Question;
  value: unknown;
}) {
  if (q.type !== "groupe") return <>{displayValue(value)}</>;
  const items = groupItems(value).filter((item) =>
    Object.values(item).some(filled),
  );
  if (!items.length) return <>Aucune</>;
  const fields = q.options.champs || [];
  return (
    <ol className="group-recap">
      {items.map((item, i) => (
        <li key={i}>
          {fields.length
            ? fields
                .filter((f) => filled(item[f.code]) || f.siVide)
                .map(
                  (f) =>
                    f.libelle +
                    " : " +
                    (filled(item[f.code]) ? String(item[f.code]) : f.siVide),
                )
                .join(" · ")
            : JSON.stringify(item)}
        </li>
      ))}
    </ol>
  );
}

export function displayValue(value: unknown) {
  // Date enregistrée (AAAA-MM-JJ) : affichée comme on l’écrit, 12/05/1986.
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return value.split("-").reverse().join("/");
  return value === null || value === undefined || value === ""
    ? "Non renseigné"
    : typeof value === "boolean"
      ? value
        ? "Oui"
        : "Non"
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
}
