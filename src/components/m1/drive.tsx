"use client";
import Link from "next/link";
import { useState } from "react";
import { useActor } from "./shell";
import { Badge, Help, Loading, useResource } from "../m2/common";

/**
 * « Documents » de la Coordination Concours : un répertoire qui se parcourt
 * comme un drive (sessions → candidats → fichiers), lu dans la base de données.
 * Chaque niveau se télécharge en une archive ZIP.
 */
type Year = {
  id: string;
  annee: string | null;
  libelle: string;
  ouverte: boolean;
  candidats: number;
  fichiers: number;
  octets: number;
};
type Person = {
  id: string;
  name: string;
  code: string;
  statut: string;
  statut_libelle: string;
  fichiers: number;
  octets: number;
  convocations: number;
  decision: string | null;
};
type FileRow = {
  id: string;
  nom_original?: string;
  mime?: string;
  octets?: number;
  depose_le?: string;
  etat_verification?: string;
  categorie?: string;
  numero?: number;
  generee_le?: string;
  epreuve?: string;
  type?: string;
  reference?: string;
  decision?: string;
  decide_le?: string;
};
type Folder = { code: string; titre: string; fichiers: FileRow[] };

const PATHS = {
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4",
  image: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 16l5-5 4 4 2-2 5 5M15.5 8.5h.01",
};
function DriveIcon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      className={"drive-svg drive-svg-" + name}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export const size = (n: number) =>
  n < 1024
    ? n + " o"
    : n < 1048576
      ? Math.round(n / 1024) + " Ko"
      : (n / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) +
        " Mo";
const day = (v?: string) =>
  v ? new Date(v).toLocaleDateString("fr-FR", { timeZone: "Africa/Casablanca" }) : "";

export function Drive({
  session,
  candidate,
}: {
  session?: string;
  candidate?: string;
}) {
  const actor = useActor();
  if (!actor.roles.includes("coordination"))
    return (
      <p className="error">
        Cet espace est réservé à la Coordination Concours.
      </p>
    );
  return (
    <>
      <p className="eyebrow">COORDINATION CONCOURS</p>
      <div className="page-title">
        <div>
          <h1>Documents</h1>
          <p className="muted">
            Tous les fichiers des candidats, rangés par session puis par
            candidat. Ouvrez un dossier ou téléchargez-le en ZIP.
          </p>
        </div>
      </div>
      {candidate ? (
        <CandidateFolder id={candidate} />
      ) : session ? (
        <SessionFolder id={session} />
      ) : (
        <Root />
      )}
    </>
  );
}

function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="drive-path" aria-label="Emplacement">
      <ol>
        {items.map((x, i) => (
          <li key={i}>
            {x.href ? (
              <Link href={x.href}>{x.label}</Link>
            ) : (
              <span aria-current="page">{x.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Root() {
  const { data, error, loading } = useResource<{ items: Year[] }>("documents");
  return (
    <section className="panel">
      <Crumbs items={[{ label: "Documents" }]} />
      <Loading loading={loading} error={error} />
      {data && !data.items.length && (
        <p className="muted">Aucune session ne vous est attribuée.</p>
      )}
      <ul className="drive-grid">
        {data?.items.map((y) => (
          <li key={y.id}>
            <Link className="drive-folder" href={"/documents?session=" + y.id}>
              <DriveIcon name="folder" />
              <span>
                <strong>{y.libelle}</strong>
                <small>
                  {y.candidats} candidat(s) · {y.fichiers} fichier(s) ·{" "}
                  {size(y.octets)}
                </small>
              </span>
              <Badge tone={y.ouverte ? "ok" : undefined}>
                {y.ouverte ? "Ouverte" : "Fermée"}
              </Badge>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SessionFolder({ id }: { id: string }) {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [statut, setStatut] = useState("");
  const { data, error, loading } = useResource<{
    session: { id: string; libelle: string; ouverte: boolean };
    items: Person[];
  }>(`documents/sessions/${id}?q=${encodeURIComponent(q)}`);
  const total = data?.items.reduce((s, x) => s + x.octets, 0) ?? 0;
  return (
    <section className="panel">
      <Crumbs
        items={[
          { label: "Documents", href: "/documents" },
          { label: data?.session.libelle ?? "Session" },
        ]}
      />
      <div className="drive-toolbar">
        <form
          className="drive-search"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(search.trim());
          }}
        >
          <input
            type="search"
            aria-label="Rechercher un candidat"
            placeholder="Nom ou identifiant (EMBA-…)"
            value={search}
            maxLength={100}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="secondary">Rechercher</button>
        </form>
        <div className="actions">
          <select
            aria-label="Candidats à inclure dans l’archive"
            value={statut}
            onChange={(e) => setStatut(e.target.value)}
          >
            <option value="">Tous les candidats</option>
            <option value="recevable">Présélectionnés seulement</option>
          </select>
          <a
            className="primary"
            href={`/api/v1/documents/sessions/${id}/zip${statut ? "?statut=" + statut : ""}`}
          >
            Télécharger la session (ZIP)
          </a>
          <Help text="Une archive avec un dossier par candidat : fiche récapitulative, pièces justificatives, convocations et courriers. Pour une grosse session, le téléchargement peut prendre quelques minutes." />
        </div>
      </div>
      <Loading loading={loading} error={error} />
      {data && (
        <>
          <p className="small muted">
            {data.items.length} candidat(s) · {size(total)}
          </p>
          <div className="table-scroll">
            <table>
              <caption className="visually-hidden">
                Dossiers des candidats · {data.session.libelle}
              </caption>
              <thead>
                <tr>
                  <th>Dossier</th>
                  <th>Statut</th>
                  <th>Contenu</th>
                  <th>Télécharger</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link
                        className="drive-row"
                        href={`/documents?candidat=${p.id}`}
                      >
                        <DriveIcon name="folder" />
                        <span>
                          <strong>{p.name}</strong>
                          <small>{p.code}</small>
                        </span>
                      </Link>
                    </td>
                    <td>
                      <span className="badge">{p.statut_libelle}</span>
                      {p.decision && (
                        <Badge tone={p.decision === "admis" ? "ok" : undefined}>
                          {p.decision === "admis" ? "Admis" : "Non admis"}
                        </Badge>
                      )}
                    </td>
                    <td className="small">
                      {p.fichiers} pièce(s) · {size(p.octets)}
                      {p.convocations ? ` · ${p.convocations} convocation(s)` : ""}
                    </td>
                    <td>
                      <a
                        className="secondary"
                        href={`/api/v1/documents/candidatures/${p.id}/zip`}
                      >
                        ZIP
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.items.length && (
              <p className="muted empty-state">Aucun dossier déposé.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function CandidateFolder({ id }: { id: string }) {
  const { data, error, loading } = useResource<{
    candidat: {
      id: string;
      name: string;
      code: string;
      statut_libelle: string;
      session: string;
      campagne_id: string;
    };
    dossiers: Folder[];
  }>(`documents/candidatures/${id}`);
  const c = data?.candidat;
  return (
    <section className="panel">
      <Crumbs
        items={[
          { label: "Documents", href: "/documents" },
          {
            label: c?.session ?? "Session",
            href: c ? "/documents?session=" + c.campagne_id : undefined,
          },
          { label: c ? `${c.name} · ${c.code}` : "Candidat" },
        ]}
      />
      <Loading loading={loading} error={error} />
      {data && c && (
        <>
          <div className="drive-toolbar">
            <p>
              <span className="badge">{c.statut_libelle}</span>{" "}
              <Link href={`/coordination/${c.id}`}>Ouvrir le dossier</Link>
            </p>
            <div className="actions">
              <a
                className="primary"
                href={`/api/v1/documents/candidatures/${c.id}/zip`}
              >
                Télécharger tout (ZIP)
              </a>
              <Help text="Fiche récapitulative des réponses, pièces justificatives, convocations et courriers de décision, dans une seule archive." />
            </div>
          </div>
          {data.dossiers.map((f) => (
            <section className="drive-section" key={f.code}>
              <h2>
                <DriveIcon name="folder" /> {f.titre}{" "}
                <small className="muted">({f.fichiers.length})</small>
              </h2>
              {f.fichiers.length ? (
                <ul className="drive-files">
                  {f.fichiers.map((x) => (
                    <FileItem key={x.id} folder={f.code} file={x} />
                  ))}
                </ul>
              ) : (
                <p className="small muted">Aucun fichier.</p>
              )}
            </section>
          ))}
        </>
      )}
    </section>
  );
}

function FileItem({ folder, file: x }: { folder: string; file: FileRow }) {
  const [href, name, detail] =
    folder === "pieces"
      ? [
          `/api/v1/pieces/${x.id}/contenu`,
          x.categorie + " · " + x.nom_original,
          `${size(x.octets ?? 0)} · déposé le ${day(x.depose_le)}`,
        ]
      : folder === "convocations"
        ? [
            `/api/v1/convocations/${x.id}/pdf`,
            `Convocation · ${x.epreuve}` + ((x.numero ?? 1) > 1 ? ` (n° ${x.numero})` : ""),
            `PDF · générée le ${day(x.generee_le)}`,
          ]
        : [
            `/api/v1/admissions/${x.id}/lettre`,
            x.decision === "admis" ? "Lettre d’acceptation" : "Réponse à la candidature",
            `PDF · ${x.reference ?? ""} · ${day(x.decide_le)}`,
          ];
  const icon = folder === "pieces" && x.mime?.startsWith("image/") ? "image" : "file";
  return (
    <li>
      <a href={href} className="drive-file">
        <DriveIcon name={icon} />
        <span>
          <strong>{name}</strong>
          <small>{detail}</small>
        </span>
        <span className="drive-download">Télécharger</span>
      </a>
    </li>
  );
}
