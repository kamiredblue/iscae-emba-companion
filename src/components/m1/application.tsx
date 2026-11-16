"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { statusLabels, type Application } from "@/lib/m1-types";
import { api } from "./api";
import { QuestionField, displayValue } from "./questions";
import { AssistantPanel } from "./assistant-panel";

export function ApplicationWorkspace({
  id,
  mode = "form",
  coordination = false,
}: {
  id: string;
  mode?: "form" | "assistant";
  coordination?: boolean;
}) {
  const [data, setData] = useState<Application | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [tab, setTab] = useState("Identité");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState("en_verification");
  const [motif, setMotif] = useState("");
  const [deadline, setDeadline] = useState("");
  const depositAttempt = useRef<{ revision: number; key: string } | null>(null);
  const load = useCallback(async () => {
    const d = await api<Application>(`candidatures/${id}`);
    setData(d);
    setDraft(d.answers);
    setConfirmed(false);
  }, [id]);
  useEffect(() => {
    const abort = new AbortController();
    setData(null);
    api<Application>(`candidatures/${id}`, { signal: abort.signal })
      .then((d) => {
        setData(d);
        setDraft(d.answers);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      });
    return () => abort.abort();
  }, [id]);
  const dirty =
    !!data && JSON.stringify(draft) !== JSON.stringify(data.answers);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function work(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      await load();
      setNotice(success);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return (
      <>
        <h1>Dossier de candidature</h1>
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : (
          <p role="status">Chargement du dossier…</p>
        )}
        <Link href={coordination ? "/coordination" : "/espace"}>
          Retour à la liste
        </Link>
      </>
    );
  const dossier = data;
  const writable = data.editable && !coordination;
  const sections = [
    ...new Set(data.questions.map((q) => q.rubrique)),
    "Pièces",
    "Récapitulatif",
  ];
  const base = coordination ? `/coordination/${id}` : `/candidatures/${id}`;
  const selectedStatus =
    data.statut === "soumis"
      ? "en_verification"
      : status === "en_verification"
        ? "recevable"
        : status;
  const save = () =>
    work(async () => {
      const answers = { ...draft };
      for (const q of data.questions)
        if (q.type === "groupe" && typeof answers[q.code] === "string")
          answers[q.code] = JSON.parse(answers[q.code] as string);
      await api(`candidatures/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ revision: data.revision, answers }),
      });
    }, "Réponses enregistrées en base.");
  return (
    <>
      <Link
        className="back-link"
        href={coordination ? "/coordination" : "/espace"}
      >
        ← {coordination ? "Candidatures" : "Mon espace"}
      </Link>
      <div className="page-title">
        <div>
          <p className="eyebrow">
            {data.campagne} · FORMULAIRE V{data.numero_version}
          </p>
          <h1>
            {coordination ? data.candidate_name : "Mon dossier de candidature"}
          </h1>
          <p className="muted">
            {data.code_candidat} · Révision {data.revision}
            {coordination ? " · " + data.candidate_email : ""}
          </p>
        </div>
        <span className="badge">{statusLabels[data.statut]}</span>
      </div>
      {error && (
        <div className="error" role="alert">
          {error}{" "}
          <button
            className="text-button"
            onClick={() => {
              if (
                !dirty ||
                window.confirm(
                  "Recharger et abandonner les modifications non enregistrées ?",
                )
              ) {
                setError("");
                void load().catch((e) => setError(e.message));
              }
            }}
          >
            Recharger le dossier
          </button>
        </div>
      )}
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {dirty && (
        <p className="notice">
          Vous avez des modifications non enregistrées. Enregistrez-les avant de
          changer de mode.
        </p>
      )}
      {data.complements
        .filter((c) => c.etat === "ouvert")
        .map((c) => (
          <section className="notice" key={c.id}>
            <h2>Complément demandé</h2>
            <p>{c.demande}</p>
            <p>
              À transmettre avant le{" "}
              {new Date(c.echeance!).toLocaleString("fr-FR")}. Complétez le
              formulaire ou les pièces, puis confirmez le dépôt du complément
              dans le récapitulatif.
            </p>
          </section>
        ))}
      {!writable && !coordination && (
        <p className="notice">
          {data.depose_le
            ? "Dossier déposé le " +
              new Date(data.depose_le).toLocaleString("fr-FR") +
              ". "
            : ""}
          Ce dossier est en lecture seule.
        </p>
      )}
      {!coordination && (
        <nav className="mode-nav" aria-label="Mode de candidature">
          <Link href={base} aria-current={mode === "form" ? "page" : undefined}>
            Formulaire classique
          </Link>
          <Link
            href={base + "/assistant"}
            aria-current={mode === "assistant" ? "page" : undefined}
            onClick={(e) => {
              if (
                dirty &&
                !window.confirm("Quitter les modifications non enregistrées ?")
              )
                e.preventDefault();
            }}
          >
            Assistant simulé
          </Link>
          <button onClick={() => setTab("Récapitulatif")}>
            Vérifier avant dépôt
          </button>
        </nav>
      )}
      {mode === "assistant" && tab !== "Récapitulatif" ? (
        <AssistantPanel application={dossier} onSaved={load} />
      ) : (
        <>
          <nav className="form-tabs" aria-label="Rubriques du dossier">
            {sections.map((s) => (
              <button
                key={s}
                aria-current={s === tab ? "step" : undefined}
                onClick={() => setTab(s)}
              >
                {s}
              </button>
            ))}
          </nav>
          <section className="panel">
            <div className="section-title">
              <h2>{tab}</h2>
              <span className="small muted">
                {writable ? "* Obligatoire au dépôt" : "Consultation"}
              </span>
            </div>
            {tab === "Pièces" ? (
              <div className="card-list">
                {data.categories.map((c) => {
                  const p = data.pieces.find(
                    (p) => p.categorie_version_id === c.id,
                  );
                  return (
                    <article className="piece-card" key={c.id}>
                      <div>
                        <h3>
                          {c.libelle}
                          {c.obligatoire ? " *" : ""}
                        </h3>
                        <p className="small muted">
                          PDF, PNG, JPEG · {Math.round(c.max_octets / 1048576)}{" "}
                          Mo maximum · un fichier courant
                        </p>
                        {p ? (
                          <p>
                            <a
                              className="file-link"
                              href={`/api/v1/pieces/${p.id}/contenu`}
                            >
                              {p.nom_original}
                            </a>{" "}
                            <span className="badge">
                              {p.etat_verification === "conforme"
                                ? "Conforme"
                                : p.etat_verification === "a_remplacer"
                                  ? "À remplacer"
                                  : "À vérifier"}
                            </span>
                          </p>
                        ) : (
                          <p className="muted">À joindre</p>
                        )}
                        {p?.commentaire && <p>{p.commentaire}</p>}
                      </div>
                      {writable && (
                        <label className="upload-label">
                          {p ? "Remplacer le fichier" : "Joindre un fichier"}
                          <input
                            type="file"
                            aria-label={
                              (p ? "Remplacer " : "Joindre ") + c.libelle
                            }
                            disabled={busy || dirty}
                            accept={c.formats.join(",")}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (!file) return;
                              if (file.size > c.max_octets) {
                                setError(
                                  "Fichier trop volumineux (5 Mo maximum).",
                                );
                                return;
                              }
                              void work(async () => {
                                const form = new FormData();
                                form.set("revision", String(dossier.revision));
                                form.set("categorieId", c.id);
                                form.set("fichier", file);
                                await api(`candidatures/${id}/pieces`, {
                                  method: "POST",
                                  body: form,
                                });
                              }, "Pièce enregistrée dans le stockage privé.");
                            }}
                          />
                        </label>
                      )}
                      {coordination &&
                        p &&
                        data.statut === "en_verification" && (
                          <div className="actions">
                            <button
                              className="secondary"
                              disabled={busy}
                              onClick={() =>
                                void work(
                                  () =>
                                    api(`pieces/${p.id}/verification`, {
                                      method: "PATCH",
                                      body: JSON.stringify({
                                        etat: "conforme",
                                      }),
                                    }),
                                  "Vérification enregistrée.",
                                )
                              }
                            >
                              Marquer conforme
                            </button>
                            <button
                              className="secondary"
                              disabled={busy}
                              onClick={() =>
                                void work(
                                  () =>
                                    api(`pieces/${p.id}/verification`, {
                                      method: "PATCH",
                                      body: JSON.stringify({
                                        etat: "a_remplacer",
                                        commentaire:
                                          "Merci de joindre une copie lisible.",
                                      }),
                                    }),
                                  "Vérification enregistrée.",
                                )
                              }
                            >
                              À remplacer
                            </button>
                          </div>
                        )}
                    </article>
                  );
                })}
              </div>
            ) : tab === "Récapitulatif" ? (
              <>
                <p className="muted">
                  Ce récapitulatif présente les valeurs enregistrées en base.
                </p>
                <dl className="answers-list">
                  {data.questions.map((q) => (
                    <div key={q.id}>
                      <dt>
                        {q.libelle}
                        {q.obligatoire ? " *" : ""}
                      </dt>
                      <dd>{displayValue(data.answers[q.code])}</dd>
                    </div>
                  ))}
                </dl>
                <h3>Pièces enregistrées</h3>
                <ul>
                  {data.categories
                    .filter((c) => c.obligatoire)
                    .map((c) => (
                      <li key={c.id}>
                        {c.libelle} :{" "}
                        {data.pieces.some(
                          (p) => p.categorie_version_id === c.id,
                        )
                          ? "jointe"
                          : "manquante"}
                      </li>
                    ))}
                </ul>
                {writable && (
                  <div className="submit-block">
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={(e) => setConfirmed(e.target.checked)}
                        disabled={busy || dirty}
                      />
                      J’ai relu les réponses et les pièces. Je confirme
                      explicitement le dépôt{" "}
                      {data.statut === "incomplet"
                        ? "de ce complément"
                        : "de ma candidature"}
                      .
                    </label>
                    <button
                      className="primary"
                      disabled={!confirmed || busy || dirty}
                      onClick={() =>
                        void work(() => {
                          if (
                            depositAttempt.current?.revision !== data.revision
                          )
                            depositAttempt.current = {
                              revision: data.revision,
                              key: crypto.randomUUID(),
                            };
                          return api(`candidatures/${id}/depot`, {
                            method: "POST",
                            headers: {
                              "Idempotency-Key": depositAttempt.current!.key,
                            },
                            body: JSON.stringify({
                              revision: data.revision,
                              confirmed: true,
                            }),
                          });
                        }, "Dépôt enregistré. Votre dossier est disponible pour la coordination.")
                      }
                    >
                      Confirmer le dépôt
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void save();
                }}
                noValidate
              >
                <div className="question-grid">
                  {data.questions
                    .filter((q) => q.rubrique === tab)
                    .map((q) => (
                      <QuestionField
                        key={q.id}
                        question={q}
                        value={draft[q.code]}
                        disabled={!writable || busy}
                        onChange={(v) =>
                          setDraft((current) => ({ ...current, [q.code]: v }))
                        }
                      />
                    ))}
                </div>
                {writable && (
                  <div className="save-bar">
                    <p className="small muted">
                      Un brouillon partiel peut être enregistré.
                    </p>
                    <button className="primary" disabled={busy || !dirty}>
                      Enregistrer le brouillon
                    </button>
                  </div>
                )}
              </form>
            )}
          </section>
        </>
      )}
      {coordination && (
        <section className="panel">
          <h2>Instruction du dossier</h2>
          {["soumis", "en_verification"].includes(data.statut) ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void work(
                  () =>
                    api(`candidatures/${id}/statut`, {
                      method: "PATCH",
                      body: JSON.stringify({
                        revision: data.revision,
                        statut: selectedStatus,
                        motif,
                        ...(status === "incomplet" && deadline
                          ? { echeance: new Date(deadline).toISOString() }
                          : {}),
                      }),
                    }),
                  "Changement de statut enregistré et historisé.",
                );
              }}
            >
              <div className="question-grid">
                <label>
                  Nouveau statut
                  <select
                    value={selectedStatus}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {data.statut === "soumis" ? (
                      <option value="en_verification">En vérification</option>
                    ) : (
                      <>
                        <option value="recevable">Recevable</option>
                        <option value="non_recevable">Non recevable</option>
                        <option value="incomplet">
                          Demander un complément
                        </option>
                      </>
                    )}
                  </select>
                </label>
                <label>
                  Motif / demande
                  <textarea
                    value={motif}
                    onChange={(e) => setMotif(e.target.value)}
                    maxLength={2000}
                    required={data.statut !== "soumis"}
                  />
                </label>
                {status === "incomplet" && (
                  <label>
                    Échéance du complément
                    <input
                      type="datetime-local"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      required
                    />
                  </label>
                )}
              </div>
              <button className="primary" disabled={busy}>
                Enregistrer le statut
              </button>
              <p className="small muted">
                La recevabilité relève de la coordination ; aucun seuil
                automatique d’admission n’est appliqué.
              </p>
            </form>
          ) : (
            <p className="muted">
              {data.statut === "incomplet"
                ? "En attente du complément candidat."
                : "Décision enregistrée. Les réouvertures restent à valider avec l’ISCAE."}
            </p>
          )}
        </section>
      )}
      <section className="panel">
        <h2>Historique du dossier</h2>
        <ol className="timeline">
          {data.history.map((h) => (
            <li key={h.id}>
              <span>{statusLabels[h.nouveau]}</span>
              <time>{new Date(h.date_action).toLocaleString("fr-FR")}</time>
              {h.motif && <p>{h.motif}</p>}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
