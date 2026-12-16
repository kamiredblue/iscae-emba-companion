import type { z } from "zod";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { currentRole, role, sameRevision, traceM2 } from "./m2-access.ts";
import type { createGridSchema, updateGridSchema } from "./m2-validation.ts";
import { WRITTEN_GRID_CODE } from "./sessions.ts";
export async function listGrids(actor: Actor, q = "") {
  ensure(
    actor.roles.includes("admin_fonctionnel") ||
      actor.roles.includes("coordination"),
    403,
    "ROLE_REQUIS",
    "Accès aux grilles refusé.",
  );
  return query(
    "SELECT g.*, (SELECT count(*)::int FROM critere WHERE grille_version_id=g.id) AS criteres_count, (SELECT COALESCE(sum(note_max-note_min),0) FROM critere WHERE grille_version_id=g.id) AS total FROM grille_version g WHERE ($1 OR g.etat='publie') AND g.code<>$3 AND (g.code ILIKE '%'||$2||'%' OR g.libelle ILIKE '%'||$2||'%') ORDER BY g.code,g.numero DESC LIMIT 200",
    [actor.roles.includes("admin_fonctionnel"), q, WRITTEN_GRID_CODE],
  );
}
export async function gridFor(
  client: PoolClient,
  actor: Actor,
  id: string,
  write = false,
) {
  if (write) await currentRole(client, actor, "admin_fonctionnel");
  else
    ensure(
      actor.roles.includes("admin_fonctionnel") ||
        actor.roles.includes("coordination"),
      403,
      "ROLE_REQUIS",
      "Accès aux grilles refusé.",
    );
  const r = await client.query(
    "SELECT * FROM grille_version WHERE id=$1" + (write ? " FOR UPDATE" : ""),
    [id],
  );
  ensure(
    r.rows[0] &&
      (actor.roles.includes("admin_fonctionnel") ||
        r.rows[0].etat === "publie"),
    404,
    "GRILLE_INTROUVABLE",
    "Grille introuvable.",
  );
  return r.rows[0];
}
export async function readGrid(actor: Actor, id: string) {
  return transaction(async (c) => {
    const grid = await gridFor(c, actor, id);
    return {
      ...grid,
      criteres: (
        await c.query(
          "SELECT * FROM critere WHERE grille_version_id=$1 ORDER BY ordre,id",
          [id],
        )
      ).rows,
    };
  });
}
async function insertCriteria(
  c: PoolClient,
  id: string,
  criteria: z.infer<typeof createGridSchema>["criteres"],
) {
  for (const [order, v] of criteria.entries())
    await c.query(
      "INSERT INTO critere(grille_version_id,code,libelle,note_min,note_max,coefficient,commentaire_requis,ordre) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        id,
        v.code,
        v.libelle,
        v.noteMin,
        v.noteMax,
        v.coefficient,
        v.commentaireRequis,
        order,
      ],
    );
}
export async function createGrid(
  actor: Actor,
  input: z.infer<typeof createGridSchema>,
) {
  role(actor, "admin_fonctionnel");
  ensure(
    input.code !== WRITTEN_GRID_CODE,
    422,
    "CODE_RESERVE",
    "Ce nom de grille est réservé. Choisissez-en un autre.",
  );
  return transaction(async (c) => {
    await currentRole(c, actor, "admin_fonctionnel");
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
      "grid:" + input.code,
    ]);
    let criteria = input.criteres;
    if (input.sourceId) {
      const source = await gridFor(c, actor, input.sourceId);
      ensure(
        source.code === input.code,
        422,
        "CODE_DIFFERENT",
        "Une nouvelle version conserve le code de la grille.",
      );
      criteria = (
        await c.query(
          'SELECT code,libelle,note_min AS "noteMin",note_max AS "noteMax",coefficient,commentaire_requis AS "commentaireRequis" FROM critere WHERE grille_version_id=$1 ORDER BY ordre',
          [source.id],
        )
      ).rows.map((r) => ({
        ...r,
        noteMin: Number(r.noteMin),
        noteMax: Number(r.noteMax),
        coefficient: Number(r.coefficient),
      }));
    }
    const numero = Number(
      (
        await c.query(
          "SELECT COALESCE(max(numero),0)+1 AS n FROM grille_version WHERE code=$1",
          [input.code],
        )
      ).rows[0].n,
    );
    const g = (
      await c.query(
        "INSERT INTO grille_version(code,numero,libelle,auteur_id) VALUES($1,$2,$3,$4) RETURNING *",
        [input.code, numero, input.libelle, actor.id],
      )
    ).rows[0];
    await insertCriteria(c, g.id, criteria);
    await traceM2(c, actor, "grille_creee", "grille", g.id, null, {
      code: g.code,
      numero,
    });
    return g;
  });
}
export async function updateGrid(
  actor: Actor,
  id: string,
  input: z.infer<typeof updateGridSchema>,
) {
  return transaction(async (c) => {
    const g = await gridFor(c, actor, id, true);
    sameRevision(g, input.revision);
    ensure(
      g.etat === "brouillon",
      409,
      "GRILLE_IMMUABLE",
      "Cette grille est publiée et ne peut plus être modifiée. Créez une nouvelle version.",
    );
    ensure(
      input.code === g.code,
      422,
      "CODE_IMMUABLE",
      "Le code de grille est stable.",
    );
    const before = (
      await c.query(
        "SELECT * FROM critere WHERE grille_version_id=$1 ORDER BY ordre",
        [id],
      )
    ).rows;
    await c.query("DELETE FROM critere WHERE grille_version_id=$1", [id]);
    await insertCriteria(c, id, input.criteres);
    const next = (
      await c.query(
        "UPDATE grille_version SET libelle=$1,revision=revision+1 WHERE id=$2 RETURNING *",
        [input.libelle, id],
      )
    ).rows[0];
    await traceM2(
      c,
      actor,
      "grille_modifiee",
      "grille",
      id,
      { libelle: g.libelle, criteres: before },
      { libelle: input.libelle, criteres: input.criteres },
    );
    return next;
  });
}
export async function publishGrid(actor: Actor, id: string, revision: number) {
  return transaction(async (c) => {
    const preliminary = (
      await c.query("SELECT code FROM grille_version WHERE id=$1", [id])
    ).rows[0];
    ensure(preliminary, 404, "GRILLE_INTROUVABLE", "Grille introuvable.");
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
      "grid:" + preliminary.code,
    ]);
    const g = await gridFor(c, actor, id, true);
    if (g.etat === "publie") return g;
    sameRevision(g, revision);
    ensure(
      g.etat === "brouillon",
      409,
      "GRILLE_IMMUABLE",
      "Cette grille est déjà publiée.",
    );
    const criteria = (
      await c.query("SELECT note_min,note_max FROM critere WHERE grille_version_id=$1", [id])
    ).rows;
    ensure(
      criteria.length,
      422,
      "GRILLE_VIDE",
      "Ajoutez au moins un critère avant de publier.",
    );
    // La note de l’oral est la somme des points : le barème doit faire 20 points.
    const total = criteria.reduce((n, c) => n + Number(c.note_max) - Number(c.note_min), 0);
    ensure(
      Math.abs(total - 20) < 1e-9 && criteria.every((c) => Number(c.note_min) === 0),
      422,
      "BAREME_NON_20",
      "Les points des critères doivent faire 20 au total (actuellement " +
        String(Math.round(total * 100) / 100).replace(".", ",") +
        ").",
    );
    await c.query(
      "UPDATE grille_version SET etat='retire',revision=revision+1 WHERE code=$1 AND etat='publie'",
      [g.code],
    );
    const published = (
      await c.query(
        "UPDATE grille_version SET etat='publie',publie_le=now(),revision=revision+1 WHERE id=$1 RETURNING *",
        [id],
      )
    ).rows[0];
    await traceM2(c, actor, "grille_publiee", "grille", id, null, {
      code: g.code,
      numero: g.numero,
    });
    return published;
  });
}
