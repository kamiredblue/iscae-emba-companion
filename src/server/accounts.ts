import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { z } from "zod";
import type { PoolClient } from "pg";
import type { ManagedAccount } from "../lib/account-types.ts";
import type { Actor } from "./auth.ts";
import type {
  createAccountSchema,
  updateAccountSchema,
} from "./account-validation.ts";
import { query, transaction } from "./db.ts";
import { AppError, ensure } from "./errors.ts";

export function requireAdmin(actor: Actor) {
  ensure(
    actor.roles.includes("admin_technique"),
    403,
    "ADMIN_REQUIS",
    "Cet espace est réservé à l’administrateur.",
  );
}
async function lockAdmin(client: PoolClient, actor: Actor) {
  await client.query("SELECT pg_advisory_xact_lock(861306)");
  const result = await client.query(
    "SELECT 1 FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.id=$1 AND c.actif AND r.role='admin_technique' FOR SHARE OF c",
    [actor.id],
  );
  ensure(
    result.rows[0],
    403,
    "ADMIN_REQUIS",
    "Votre habilitation d’administration n’est plus active.",
  );
}
const projection = `SELECT u.id,u.name,u.email,c.actif,c.revision,
 ARRAY(SELECT role FROM compte_role WHERE compte_id=u.id ORDER BY role) AS roles,
 ARRAY(SELECT campagne_id FROM perimetre_coord WHERE compte_id=u.id ORDER BY campagne_id) AS "campagneIds"
 FROM "user" u JOIN compte c ON c.id=u.id`;
async function readAccount(client: PoolClient, id: string) {
  return (
    await client.query<ManagedAccount>(projection + " WHERE u.id=$1", [id])
  ).rows[0];
}
export async function listAccounts(
  actor: Actor,
  search: { q?: string; cursor?: string; limit: number },
) {
  requireAdmin(actor);
  const rows = await query<ManagedAccount>(
    projection +
      ` WHERE ($1::text IS NULL OR u.name ILIKE '%'||$1||'%' OR u.email ILIKE '%'||$1||'%')
    AND ($2::uuid IS NULL OR u.id>$2) ORDER BY u.id LIMIT $3`,
    [search.q || null, search.cursor || null, search.limit + 1],
  );
  return {
    items: rows.slice(0, search.limit),
    nextCursor: rows.length > search.limit ? rows[search.limit - 1].id : null,
  };
}
export async function adminCampaigns(actor: Actor) {
  requireAdmin(actor);
  return query(
    "SELECT id,code,COALESCE('Session '||annee,libelle) AS libelle FROM campagne ORDER BY annee DESC NULLS LAST,ouverture DESC,id",
  );
}
async function validateCampaigns(client: PoolClient, ids: string[]) {
  const result = await client.query(
    "SELECT id FROM campagne WHERE id=ANY($1::uuid[])",
    [ids],
  );
  ensure(
    result.rows.length === ids.length,
    422,
    "CAMPAGNE_INCONNUE",
    "Une campagne sélectionnée n’existe plus.",
  );
}
async function setPermissions(
  client: PoolClient,
  id: string,
  roles: string[],
  campaigns: string[],
) {
  await client.query("DELETE FROM compte_role WHERE compte_id=$1", [id]);
  for (const role of roles)
    await client.query(
      "INSERT INTO compte_role(compte_id,role) VALUES($1,$2)",
      [id, role],
    );
  await client.query("DELETE FROM perimetre_coord WHERE compte_id=$1", [id]);
  for (const campaign of campaigns)
    await client.query(
      "INSERT INTO perimetre_coord(compte_id,campagne_id) VALUES($1,$2)",
      [id, campaign],
    );
  if (roles.includes("candidat"))
    await client.query(
      "INSERT INTO candidat(compte_id) VALUES($1) ON CONFLICT DO NOTHING",
      [id],
    );
}
function auditValues(account: ManagedAccount) {
  return {
    actif: account.actif,
    roles: account.roles,
    campagneIds: account.campagneIds,
    revision: account.revision,
  };
}
async function trace(
  client: PoolClient,
  actor: Actor,
  id: string,
  action: string,
  before: ManagedAccount | null,
  after: ManagedAccount,
) {
  await client.query(
    "INSERT INTO audit(acteur_id,action,cible_type,cible_id,avant,apres) VALUES($1,$2,'compte',$3,$4::jsonb,$5::jsonb)",
    [
      actor.id,
      action,
      id,
      before ? JSON.stringify(auditValues(before)) : null,
      JSON.stringify(auditValues(after)),
    ],
  );
}
export async function createManagedAccount(
  actor: Actor,
  input: z.infer<typeof createAccountSchema>,
) {
  requireAdmin(actor);
  // Use the same pinned authentication library's password hash as sign-up.
  const hash = await hashPassword(input.password);
  try {
    return await transaction(async (client) => {
      await lockAdmin(client, actor);
      await validateCampaigns(client, input.campagneIds);
      ensure(
        !(
          await client.query('SELECT 1 FROM "user" WHERE lower(email)=$1', [
            input.email,
          ])
        ).rows[0],
        409,
        "EMAIL_EXISTANT",
        "Cette adresse e-mail possède déjà un compte.",
      );
      const id = randomUUID();
      await client.query('INSERT INTO "user"(id,name,email) VALUES($1,$2,$3)', [
        id,
        input.name,
        input.email,
      ]);
      await client.query(
        'INSERT INTO account(id,"userId","accountId","providerId",password) VALUES($1,$2::uuid,$2::text,\'credential\',$3)',
        [randomUUID(), id, hash],
      );
      await client.query("INSERT INTO compte(id) VALUES($1)", [id]);
      await setPermissions(client, id, input.roles, input.campagneIds);
      const account = await readAccount(client, id);
      await trace(client, actor, id, "compte_cree", null, account);
      return account;
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    )
      throw new AppError(
        409,
        "EMAIL_EXISTANT",
        "Cette adresse e-mail possède déjà un compte.",
      );
    throw error;
  }
}
export async function updateManagedAccount(
  actor: Actor,
  id: string,
  input: z.infer<typeof updateAccountSchema>,
) {
  requireAdmin(actor);
  return transaction(async (client) => {
    await lockAdmin(client, actor);
    await validateCampaigns(client, input.campagneIds);
    const locked = await client.query(
      "SELECT id FROM compte WHERE id=$1 FOR UPDATE",
      [id],
    );
    ensure(locked.rows[0], 404, "COMPTE_INTROUVABLE", "Compte introuvable.");
    const before = await readAccount(client, id);
    ensure(
      before.revision === input.revision,
      409,
      "REVISION_INVALIDE",
      "Ce compte a changé. Rechargez la liste avant de modifier ses droits.",
    );
    if (
      before.actif &&
      before.roles.includes("admin_technique") &&
      (!input.actif || !input.roles.includes("admin_technique"))
    ) {
      const count = await client.query(
        "SELECT count(*)::int AS n FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.actif AND r.role='admin_technique'",
      );
      ensure(
        count.rows[0].n > 1,
        422,
        "DERNIER_ADMIN",
        "Conservez au moins un administrateur actif.",
      );
    }
    ensure(
      id !== actor.id ||
        (input.actif && input.roles.includes("admin_technique")),
      422,
      "PROPRE_ACCES",
      "Vous devez conserver votre propre accès administrateur.",
    );
    await setPermissions(client, id, input.roles, input.campagneIds);
    await client.query(
      "UPDATE compte SET actif=$1,revision=revision+1 WHERE id=$2",
      [input.actif, id],
    );
    if (!input.actif)
      await client.query('DELETE FROM session WHERE "userId"=$1', [id]);
    const account = await readAccount(client, id);
    await trace(client, actor, id, "habilitations_modifiees", before, account);
    return account;
  });
}
