import "./env.mjs";
import { Pool } from "pg";
import { readdir, readFile } from "node:fs/promises";
import { migrationChecksum, matchesMigration } from "./migration-checksum.mjs";
const pool = new Pool({
  connectionString: process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL,
});
const client = await pool.connect();
try {
  await client.query("SELECT pg_advisory_lock(861304)");
  await client.query(
    "CREATE TABLE IF NOT EXISTS schema_migration (nom text PRIMARY KEY, empreinte text NOT NULL, applique_le timestamptz NOT NULL DEFAULT now())",
  );
  for (const nom of (await readdir("db/migrations"))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    const sql = await readFile("db/migrations/" + nom, "utf8");
    const hash = migrationChecksum(sql);
    const { rows } = await client.query(
      "SELECT empreinte FROM schema_migration WHERE nom=$1",
      [nom],
    );
    if (rows[0]) {
      if (!matchesMigration(sql, rows[0].empreinte))
        throw new Error("Migration modifiée après application : " + nom);
      continue;
    }
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migration(nom,empreinte) VALUES($1,$2)",
        [nom, hash],
      );
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
    console.log("Migration appliquée : " + nom);
  }
  if (process.env.LOCAL_DB === "1") {
    await client.query("GRANT USAGE ON SCHEMA public TO emba_app");
    await client.query(
      "GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO emba_app",
    );
    await client.query("REVOKE ALL ON schema_migration FROM emba_app");
  }
  console.log("Migrations à jour.");
} finally {
  await client.query("SELECT pg_advisory_unlock(861304)");
  client.release();
  await pool.end();
}
