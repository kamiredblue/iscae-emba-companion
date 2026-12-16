"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  statusLabels,
  type Application,
  type Category,
  type Piece,
} from "@/lib/m1-types";
import { api } from "./api";
import { QuestionField } from "./questions";
import { Recap } from "./recap";
import { alertsOf, isEmptyAnswer } from "@/lib/dossier";
import { Avatar } from "./avatar";
import { AssistantPanel } from "./assistant-panel";
import { PieceUpload } from "./piece-upload";
import { EitherField } from "./either-field";
import { Field, Help } from "../m2/common";
import { FRAIS_DOSSIER, RIB_ISCAE } from "@/lib/frais";

const RECAP = "Récapitulatif";
/** « Récapitulatif » → « recapitulatif » : onglet dans l’adresse (#recapitulatif). */
const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

/** Ce que contient chaque pièce, en mots simples. */
const pieceHelp: Record<string, string> = {
  diplome: "Une copie lisible de votre dernier diplôme.",
  cv: "Votre CV à jour (parcours, postes, formations).",
  cin: "Une copie recto verso de votre carte d’identité.",
  identite:
    "Une copie lisible de la pièce indiquée dans le dossier : CIN recto verso, page d’identité du passeport ou carte de séjour.",
  travail:
    "Vos attestations de travail : celle de votre employeur actuel et, si vous le souhaitez, celles de vos employeurs précédents. Ajoutez autant de fichiers que nécessaire.",
  photo: "Une photo d’identité récente.",
  motivation:
    "Votre lettre de motivation en PDF. Obligatoire si vous n’écrivez pas votre motivation dans la rubrique « Projet » : l’un des deux suffit.",
  paiement:
    "Le reçu de virement ou de versement des frais de dossier de 1 000 DH (non remboursables). Le RIB de l’ISCAE est dans l’encadré « Frais de dossier » ci-dessus.",
  recommandations:
    "Vos lettres de recommandation, réunies dans un seul fichier PDF.",
  equivalence: "Uniquement si votre diplôme vient de l’étranger.",
  langue: "Facultatif : votre résultat TOEFL ou GMAT.",
};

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
  // Onglet ouvert depuis le récapitulatif : un bouton permet d’y revenir.
  const [fromRecap, setFromRecap] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState("en_verification");
  const [motif, setMotif] = useState("");
  // Date limite proposée pour un complément : dans 14 jours (modifiable, facultative).
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const depositAttempt = useRef<{ revision: number; key: string } | null>(null);
  const load = useCallback(async () => {
    const d = await api<Application>(`candidatures/${id}`);
    setData(d);
    setDraft(d.answers);
    setConfirmed(false);
  }, [id]);
  /** Relit le dossier sans toucher aux réponses en cours de saisie (après une pièce). */
  const refresh = useCallback(async () => {
    const d = await api<Application>(`candidatures/${id}`);
    setData(d);
    setConfirmed(false);
  }, [id]);
  // L’onglet suit l’historique du navigateur : « Retour » ramène à l’onglet précédent
  // (par exemple au récapitulatif), pas à la page d’avant.
  const tabNames = data
    ? [...new Set(data.questions.map((q) => q.rubrique)), "Pièces", RECAP]
    : null;
  const tabKey = tabNames?.join("|") ?? "";
  useEffect(() => {
    if (!tabKey) return;
    const names = tabKey.split("|");
    const sync = () => {
      const wanted = window.location.hash.slice(1);
      setTab(names.find((n) => slug(n) === wanted) ?? names[0]);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [tabKey]);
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
  // Une rubrique répétable vide équivaut à une réponse absente.
  const comparable = (answers: Record<string, unknown>) =>
    JSON.stringify(
      Object.fromEntries(
        Object.entries(answers).filter(
          ([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0),
        ),
      ),
    );
  const dirty = !!data && comparable(draft) !== comparable(data.answers);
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
    }, "Réponses enregistrées.");
  /** Enregistre seulement les réponses d’une rubrique (modification depuis le récapitulatif). */
  async function saveSection(codes: string[]) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const answers = Object.fromEntries(
        codes.filter((c) => c in draft).map((c) => [c, draft[c]]),
      );
      await api(`candidatures/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ revision: dossier.revision, answers }),
      });
      const d = await api<Application>(`candidatures/${id}`);
      setData(d);
      // Les autres rubriques gardent leurs modifications en cours.
      setDraft((current) => ({
        ...current,
        ...Object.fromEntries(codes.map((c) => [c, d.answers[c]])),
      }));
      setConfirmed(false);
      setNotice("Modification enregistrée.");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  /** Change d’onglet en ajoutant une étape à l’historique du navigateur. */
  const goTab = (next: string) => {
    setFromRecap((was) => (next === RECAP ? false : tab === RECAP ? true : was));
    setTab(next);
    const hash = "#" + slug(next);
    if (window.location.hash !== hash)
      window.history.pushState(window.history.state, "", hash);
  };
  const showRecap = () => {
    goTab(RECAP);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const piecesOf = (c: Category) =>
    data.pieces.filter((p) => p.categorie_version_id === c.id);
  /** Envoie une pièce sans effacer les réponses en cours de saisie. */
  async function uploadPiece(c: Category, file: File) {
    const form = new FormData();
    form.set("revision", String(dossier.revision));
    form.set("categorieId", c.id);
    form.set("fichier", file);
    await api(`candidatures/${id}/pieces`, { method: "POST", body: form });
    setError("");
    await refresh();
    setNotice("Pièce « " + c.libelle + " » enregistrée.");
  }
  async function withdrawPiece(p: Piece) {
    await api(`pieces/${p.id}/retrait`, {
      method: "POST",
      body: JSON.stringify({ revision: dossier.revision }),
    });
    setError("");
    await refresh();
    setNotice("Fichier « " + p.nom_original + " » retiré du dossier.");
  }
  // Pièce qui peut remplacer une réponse (lettre de motivation au lieu du texte).
  const eitherCodes = new Set(
    data.questions.flatMap((q) => (q.options?.ouPiece ? [q.options.ouPiece] : [])),
  );
  const alerts = alertsOf(data.questions, data.answers);
  return (
    <>
      <Link
        className="back-link"
        href={coordination ? "/coordination" : "/espace"}
      >
        ← {coordination ? "Candidatures" : "Mon espace"}
      </Link>
      <div className="page-title">
        <div className="title-with-avatar">
          <Avatar
            name={data.candidate_name}
            src={
              data.candidate_photo
                ? `/api/v1/candidatures/${id}/photo?v=${data.candidate_photo}`
                : null
            }
            size={64}
          />
          <div>
            <p className="eyebrow">{data.campagne}</p>
            <h1>
              {coordination
                ? data.candidate_name
                : "Mon dossier de candidature"}
            </h1>
            <p className="muted">
              Identifiant candidat : {data.code_candidat}
              {coordination ? " · " + data.candidate_email : ""}
            </p>
          </div>
        </div>
        <div className="title-actions">
          <span className="badge">{statusLabels[data.statut]}</span>
          {coordination && (
            <a
              className="primary"
              href={`/api/v1/documents/candidatures/${id}/zip`}
              title="Fiche candidat, pièces justificatives, convocations et courriers dans une seule archive ZIP"
            >
              Télécharger tous les documents (ZIP)
            </a>
          )}
        </div>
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
          Vous avez des modifications non enregistrées : pensez à les
          enregistrer avant de quitter la page ou de déposer le dossier.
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
      {writable && (
        <section className="fill-ways" aria-label="Deux façons de remplir votre dossier">
          <div className="fill-ways-head">
            <span className="fill-ways-badge">2 façons de remplir</span>
            <p>
              <strong>Le plus simple : l’assistant.</strong> Les deux
              remplissent le même dossier : passez de l’une à l’autre quand vous
              voulez, rien n’est perdu.
            </p>
          </div>
          <div className="fill-ways-options">
            <Link
              href={base + "/assistant"}
              className="fill-way"
              aria-current={mode === "assistant" ? "page" : undefined}
              onClick={(e) => {
                if (
                  dirty &&
                  !window.confirm("Quitter les modifications non enregistrées ?")
                )
                  e.preventDefault();
              }}
            >
              <span className="fill-way-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" />
                  <path d="M9 11h.01M12 11h.01M15 11h.01" />
                </svg>
              </span>
              <span className="fill-way-text">
                <strong>
                  La conversation avec l’assistant{" "}
                  <span className="fill-way-tag">Recommandé</span>
                </strong>
                <small>Il lit votre CV et vous pose les questions qui manquent.</small>
              </span>
              <em className={mode === "assistant" ? "here" : "go"}>
                {mode === "assistant" ? "Vous êtes ici" : "Essayer"}
              </em>
            </Link>
            <span className="fill-ways-or" aria-hidden="true">
              ou
            </span>
            <Link
              href={base}
              className="fill-way"
              aria-current={mode === "form" ? "page" : undefined}
            >
              <span className="fill-way-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="3" width="16" height="18" rx="2.5" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
              </span>
              <span className="fill-way-text">
                <strong>Le formulaire</strong>
                <small>Rubrique par rubrique, à votre rythme.</small>
              </span>
              <em className={mode === "form" ? "here" : "go"}>
                {mode === "form" ? "Vous êtes ici" : "Ouvrir"}
              </em>
            </Link>
          </div>
          <button
            type="button"
            className="fill-ways-submit"
            aria-current={tab === "Récapitulatif" ? "step" : undefined}
            onClick={showRecap}
          >
            Vérifier et déposer →
          </button>
        </section>
      )}
      {!coordination && !writable && (
        <nav className="mode-nav" aria-label="Mode de candidature">
          <Link href={base} aria-current={mode === "form" ? "page" : undefined}>
            Remplir le formulaire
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
            Remplir avec l’assistant
          </Link>
          <button onClick={showRecap}>Vérifier et déposer</button>
        </nav>
      )}
      {mode === "assistant" && ![RECAP, "Pièces"].includes(tab) ? (
        <AssistantPanel
          application={dossier}
          onSaved={load}
          onRecap={showRecap}
        />
      ) : (
        <>
          {mode === "assistant" ? (
            <div className="back-to-chat">
              {tab !== RECAP && (
                <button type="button" className="primary small-button" onClick={showRecap}>
                  ← Retour au récapitulatif
                </button>
              )}
              <button
                type="button"
                className="secondary small-button"
                onClick={() => goTab(sections[0])}
              >
                {tab === RECAP ? "← Revenir à la conversation" : "Revenir à la conversation"}
              </button>
            </div>
          ) : (
            <nav className="form-tabs" aria-label="Rubriques du dossier">
              {sections.map((s) => (
                <button
                  key={s}
                  aria-current={s === tab ? "step" : undefined}
                  onClick={() => goTab(s)}
                >
                  {s}
                </button>
              ))}
            </nav>
          )}
          {mode === "form" && fromRecap && tab !== RECAP && (
            <div className="back-to-chat">
              <button type="button" className="primary small-button" onClick={showRecap}>
                ← Retour au récapitulatif
              </button>
            </div>
          )}
          <section className="panel">
            <div className="section-title">
              <h2>{tab}</h2>
              <span className="small muted">
                {writable ? "* = obligatoire pour déposer" : "Lecture seule"}
              </span>
            </div>
            {tab === "Pièces" ? (
              <div className="card-list">
                {!coordination &&
                  data.categories.some((c) => c.code === "paiement") && (
                    <aside className="fee-box" aria-label="Frais de dossier">
                      <div>
                        <h3 className="with-help">
                          Frais de dossier : {FRAIS_DOSSIER}
                          <Help text="Les frais de dossier sont dus pour chaque candidature et ne sont pas remboursables, quelle que soit la décision. Faites le virement ou le versement sur le compte de l’ISCAE ci-dessous, puis joignez le reçu dans « Justificatif de paiement »." />
                        </h3>
                        <p className="small muted">
                          Non remboursables. Payez par virement ou versement
                          bancaire, puis joignez le reçu ci-dessous : sans
                          justificatif de paiement, le dossier ne peut pas être
                          déposé.
                        </p>
                        <dl className="rib">
                          <dt>RIB</dt>
                          <dd className="rib-number">{RIB_ISCAE.numero}</dd>
                          <dt>Titulaire</dt>
                          <dd>{RIB_ISCAE.titulaire}</dd>
                          <dt>Banque</dt>
                          <dd>
                            {RIB_ISCAE.banque} · {RIB_ISCAE.agence}
                          </dd>
                        </dl>
                      </div>
                      <a
                        className="secondary"
                        href={RIB_ISCAE.attestation}
                        target="_blank"
                        rel="noopener"
                      >
                        Télécharger le RIB (PDF)
                      </a>
                    </aside>
                  )}
                {data.categories.map((c) => {
                  const files = piecesOf(c);
                  // Lettre de motivation : obligatoire seulement sans motivation écrite.
                  const either = eitherCodes.has(c.code)
                    ? data.questions.find((q) => q.options?.ouPiece === c.code)
                    : undefined;
                  const writtenInstead =
                    !!either && !isEmptyAnswer(data.answers[either.code]);
                  return (
                    <article className="piece-card" key={c.id}>
                      <div>
                        <h3 className="with-help">
                          {c.libelle.replace(/\s*\(PDF, si vous ne l’écrivez pas\)/, "")}
                          {c.obligatoire ? " *" : either && !writtenInstead ? " *" : ""}
                          <Help
                            text={
                              (pieceHelp[c.code]
                                ? pieceHelp[c.code] + " "
                                : "") +
                              "Format PDF, PNG ou JPEG, " +
                              Math.round(c.max_octets / 1048576) +
                              (c.multiple
                                ? " Mo maximum par fichier. Vous pouvez joindre plusieurs fichiers."
                                : " Mo maximum. Un nouveau fichier remplace le précédent.")
                            }
                          />
                        </h3>
                        {either ? (
                          <p className="small muted">
                            {writtenInstead
                              ? "Pas nécessaire : votre motivation est écrite dans la rubrique « " +
                                either.rubrique +
                                " »."
                              : "Obligatoire si vous n’écrivez pas votre motivation dans la rubrique « " +
                                either.rubrique +
                                " » : l’un des deux suffit."}
                          </p>
                        ) : (
                          pieceHelp[c.code] && (
                            <p className="small muted">{pieceHelp[c.code]}</p>
                          )
                        )}
                        {files
                          .filter((p) => p.commentaire)
                          .map((p) => (
                            <p className="pu-comment" key={p.id}>
                              {files.length > 1 ? p.nom_original + " : " : ""}
                              {p.commentaire}
                            </p>
                          ))}
                      </div>
                      <PieceUpload
                        category={c}
                        pieces={files}
                        writable={writable}
                        blocked={busy ? "Patientez un instant…" : undefined}
                        onUpload={(file) => uploadPiece(c, file)}
                        onWithdraw={withdrawPiece}
                      />
                      {coordination &&
                        data.statut === "en_verification" &&
                        files.map((p) => (
                          <div className="actions" key={p.id}>
                            {files.length > 1 && (
                              <span className="small muted">{p.nom_original}</span>
                            )}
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
                              Pièce correcte ✓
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
                              Pièce à remplacer
                            </button>
                            <Help text="« Pièce correcte » : le document est lisible et conforme. « Pièce à remplacer » : le candidat verra qu’il doit envoyer un nouveau fichier." />
                          </div>
                        ))}
                    </article>
                  );
                })}
              </div>
            ) : tab === "Récapitulatif" ? (
              <>
                <p className="muted">
                  {writable
                    ? "Voici votre dossier tel qu’il est enregistré. Une information est fausse ? Cliquez sur « Modifier » dans la rubrique concernée, puis confirmez le dépôt en bas de page."
                    : "Voici les réponses et pièces enregistrées dans le dossier."}
                </p>
                <Recap
                  data={data}
                  draft={draft}
                  setDraft={setDraft}
                  editable={writable}
                  busy={busy}
                  onSaveSection={saveSection}
                  onPieces={() => goTab("Pièces")}
                  onUpload={uploadPiece}
                  onWithdraw={withdrawPiece}
                />
                {writable && (
                  <div className="submit-block">
                    {alerts.map((a) => (
                      <p className="submit-alert" key={a.code}>
                        <strong>Avant de déposer :</strong> {a.message}
                      </p>
                    ))}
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
                        }, "Dossier déposé ! La coordination va maintenant le vérifier.")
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
                    .map((q) => {
                      const set = (v: unknown) =>
                        setDraft((current) => ({ ...current, [q.code]: v }));
                      const category = q.options?.ouPiece
                        ? data.categories.find((c) => c.code === q.options.ouPiece)
                        : undefined;
                      // Motivation écrite OU lettre jointe : le candidat choisit.
                      return q.options?.ouPiece ? (
                        <EitherField
                          key={q.id}
                          question={q}
                          value={draft[q.code]}
                          answers={draft}
                          category={category}
                          pieces={category ? piecesOf(category) : []}
                          writable={writable}
                          disabled={!writable || busy}
                          onChange={set}
                          onUpload={(file) => uploadPiece(category!, file)}
                          onWithdraw={withdrawPiece}
                        />
                      ) : (
                        <QuestionField
                          key={q.id}
                          question={q}
                          value={draft[q.code]}
                          answers={draft}
                          disabled={!writable || busy}
                          onChange={set}
                        />
                      );
                    })}
                </div>
                {writable && (
                  <div className="save-bar">
                    <p className="small muted">
                      Vous pouvez enregistrer à tout moment, même si tout n’est
                      pas encore rempli.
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
          <h2 className="with-help">
            Décision sur le dossier
            <Help text="Vérifiez les réponses et les pièces ci-dessus, puis enregistrez votre décision. Le candidat voit le nouveau statut dans son espace." />
          </h2>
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
                  "Décision enregistrée.",
                );
              }}
            >
              {data.statut === "soumis" && (
                <p className="muted">
                  Première étape : prenez le dossier en charge pour commencer sa
                  vérification.
                </p>
              )}
              <div className="question-grid">
                <Field
                  label="Décision"
                  help="Prendre en charge : vous commencez la vérification. Accepter : le dossier est recevable, le candidat est présélectionné ; vous lui enverrez la lettre de présélection depuis « Concours » (étape 1). Refuser : le dossier n’est pas recevable. Complément : le candidat doit ajouter ou corriger quelque chose."
                >
                  <select
                    value={selectedStatus}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {data.statut === "soumis" ? (
                      <option value="en_verification">
                        Prendre en charge le dossier
                      </option>
                    ) : (
                      <>
                        <option value="recevable">
                          Accepter le dossier (recevable)
                        </option>
                        <option value="non_recevable">
                          Refuser le dossier (non recevable)
                        </option>
                        <option value="incomplet">
                          Demander un complément au candidat
                        </option>
                      </>
                    )}
                  </select>
                </Field>
                <Field
                  label="Message (facultatif)"
                  help={
                    status === "incomplet"
                      ? "Facultatif : écrivez ce que le candidat doit ajouter ou corriger. Sans message, il reçoit une demande générale de compléter son dossier."
                      : "Facultatif : quelques mots pour expliquer la décision. Ils sont gardés dans l’historique du dossier."
                  }
                >
                  <textarea
                    value={motif}
                    onChange={(e) => setMotif(e.target.value)}
                    maxLength={2000}
                    rows={3}
                  />
                </Field>
                {status === "incomplet" && (
                  <Field
                    label="Date limite pour le complément"
                    help="Le candidat pourra modifier son dossier jusqu’à cette date et cette heure. Proposée à 14 jours ; laissez vide pour garder ce délai."
                  >
                    <input
                      type="datetime-local"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </Field>
                )}
              </div>
              <button className="primary" disabled={busy}>
                {data.statut === "soumis"
                  ? "Prendre en charge"
                  : "Enregistrer la décision"}
              </button>
              <p className="small muted">
                C’est vous qui décidez : le site n’applique aucun critère
                automatique d’admission.
              </p>
            </form>
          ) : (
            <p className="muted">
              {data.statut === "incomplet"
                ? "En attente du complément du candidat."
                : data.statut === "recevable"
                  ? "Dossier accepté : il peut maintenant être inscrit au concours (menu « Concours », étape 1 : lettre de présélection)."
                  : "Décision enregistrée. La réouverture d’un dossier après décision reste à définir avec l’ISCAE."}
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
