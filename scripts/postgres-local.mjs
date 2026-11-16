import "./env.mjs";
import EmbeddedPostgres from "embedded-postgres";
import { access } from "node:fs/promises";
import { Client } from "pg";
if (process.env.LOCAL_DB !== "1")
  throw new Error("Ce script nécessite LOCAL_DB=1 (npm run setup:local).");
const url = new URL(process.env.DATABASE_ADMIN_URL);
if (
  url.hostname !== "127.0.0.1" ||
  url.port !== "54329" ||
  url.pathname !== "/emba_local" ||
  url.username !== "postgres"
)
  throw new Error(
    "Configuration locale inattendue. Utilisez votre service PostgreSQL pour une autre configuration.",
  );
const pg = new EmbeddedPostgres({
  databaseDir: ".local/postgres",
  user: "postgres",
  password: decodeURIComponent(url.password),
  port: 54329,
  persistent: true,
  authMethod: "scram-sha-256",
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  postgresFlags: ["-h", "127.0.0.1"],
  autoRehydrateSymlinks: true,
  onLog: () => {},
  onError: () => {},
});
try {
  await access(".local/postgres/PG_VERSION");
} catch {
  await pg.initialise();
}
await pg.start();
const client = new Client({ connectionString: new URL("/postgres", url).href });
await client.connect();
try {
  if (
    !(
      await client.query("SELECT 1 FROM pg_database WHERE datname='emba_local'")
    ).rowCount
  )
    await client.query("CREATE DATABASE emba_local");
  const appPassword = decodeURIComponent(
    new URL(process.env.DATABASE_URL).password,
  );
  if (!/^[a-f0-9]{48}$/.test(appPassword))
    throw new Error("Mot de passe local attendu depuis setup:local.");
  if (
    !(await client.query("SELECT 1 FROM pg_roles WHERE rolname='emba_app'"))
      .rowCount
  )
    await client.query(`CREATE ROLE emba_app LOGIN PASSWORD '${appPassword}'`);
} finally {
  await client.end();
}
console.log(
  "PostgreSQL prêt sur 127.0.0.1:54329. Données persistantes dans .local/postgres. Gardez ce terminal ouvert.",
);
// The library owns process cleanup. Ctrl+C stops this instance and preserves data.
await new Promise(() => {});
