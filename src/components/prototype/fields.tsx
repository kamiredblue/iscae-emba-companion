"use client";

import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import { answerKey, normalize, validateDemoNotes } from "@/lib/demo-model";
import { ScreenContext, usePrototype } from "./provider";

const FieldScope = createContext("");
export function PrototypeFieldScope({ scope, children }: { scope: string; children: ReactNode }) {
  return <FieldScope value={normalize(scope)}>{children}</FieldScope>;
}

export function PrototypeField({ label, initialValue, style }: { label: string; initialValue: string; style?: CSSProperties }) {
  const { state, setState } = usePrototype();
  const screen = useContext(ScreenContext);
  const scope = useContext(FieldScope);
  const key = answerKey(label);
  const [localValue, setLocalValue] = useState(initialValue.replace(/\s*▾$/, ""));
  const proposal = screen.startsWith("29:") && !["29:984", "29:894"].includes(screen);
  const settingsKey = ["18:196", "18:4376"].includes(screen) ? normalize(label).startsWith("role") ? "role" : normalize(label).startsWith("perimetre") ? "scope" : undefined : ["18:192", "18:194"].includes(screen) && normalize(label).includes("nom de la vue") ? "viewName" : screen === "18:162" && /motif|description/.test(normalize(label)) ? "incident" : undefined;
  const password = normalize(label).includes("mot de passe");
  const note = normalize(label).startsWith("note /");
  const readOnly = ((key !== undefined || note) && ["18:4462", "18:178", "29:2963"].includes(screen)) || (note && state.evaluationLocked) || (state.status !== "brouillon" && key !== undefined && !["18:92", "18:94", "18:96", "18:200", "29:984"].includes(screen));
  const value = settingsKey ? state.settings[settingsKey] : note ? state.notes[scope] ?? localValue : password ? localValue.replace(/[•●]/g, "") : key ? (proposal ? state.proposal[key] : state.answers[key]) ?? localValue : localValue;
  const change = (next: string) => {
    setLocalValue(next);
    if (settingsKey) setState(current => ({ ...current, settings: { ...current.settings, [settingsKey]: next } }));
    if (note && !readOnly) setState(current => ({ ...current, notes: { ...current.notes, [scope]: next } }));
    if (key && !readOnly) setState(current => ({ ...current, [proposal ? "proposal" : "answers"]: { ...(proposal ? current.proposal : current.answers), [key]: next } }));
  };
  const shared = { "aria-label": label.replace(/\s*\*$/, ""), value, readOnly, onChange: (event: { target: { value: string } }) => change(event.target.value), className: "prototype-input", style };
  if (/motivation|responsabilit|message|demande/i.test(label)) return <textarea {...shared} rows={screen.startsWith("29:") ? 1 : 2} />;
  return <input {...shared} type={password ? "password" : note ? "number" : "text"} min={note ? 0 : undefined} max={note ? 5 : undefined} autoComplete="off" placeholder={password ? "Mot de passe fictif" : undefined} />;
}

export function PrototypeText({ text, binding }: { text: string; binding?: string }) {
  const { state } = usePrototype();
  const screen = useContext(ScreenContext);
  let result = text.replace(/\s+/g, " ").trim();
  if (binding === "degree" || binding === "school" || binding === "year") return state.answers[binding];
  if (binding === "diplomaStatus") return state.diploma ? "✓ " + state.diploma : "! Diplôme manquant";
  if (binding === "academicStatus") return state.academicConfirmed ? "✓ Confirmé" : "À confirmer";
  if (binding === "experienceStatus") return state.experienceConfirmed ? "✓ Confirmée" : "À confirmer";
  if (["18:196", "18:4376"].includes(screen)) {
    if (result === "Évaluateur") result = state.settings.role;
    if (result === "Oral · Commission A") result = state.settings.scope;
    if (result.startsWith("✓ Habilitations de Pr. Nadia")) result = "✓ Habilitations de Pr. Nadia Bennani enregistrées. Périmètre : " + state.settings.scope + ".";
  }
  if (["18:192", "18:194"].includes(screen)) result = result.replaceAll("Encadrement — Session 2028", state.settings.viewName);
  if (screen === "18:4307") result = result.replaceAll("Retard de 10 minutes signalé à la commission.", state.settings.incident);
  if (["18:172", "18:174", "18:176", "18:178"].includes(screen) && /^Total\s*:/.test(result)) {
    const scopes = ["Analyse et argumentation", "Leadership et recul", "Motivation et projet", "Communication"];
    const notes = scopes.map((name, index) => state.notes[normalize(`Critère • ${name}`)] ?? ["3", "4", "4", "5"][index]);
    result = validateDemoNotes(notes) ? `Total : ${notes.reduce((sum, value) => sum + Number(value), 0)} / 20 · (${notes.join(" + ")}), coefficients 1` : "Total non calculé : vérifiez les notes.";
  }
  if (state.diploma) result = result.replaceAll("Diplome_Salma.pdf", state.diploma);
  if (!["18:88", "18:140", "18:4066"].includes(screen)) {
    for (const [from, to] of [["Master en management", state.answers.degree], ["Université Hassan II", state.answers.school], ["2012", state.answers.year]]) result = result.replaceAll(from, to);
    if (["29:1084", "29:1134", "29:1184", "29:1234", "29:1284"].includes(screen)) {
      for (const [from, key] of [["Master en finance", "degree"], ["Université Atlas", "school"], ["2024", "year"]]) result = result.replaceAll(from, state.proposal[key] || from);
    }
    if (["29:1184", "29:1234"].includes(screen) && result === "2023") result = state.proposal.year || "2023";
    if (screen === "29:1484") {
      for (const [from, key] of [["Directrice des opérations", "position"], ["Atlas Conseil", "company"], ["12 ans", "experience"]]) result = result.replaceAll(from, state.proposal[key] || from);
    }
  }
  return result;
}
