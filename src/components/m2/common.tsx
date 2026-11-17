"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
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
export type Session = Named & {
  campagne_id: string;
  campagne: string;
  debute_le: string;
  finit_le: string;
  etat: string;
  revision: number;
};
export type Options = {
  campagnes: (Named & { code: string })[];
  evaluateurs: { id: string; name: string; email: string }[];
  grilles: Grid[];
};
export type Exam = Named & {
  type: string;
  revision: number;
  grille_version_id: string | null;
  grille_code: string | null;
  grille_numero: number | null;
  grille_etat: string | null;
};
export type Commission = Named & {
  revision: number;
  membres: { id: string; name: string }[];
};
export type Slot = {
  id: string;
  epreuve_id: string;
  commission_id: string;
  epreuve: string;
  commission: string;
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
  debut: string;
  fin: string;
  lieu: string;
  commission_id: string;
  commission: string;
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
    generee_le: string;
  }[];
  incidents: {
    id: string;
    description: string;
    auteur: string;
    date_action: string;
  }[];
};
export type Plan = Session & {
  epreuves: Exam[];
  commissions: Commission[];
  creneaux: Slot[];
  affectations: Assignment[];
  candidats: { id: string; code: string; name: string }[];
};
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
  async function run(
    action: () => Promise<unknown>,
    success = "Enregistré dans PostgreSQL.",
  ) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Opération impossible.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, message, run };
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
          {message}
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
      {loading && <p role="status">Chargement…</p>}
      <Feedback error={error} />
    </>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="m2-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}
export const send = <T,>(path: string, method: string, body: unknown) =>
  api<T>(path, { method, body: JSON.stringify(body) });
export const fd = (form: HTMLFormElement) => new FormData(form);
export const val = (d: FormData, key: string) => String(d.get(key) || "");
export const dateOnly = (v: string) => v.slice(0, 10);
export const dateTime = (v: string) =>
  new Date(v).toLocaleString("fr-MA", {
    timeZone: "Africa/Casablanca",
    dateStyle: "short",
    timeStyle: "short",
  });
export const localInput = (v: string) => {
  const d = new Date(v);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
