"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "./api";
import { useActor } from "./shell";
import {
  roleLabels,
  type ManagedAccount,
  type ManagedCampaign,
  type Role,
} from "@/lib/account-types";
import { Field, Help } from "../m2/common";
import { DemoModeSetting } from "./demo-setting";

/** Ce que permet chaque rôle, en une phrase. */
const roleHelp: Record<Role, string> = {
  candidat: "Peut créer, remplir et déposer son dossier de candidature.",
  coordination:
    "Vérifie les dossiers, envoie les lettres de présélection, organise l’écrit, les jurys et l’oral, uniquement pour les sessions cochées plus bas.",
  evaluateur:
    "Membre d’un jury de l’oral. Le président du jury saisit les notes de l’oral des candidats de son jury.",
  correcteur_ecrit:
    "Corrige l’épreuve écrite et saisit une note sur 20 pour les candidats qui lui sont confiés.",
  admin_fonctionnel:
    "Prépare la grille de l’oral (total sur 20), les coefficients écrit / oral et le seuil d’admission.",
  admin_technique:
    "Crée les comptes et attribue les rôles (cette page). Ne donne pas accès aux dossiers.",
};

type Permissions = { roles: Role[]; campagneIds: string[] };
function PermissionFields({
  value,
  onChange,
  campaigns,
  disabled,
}: {
  value: Permissions;
  onChange: (next: Permissions) => void;
  campaigns: ManagedCampaign[];
  disabled: boolean;
}) {
  return (
    <>
      <fieldset className="permission-fields">
        <legend>Rôles (plusieurs choix possibles)</legend>
        {Object.entries(roleLabels).map(([role, label]) => (
          <span className="check-row" key={role}>
            <label className="check-label">
              <input
                type="checkbox"
                checked={value.roles.includes(role as Role)}
                disabled={disabled}
                onChange={(e) => {
                  const roles = e.target.checked
                    ? [...value.roles, role as Role]
                    : value.roles.filter((r) => r !== role);
                  onChange({
                    roles,
                    campagneIds: roles.includes("coordination")
                      ? value.campagneIds
                      : [],
                  });
                }}
              />
              {label}
            </label>
            <Help text={roleHelp[role as Role]} />
          </span>
        ))}
      </fieldset>
      {value.roles.includes("coordination") && (
        <fieldset className="permission-fields">
          <legend>
            <span className="with-help">
              Sessions confiées à ce compte
              <Help text="La coordination ne voit et ne gère que les dossiers et les concours des sessions cochées. Une session créée par la coordination est confiée automatiquement à tous les comptes de la coordination." />
            </span>
          </legend>
          {campaigns.map((c) => (
            <label className="check-label" key={c.id}>
              <input
                type="checkbox"
                disabled={disabled}
                checked={value.campagneIds.includes(c.id)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    campagneIds: e.target.checked
                      ? [...value.campagneIds, c.id]
                      : value.campagneIds.filter((id) => id !== c.id),
                  })
                }
              />
              {c.libelle}
            </label>
          ))}
          <p className="small muted">
            Sans session attribuée, ce compte ne peut instruire aucun dossier.
          </p>
        </fieldset>
      )}
    </>
  );
}
export function AdminAccounts() {
  const actor = useActor();
  const [items, setItems] = useState<ManagedAccount[]>([]);
  const [campaigns, setCampaigns] = useState<ManagedCampaign[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ManagedAccount | null>(null);
  const [permissions, setPermissions] = useState<Permissions>({
    roles: ["candidat"],
    campagneIds: [],
  });
  const allowed = actor.roles.includes("admin_technique");
  const load = useCallback(
    async (signal?: AbortSignal) => {
      const params = new URLSearchParams({ limit: "30" });
      if (filter) params.set("q", filter);
      if (cursor) params.set("cursor", cursor);
      const [accounts, campaign] = await Promise.all([
        api<{ items: ManagedAccount[]; nextCursor: string | null }>(
          "admin/comptes?" + params,
          { signal },
        ),
        api<{ items: ManagedCampaign[] }>("admin/campagnes", { signal }),
      ]);
      setItems(accounts.items);
      setNext(accounts.nextCursor);
      setCampaigns(campaign.items);
    },
    [filter, cursor],
  );
  useEffect(() => {
    if (!allowed) return;
    const abort = new AbortController();
    setLoading(true);
    load(abort.signal)
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [allowed, load]);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("admin/comptes", {
        method: "POST",
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          password: values.get("password"),
          ...permissions,
        }),
      });
      form.reset();
      setCreating(false);
      setPermissions({ roles: ["candidat"], campagneIds: [] });
      await load();
      setNotice(
        "Compte créé. Son utilisateur peut maintenant se connecter avec les identifiants saisis.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!allowed)
    return (
      <p className="error" role="alert">
        Cet espace est réservé à l’administrateur.
      </p>
    );
  return (
    <>
      <p className="eyebrow">ADMINISTRATION</p>
      <div className="page-title">
        <div>
          <h1>Comptes et habilitations</h1>
          <p className="muted">
            Créez des comptes et gérez les accès aux espaces du site.
          </p>
        </div>
        <button
          className="primary"
          disabled={busy}
          onClick={() => {
            setCreating(!creating);
            setEditing(null);
            setPermissions({ roles: ["candidat"], campagneIds: [] });
            setError("");
          }}
        >
          Créer un compte
        </button>
      </div>
      <DemoModeSetting />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {creating && (
        <section className="panel">
          <h2>Nouveau compte</h2>
          <form onSubmit={create}>
            <div className="question-grid">
              <Field
                label="Nom et prénom"
                help="Le nom de la personne, tel qu’il apparaîtra dans le site."
              >
                <input
                  name="name"
                  autoComplete="off"
                  required
                  minLength={2}
                  maxLength={150}
                  disabled={busy}
                />
              </Field>
              <Field
                label="Adresse e-mail"
                help="L’adresse avec laquelle la personne se connectera."
              >
                <input
                  name="email"
                  type="email"
                  autoComplete="off"
                  required
                  maxLength={254}
                  disabled={busy}
                />
              </Field>
              <Field
                label="Mot de passe initial"
                help="8 caractères minimum. Communiquez-le à la personne de façon sûre ; il n’est jamais affiché dans la liste."
              >
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  disabled={busy}
                />
              </Field>
            </div>
            <PermissionFields
              value={permissions}
              onChange={setPermissions}
              campaigns={campaigns}
              disabled={busy}
            />
            <div className="actions">
              <button
                className="primary"
                disabled={busy || !permissions.roles.length}
              >
                Créer le compte
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => setCreating(false)}
                disabled={busy}
              >
                Annuler
              </button>
            </div>
          </form>
        </section>
      )}
      {editing && (
        <section className="panel" aria-label="Modifier les habilitations">
          <h2>Accès de {editing.name}</h2>
          <p className="muted">{editing.email}</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              setNotice("");
              try {
                await api(`comptes/${editing.id}/habilitations`, {
                  method: "PATCH",
                  body: JSON.stringify({
                    revision: editing.revision,
                    actif: editing.actif,
                    ...permissions,
                  }),
                });
                setEditing(null);
                await load();
                setNotice(
                  "Habilitations enregistrées. Les contrôles d’accès utilisent les nouveaux droits.",
                );
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <span className="check-row admin-active">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={editing.actif}
                  disabled={busy || editing.id === actor.id}
                  onChange={(e) =>
                    setEditing({ ...editing, actif: e.target.checked })
                  }
                />
                Compte actif
              </label>
              <Help text="Décochez pour bloquer l’accès : la personne est déconnectée et ne peut plus se connecter. Ses données sont conservées." />
            </span>
            <PermissionFields
              value={permissions}
              onChange={setPermissions}
              campaigns={campaigns}
              disabled={busy}
            />
            <p className="small muted">
              Survolez les « ? » pour savoir ce que permet chaque rôle. Une même
              personne peut avoir plusieurs rôles.
            </p>
            <div className="actions">
              <button
                className="primary"
                disabled={busy || !permissions.roles.length}
              >
                Enregistrer les habilitations
              </button>
              <button
                className="secondary"
                type="button"
                disabled={busy}
                onClick={() => setEditing(null)}
              >
                Annuler
              </button>
            </div>
          </form>
        </section>
      )}
      <section className="panel">
        <form
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter(search);
            setCursor(null);
          }}
        >
          <label>
            Rechercher un compte
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nom ou adresse e-mail"
              maxLength={100}
            />
          </label>
          <button className="secondary" disabled={loading}>
            Rechercher
          </button>
        </form>
        {loading ? (
          <p role="status">Chargement des comptes…</p>
        ) : (
          <div className="table-scroll">
            <table>
              <caption className="visually-hidden">
                Comptes utilisateurs et rôles
              </caption>
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Rôles</th>
                  <th>État</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <strong>{account.name}</strong>
                      <small>{account.email}</small>
                    </td>
                    <td>
                      {account.roles.map((role) => roleLabels[role]).join(", ")}
                    </td>
                    <td>
                      <span className="badge">
                        {account.actif ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="secondary"
                        disabled={busy}
                        onClick={() => {
                          setEditing(account);
                          setCreating(false);
                          setPermissions({
                            roles: account.roles,
                            campagneIds: account.campagneIds,
                          });
                          setError("");
                        }}
                      >
                        Gérer les accès
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <p className="muted empty-state">
                Aucun compte pour cette recherche.
              </p>
            )}
          </div>
        )}
        <div className="actions">
          {cursor && (
            <button className="secondary" onClick={() => setCursor(null)}>
              Première page
            </button>
          )}
          {next && (
            <button className="secondary" onClick={() => setCursor(next)}>
              Page suivante →
            </button>
          )}
        </div>
      </section>
    </>
  );
}
