import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { ensure } from "./errors.ts";
const roleNames: Record<string, string> = {
  candidat: "Candidat",
  coordination: "Coordination EMBA",
  evaluateur: "Évaluateur",
  admin_fonctionnel: "Administration fonctionnelle",
  admin_technique: "Administrateur",
};
export function role(actor: Actor, name: string) {
  ensure(
    actor.roles.includes(name),
    403,
    "ROLE_REQUIS",
    "Accès réservé au rôle : " + (roleNames[name] || name) + ".",
  );
}
export async function currentRole(
  client: PoolClient,
  actor: Actor,
  name: string,
) {
  role(actor, name);
  const r = await client.query(
    "SELECT 1 FROM compte c JOIN compte_role r ON r.compte_id=c.id WHERE c.id=$1 AND c.actif AND r.role=$2",
    [actor.id, name],
  );
  ensure(
    r.rows[0],
    403,
    "ROLE_REQUIS",
    "Votre habilitation n’est plus active.",
  );
}
export async function scope(
  client: PoolClient,
  actor: Actor,
  campaign: string,
) {
  await currentRole(client, actor, "coordination");
  const r = await client.query(
    "SELECT 1 FROM perimetre_coord WHERE compte_id=$1 AND campagne_id=$2",
    [actor.id, campaign],
  );
  ensure(
    r.rows[0],
    404,
    "SESSION_INTROUVABLE",
    "Session ou campagne inaccessible.",
  );
}
export async function sessionFor(
  client: PoolClient,
  actor: Actor,
  id: string,
  write = false,
) {
  const r = await client.query(
    "SELECT s.*,c.libelle AS campagne FROM session_concours s JOIN campagne c ON c.id=s.campagne_id WHERE s.id=$1" +
      (write ? " FOR UPDATE OF s" : ""),
    [id],
  );
  ensure(r.rows[0], 404, "SESSION_INTROUVABLE", "Session introuvable.");
  await scope(client, actor, r.rows[0].campagne_id);
  if (write)
    ensure(
      r.rows[0].etat !== "cloturee",
      409,
      "SESSION_CLOTUREE",
      "La session est clôturée.",
    );
  return r.rows[0];
}
export async function examFor(
  client: PoolClient,
  actor: Actor,
  id: string,
  write = false,
) {
  const r = await client.query("SELECT * FROM epreuve WHERE id=$1", [id]);
  ensure(r.rows[0], 404, "EPREUVE_INTROUVABLE", "Épreuve introuvable.");
  const session = await sessionFor(client, actor, r.rows[0].session_id, write);
  return { ...r.rows[0], session };
}
export async function assignmentFor(
  client: PoolClient,
  actor: Actor,
  id: string,
  write = false,
) {
  const r = await client.query("SELECT * FROM affectation WHERE id=$1", [id]);
  ensure(r.rows[0], 404, "AFFECTATION_INTROUVABLE", "Affectation introuvable.");
  const session = await sessionFor(client, actor, r.rows[0].session_id, write);
  const locked = write
    ? (
        await client.query("SELECT * FROM affectation WHERE id=$1 FOR UPDATE", [
          id,
        ])
      ).rows[0]
    : r.rows[0];
  return { ...locked, session };
}
export function sameRevision(row: { revision: number }, revision: number) {
  ensure(
    row.revision === revision,
    409,
    "REVISION_INVALIDE",
    "Cette ressource a changé. Rechargez-la avant de réessayer.",
  );
}
export async function traceM2(
  client: PoolClient,
  actor: Actor,
  action: string,
  type: string,
  id: string,
  avant: unknown = null,
  apres: unknown = null,
  motif: string | null = null,
) {
  await client.query(
    "INSERT INTO audit(acteur_id,action,cible_type,cible_id,avant,apres,motif) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7)",
    [
      actor.id,
      action,
      type,
      id,
      avant === null ? null : JSON.stringify(avant),
      apres === null ? null : JSON.stringify(apres),
      motif,
    ],
  );
}
