"use client";
import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { api } from "../m1/api";
export type Named = { id: string; libelle: string };
export type Grid = Named & {
  code: string;
  numero: number;
  etat: string;
  revision: number;
  criteres_count: number;
  criteres: Criterion[];
};
export type Criterion = {
  id: string;
  code: string;
  libelle: string;
  note_min: number | string;
  note_max: number | string;
  coefficient: number | string;
  commentaire_requis: boolean;
};
/** Une session = une année universitaire (campagne de candidature + concours). */
export type Session = Named & {
  campagne_id: string;
  campagne: string;
  annee: string | null;
  ouverte: boolean;
  candidats?: number;
  recevables?: number;
  debute_le: string;
  finit_le: string;
  etat: string;
  revision: number;
};
export type Account = { id: string; name: string; email: string };
export type Options = {
  campagnes: (Named & { code: string; annee: string | null })[];
  /** Comptes « Jury Oral ». */
  evaluateurs: Account[];
  /** Comptes « Évaluateur épreuve écrite ». */
  correcteurs: Account[];
  grilles: { id: string; code: string; numero: number; libelle: string }[];
};
export type Exam = Named & {
  type: string;
  revision: number;
  grille_version_id: string | null;
  grille_code: string | null;
  grille_numero: number | null;
  grille_libelle: string | null;
  grille_etat: string | null;
};
/** Jury de l’oral : une équipe avec un président (qui saisit les notes). */
export type Commission = Named & {
  revision: number;
  president_id: string | null;
  president: string | null;
  membres: { id: string; name: string }[];
  candidats: number;
};
export type Slot = {
  id: string;
  epreuve_id: string;
  commission_id: string | null;
  correcteur_id: string | null;
  correcteur: string | null;
  epreuve: string;
  type: string;
  commission: string | null;
  lieu: string;
  debut: string;
  fin: string;
  revision: number;
};
export type Assignment = {
  id: string;
  candidature_id: string;
  epreuve_id: string;
  creneau_id: string;
  revision: number;
  candidat: string;
  candidat_code: string;
  epreuve: string;
  type: string;
  /** Heure de passage (oral) ou horaire de l’épreuve (écrit). */
  debut: string;
  fin: string;
  lieu: string;
  commission_id: string | null;
  commission: string | null;
  presence: string | null;
  evaluations: {
    id: string;
    evaluateur_id: string;
    name: string;
    etat: string;
  }[];
  convocations: {
    id: string;
    numero: number;
    envoi: string | null;
    erreur?: string | null;
    generee_le: string;
  }[];
  incidents: {
    id: string;
    description: string;
    auteur: string;
    date_action: string;
  }[];
};
export type Candidate = {
  id: string;
  code: string;
  name: string;
  email: string;
  /** Réponses utiles : prenom, nom, sexe, naissance, degree, school, experience, position, company, secteur. */
  profil: Record<string, unknown> | null;
  /** Jury de l’oral choisi par la répartition. */
  commission_id: string | null;
  preselection: { etat: string; erreur: string | null; date: string | null } | null;
};
export type Plan = Session & {
  epreuves: Exam[];
  commissions: Commission[];
  creneaux: Slot[];
  affectations: Assignment[];
  candidats: Candidate[];
};

/** Libellés simples pour les états techniques enregistrés en base. */
export const labels = {
  session: {
    preparation: "En préparation",
    ouverte: "En cours",
    cloturee: "Terminée",
  } as Record<string, string>,
  grille: {
    brouillon: "Brouillon (modifiable)",
    publie: "Publiée",
    retire: "Ancienne version",
  } as Record<string, string>,
  evaluation: {
    brouillon: "À terminer",
    validee: "Validée",
  } as Record<string, string>,
  presence: { present: "Présent", absent: "Absent" } as Record<string, string>,
  type: { ecrit: "Écrit", oral: "Oral" } as Record<string, string>,
  envoi: {
    a_traiter: "E-mail en attente d’envoi",
    envoye: "E-mail envoyé",
    echec: "Échec de l’envoi",
    adresse_fictive: "Adresse d’essai : pas d’envoi",
    simule: "E-mail simulé (démo)",
  } as Record<string, string>,
};
export const label = (map: Record<string, string>, value?: string | null) =>
  value ? map[value] || value : "";

export function useResource<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const d = await api<T>(path);
      setData(d);
      setError("");
      return d;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lecture impossible.");
    } finally {
      setLoading(false);
    }
  }, [path]);
  useEffect(() => {
    let active = true;
    setData(null);
    setError("");
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api<T>(path)
      .then((d) => {
        if (active) {
          setData(d);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path]);
  return { data, error, loading, refresh };
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function run(action: () => Promise<unknown>, success = "Enregistré.") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Opération impossible.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, message, run, setError, setMessage };
}
export function Feedback({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  return (
    <>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="success" role="status">
          ✓ {message}
        </p>
      )}
    </>
  );
}
export function Loading({
  loading,
  error,
}: {
  loading: boolean;
  error: string;
}) {
  return (
    <>
      {loading && (
        <p role="status" className="muted">
          Chargement…
        </p>
      )}
      <Feedback error={error} />
    </>
  );
}

/** Petite aide « ? » : s’ouvre au survol, au clavier ou au toucher. */
export function Help({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className={"help" + (open ? " open" : "")}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="help-button"
        aria-label="Aide"
        aria-expanded={open}
        aria-describedby={id}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        ?
      </button>
      <span role="tooltip" id={id} className="help-bubble">
        {text}
      </span>
    </span>
  );
}

/** Libellé + aide « ? » + champ. Le champ reçoit automatiquement l’identifiant du libellé. */
export function Field({
  label,
  help,
  children,
  hint,
}: {
  label: string;
  help?: string;
  hint?: ReactNode;
  children: ReactElement<{ id?: string }>;
}) {
  const id = useId();
  return (
    <div className="m2-field">
      <span className="field-label">
        <label htmlFor={id}>{label}</label>
        {help && <Help text={help} />}
      </span>
      {cloneElement(children, { id })}
      {hint && <small className="m2-muted">{hint}</small>}
    </div>
  );
}
/** Groupe de cases ou de boutons radio avec son titre et son aide. */
export function Group({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="m2-group">
      <legend>
        <span className="field-label">
          {label}
          {help && <Help text={help} />}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}
export function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "ok" | "wait" | "warn";
}) {
  return (
    <span className={"badge" + (tone ? " badge-" + tone : "")}>{children}</span>
  );
}
export const send = <T,>(path: string, method: string, body: unknown) =>
  api<T>(path, { method, body: JSON.stringify(body) });
export const fd = (form: HTMLFormElement) => new FormData(form);
export const val = (d: FormData, key: string) => String(d.get(key) || "");
export const dateOnly = (v: string) => v.slice(0, 10);
export const dayLabel = (v: string) =>
  new Date(v.length === 10 ? v + "T12:00:00" : v).toLocaleDateString("fr-FR", {
    timeZone: "Africa/Casablanca",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const dateTime = (v: string) =>
  new Date(v).toLocaleString("fr-FR", {
    timeZone: "Africa/Casablanca",
    dateStyle: "medium",
    timeStyle: "short",
  });
export const time = (v: string) =>
  new Date(v).toLocaleTimeString("fr-FR", {
    timeZone: "Africa/Casablanca",
    hour: "2-digit",
    minute: "2-digit",
  });
/** « lun. 12 janv. 2027 · 09:00 – 12:00 » */
export const slotWhen = (debut: string, fin: string) =>
  dayLabel(debut) + " · " + time(debut) + " – " + time(fin);
/** Date et heure telles qu’elles s’affichent à Casablanca, pour préremplir un formulaire. */
const casablancaParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  return {
    day: get("year") + "-" + get("month") + "-" + get("day"),
    hm: get("hour") + ":" + get("minute"),
  };
};
export const fromCasablanca = (iso: string) => casablancaParts(new Date(iso));
/** Convertit un jour et une heure saisis (heure du Maroc) en instant ISO. */
export function toCasablanca(day: string, hm: string) {
  const guess = new Date(day + "T" + hm + ":00Z");
  const shown = casablancaParts(guess);
  const offset =
    Date.parse(shown.day + "T" + shown.hm + ":00Z") - guess.getTime();
  return new Date(guess.getTime() - offset).toISOString();
}
export const localInput = (v: string) => {
  const d = new Date(v);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
export const grade = (n: number | null | undefined, digits = 2) =>
  n === null || n === undefined
    ? "—"
    : n.toLocaleString("fr-FR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: digits,
      });
/** Exécute une même opération pour plusieurs éléments et résume les échecs. */
export async function runEach<T>(
  items: T[],
  action: (item: T) => Promise<unknown>,
  name: (item: T) => string,
) {
  const failures: string[] = [];
  let done = 0;
  for (const item of items) {
    try {
      await action(item);
      done++;
    } catch (e) {
      failures.push(
        name(item) + " : " + (e instanceof Error ? e.message : "échec"),
      );
    }
  }
  return { done, failures };
}
