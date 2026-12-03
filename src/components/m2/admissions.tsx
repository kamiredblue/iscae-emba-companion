"use client";
import { useMemo, useState } from "react";
import type { ResultRow } from "@/server/m2-results";
import {
  Badge,
  Feedback,
  Help,
  Loading,
  dateTime,
  grade,
  send,
  useAction,
  useResource,
  type Plan,
} from "./common";

type Admission = {
  id: string;
  candidature_id: string;
  reference: string;
  decision: "admis" | "non_admis";
  candidat: string;
  candidat_code: string;
  email: string;
  decide_le: string;
  envoi: string;
  tentatives: number;
  envoye_le: string | null;
  erreur: string | null;
};
type Data = { emailConfigure: boolean; items: Admission[] };

const SENT: Record<string, { label: string; tone: "ok" | "wait" | "warn" }> = {
  envoye: { label: "E-mail envoyé", tone: "ok" },
  simule: { label: "E-mail simulé (démo)", tone: "wait" },
  adresse_fictive: { label: "Adresse d’essai : pas d’envoi", tone: "wait" },
  echec: { label: "Échec de l’envoi", tone: "warn" },
  a_traiter: { label: "En attente d’envoi", tone: "wait" },
};

/**
 * Décisions après le concours (cochées par la coordination) : admission avec
 * lettre d’acceptation, ou réponse négative. Aucun courrier ne mentionne de note.
 */
export function Admissions({ plan, rows }: { plan: Plan; rows: ResultRow[] }) {
  const path = "sessions-concours/" + plan.id + "/admissions";
  const r = useResource<Data>(path),
    a = useAction();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [top, setTop] = useState(3);
  const admitted = useMemo(
    () => new Map((r.data?.items ?? []).map((x) => [x.candidature_id, x])),
    [r.data],
  );
  const ranked = useMemo(
    () =>
      [...rows].sort((x, y) =>
        x.note !== null && y.note !== null
          ? y.note - x.note
          : x.note !== null
            ? -1
            : y.note !== null
              ? 1
              : x.candidat.localeCompare(y.candidat, "fr"),
      ),
    [rows],
  );
  const open = ranked.filter((x) => !admitted.has(x.candidature_id));
  const toggle = (id: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  async function admit(
    ids: string[],
    decision: "admis" | "non_admis" = "admis",
    renvoyer = false,
  ) {
    const names = ranked
      .filter((x) => ids.includes(x.candidature_id))
      .map((x) => "• " + x.candidat)
      .join("\n");
    const n = ids.length,
      s = n > 1 ? "s" : "";
    if (
      !renvoyer &&
      !window.confirm(
        (decision === "admis"
          ? `Admettre ${n} candidat${s} et envoyer les lettres d’acceptation ?`
          : `Ne pas retenir ${n} candidat${s} et leur envoyer la réponse du jury ?\n(Le courrier ne mentionne aucune note.)`) +
          `\n\n${names}\n\nCette décision est enregistrée et ne peut pas être annulée dans l’application.`,
      )
    )
      return;
    await a.run(async () => {
      const result = await send<Data>(path, "POST", {
        candidatureIds: ids,
        decision,
        renvoyer,
      });
      const mine = result.items.filter((x) => ids.includes(x.candidature_id));
      const sent = mine.filter((x) => x.envoi === "envoye").length;
      const failed = mine.filter((x) => x.envoi === "echec").length;
      setPicked(new Set());
      await r.refresh();
      if (failed && !sent)
        throw new Error(
          `Courriers prêts, mais l’e-mail n’est pas parti : ${mine.find((x) => x.erreur)?.erreur ?? ""}`,
        );
    }, renvoyer
      ? "E-mail renvoyé."
      : decision === "admis"
        ? "Admissions enregistrées : les lettres d’acceptation sont dans l’espace des candidats."
        : "Réponses enregistrées : les courriers sont dans l’espace des candidats.");
  }

  return (
    <section className="panel admissions">
      <h2 className="with-help">
        Décisions et courriers aux candidats
        <Help text="Cochez les candidats retenus par le jury, puis « Admettre » : ils reçoivent un e-mail de félicitations et leur lettre d’acceptation (PDF) dans leur espace. Cochez ensuite les autres, puis « Ne pas retenir » : ils reçoivent une réponse courtoise, sans aucune note. Rien n’est coché automatiquement : la note sert seulement à classer la liste." />
      </h2>
      <Feedback {...a} />
      <Loading {...r} />
      {r.data && !r.data.emailConfigure && (
        <p className="notice">
          L’envoi d’e-mails n’est pas configuré sur ce serveur : les lettres
          restent téléchargeables par les candidats, mais aucun e-mail ne part.
        </p>
      )}
      {!!r.data?.items.length && (
        <div className="table-scroll">
          <table className="results-table">
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Décision</th>
                <th>Courrier</th>
                <th>E-mail</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {r.data.items.map((x) => {
                const s = SENT[x.envoi] ?? SENT.a_traiter;
                return (
                  <tr key={x.id}>
                    <td>
                      <strong>{x.candidat}</strong>
                      <small>
                        {x.candidat_code} · {x.email}
                      </small>
                    </td>
                    <td>
                      <Badge tone={x.decision === "admis" ? "ok" : "wait"}>
                        {x.decision === "admis" ? "Admis(e)" : "Non retenu(e)"}
                      </Badge>
                    </td>
                    <td>
                      <a
                        className="file-link"
                        href={`/api/v1/admissions/${x.id}/lettre`}
                      >
                        {x.decision === "admis"
                          ? "Lettre d’acceptation"
                          : "Courrier de réponse"}
                      </a>
                      <small>{x.reference}</small>
                    </td>
                    <td>
                      <Badge tone={s.tone}>{s.label}</Badge>
                      <small>
                        {x.envoye_le
                          ? "le " + dateTime(x.envoye_le)
                          : x.erreur || ""}
                      </small>
                    </td>
                    <td>
                      {x.envoi === "echec" && (
                        <button
                          className="secondary"
                          disabled={a.busy}
                          onClick={() =>
                            void admit([x.candidature_id], x.decision, true)
                          }
                        >
                          Renvoyer l’e-mail
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {r.data && open.length > 0 && (
        <>
          <h3 className="admission-sub">
            Candidats sans décision ({open.length})
          </h3>
          <div className="actions bulk-actions">
            <label className="inline-field">
              Cocher les
              <input
                type="number"
                min={1}
                max={open.length}
                value={top}
                onChange={(e) => setTop(Math.max(1, Number(e.target.value) || 1))}
              />
              premiers
            </label>
            <button
              className="secondary"
              onClick={() =>
                setPicked(
                  new Set(
                    open
                      .filter((x) => x.note !== null)
                      .slice(0, top)
                      .map((x) => x.candidature_id),
                  ),
                )
              }
            >
              Cocher
            </button>
            <button
              className="text-button"
              onClick={() =>
                setPicked(new Set(open.map((x) => x.candidature_id)))
              }
            >
              Tout cocher
            </button>
            {picked.size > 0 && (
              <button className="text-button" onClick={() => setPicked(new Set())}>
                Tout décocher
              </button>
            )}
          </div>
          <div className="admission-list">
            {open.map((x) => (
              <label key={x.candidature_id} className="admission-row">
                <input
                  type="checkbox"
                  checked={picked.has(x.candidature_id)}
                  onChange={() => toggle(x.candidature_id)}
                />
                <span>
                  <strong>{x.candidat}</strong>
                  <small>{x.candidat_code}</small>
                </span>
                <span className="admission-grade">
                  {x.note === null ? (
                    <Badge tone="wait">Note en attente</Badge>
                  ) : (
                    grade(x.note, 2) + " /20"
                  )}
                </span>
              </label>
            ))}
          </div>
          <div className="actions decision-actions">
            <button
              className="primary"
              disabled={a.busy || picked.size === 0}
              onClick={() => void admit([...picked], "admis")}
            >
              {a.busy
                ? "Envoi en cours…"
                : `Admettre et envoyer les lettres (${picked.size})`}
            </button>
            <button
              className="secondary"
              disabled={a.busy || picked.size === 0}
              onClick={() => void admit([...picked], "non_admis")}
            >
              Ne pas retenir et envoyer la réponse ({picked.size})
            </button>
          </div>
        </>
      )}
      {r.data && !rows.length && (
        <p className="muted">Aucun candidat inscrit à cette session.</p>
      )}
    </section>
  );
}
