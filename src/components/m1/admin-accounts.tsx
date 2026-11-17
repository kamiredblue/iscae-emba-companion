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
        <legend>Rôles</legend>
        {Object.entries(roleLabels).map(([role, label]) => (
          <label className="check-label" key={role}>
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
        ))}
      </fieldset>
      {value.roles.includes("coordination") && (
        <fieldset className="permission-fields">
          <legend>Campagnes autorisées pour la coordination</legend>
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
            Sans campagne attribuée, ce compte ne peut instruire aucun dossier.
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
              <label>
                Nom et prénom
                <input
                  name="name"
                  autoComplete="off"
                  required
                  minLength={2}
                  maxLength={150}
                  disabled={busy}
                />
              </label>
              <label>
                Adresse e-mail
                <input
                  name="email"
                  type="email"
                  autoComplete="off"
                  required
                  maxLength={254}
                  disabled={busy}
                />
              </label>
              <label>
                Mot de passe initial
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  disabled={busy}
                />
                <small>
                  12 caractères minimum. Le mot de passe n’est jamais affiché
                  dans la liste.
                </small>
              </label>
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
            <label className="check-label admin-active">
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
            <PermissionFields
              value={permissions}
              onChange={setPermissions}
              campaigns={campaigns}
              disabled={busy}
            />
            <p className="small muted">
              Le rôle Évaluateur ouvre les évaluations affectées. Administration
              fonctionnelle donne accès aux grilles et règles de calcul. Pour
              organiser le concours, attribuez aussi Coordination et ses campagnes.
              Les rôles se cumulent explicitement ; aucun accès métier n’est implicite.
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
