"use client";
import type { Question } from "@/lib/m1-types";
export function QuestionField({
  question: q,
  value,
  disabled,
  onChange,
}: {
  question: Question;
  value: unknown;
  disabled: boolean;
  onChange: (value: unknown) => void;
}) {
  const id = "answer-" + q.code;
  const label = q.libelle + (q.obligatoire ? " *" : "");
  if (q.type === "booleen")
    return (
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
    );
  const shared = {
    id,
    disabled,
    "aria-required": q.obligatoire,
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
    <label htmlFor={id}>
      {label}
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
            q.type === "nombre" ? "number" : q.type === "date" ? "date" : "text"
          }
          min={q.options.min}
          max={q.options.max}
          step={q.type === "nombre" ? "any" : undefined}
          maxLength={q.options.maxLength ?? 2000}
        />
      )}
      {q.type === "groupe" && (
        <small id={id + "-hint"}>Tableau JSON de rubriques répétables.</small>
      )}
    </label>
  );
}
export function displayValue(value: unknown) {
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
