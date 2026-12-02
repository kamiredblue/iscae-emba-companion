import { mkdir, open, readFile, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import {
  applicationReady,
  completed,
  findOllama,
  installedModels,
  listening,
  localAddress,
  modelInstalled,
  ollamaReady,
  preloadModel,
  pullModel,
  startChild,
  stopChild,
  waitFor,
} from "./local-runtime.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
process.chdir(root);
const require = createRequire(join(root, "package.json"));
let databaseChild, webChild, ollamaChild, config, lock, terminal, shuttingDown;
let finish;
const stopped = new Promise((resolve) => {
  finish = resolve;
});
const lockPath = join(root, ".local/launcher.lock");
const children = [];
function node(script, args = []) {
  return startChild(process.execPath, [join(root, script), ...args], {
    cwd: root,
  });
}
async function nodeStep(script) {
  await completed(process.execPath, [join(root, script)], { cwd: root });
}
function openBrowser(url) {
  if (
    process.argv.includes("--no-open") ||
    process.env.ISCAE_NO_BROWSER === "1"
  )
    return;
  const command =
    process.platform === "win32"
      ? "rundll32.exe"
      : process.platform === "darwin"
        ? "open"
        : "xdg-open";
  const args =
    process.platform === "win32" ? ["url.dll,FileProtocolHandler", url] : [url];
  startChild(command, args, { stdio: "ignore" }).unref();
}
async function connectDatabase() {
  const { Client } = await import("pg");
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 1500,
  });
  try {
    await client.connect();
    await client.query("SELECT 1");
    return true;
  } catch {
    return false;
  } finally {
    await client.end().catch(() => {});
  }
}
async function takeLock() {
  await mkdir(join(root, ".local"), { recursive: true });
  try {
    lock = await open(lockPath, "wx");
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    let pid;
    try {
      pid = Number((await readFile(lockPath, "utf8")).trim());
    } catch {
      throw new Error(
        "Le verrou du lanceur est illisible : .local/launcher.lock",
      );
    }
    if (!Number.isInteger(pid) || pid < 1)
      throw new Error("Verrou du lanceur invalide : .local/launcher.lock");
    let active = true;
    try {
      process.kill(pid, 0);
    } catch (checkError) {
      if (checkError.code !== "ESRCH") throw checkError;
      active = false;
    }
    if (active) {
      if (await applicationReady(config.url)) {
        console.log("Le site est deja ouvert : " + config.url);
        openBrowser(config.url);
        return false;
      }
      throw new Error(
        "Un lanceur ISCAE est deja ouvert. Utilisez sa fenetre ou ouvrez " +
          config.url,
      );
    }
    // A stale PID file is the only file removed; database files are untouched.
    await unlink(lockPath);
    lock = await open(lockPath, "wx");
  }
  await lock.writeFile(String(process.pid));
  return true;
}
/**
 * Assistant IA local : demarre Ollama s'il ne tourne pas, telecharge le modele
 * la premiere fois, puis le charge en memoire. Sans Ollama, le site fonctionne :
 * le chat renvoie vers le formulaire.
 */
async function prepareAssistant() {
  if (process.env.ASSISTANT_PROVIDER !== "ollama") {
    console.log(
      "Assistant : mode simule (ASSISTANT_PROVIDER n'est pas ollama).",
    );
    return;
  }
  const url = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(
    /\/+$/,
    "",
  );
  const model = process.env.OLLAMA_MODEL || "ministral-3:8b";
  if (await ollamaReady(url)) console.log("Ollama est deja disponible.");
  else {
    const exe = await findOllama();
    if (!exe) {
      console.log(
        "Ollama n'est pas installe : installez-le depuis https://ollama.com puis relancez. En attendant, le site fonctionne et le chat renvoie vers le formulaire.",
      );
      return;
    }
    console.log("Demarrage d'Ollama (assistant IA local)...");
    ollamaChild = startChild(exe, ["serve"], {
      stdio: "ignore",
      env: { ...process.env, OLLAMA_HOST: new URL(url).host },
    });
    await waitFor(() => ollamaReady(url), {
      children: [ollamaChild],
      description: "Ollama",
      timeout: 60000,
    });
  }
  if (!modelInstalled(await installedModels(url), model)) {
    console.log(
      "Telechargement du modele " +
        model +
        " (environ 6 Go, une seule fois)...",
    );
    await pullModel(url, model);
  }
  console.log("Chargement du modele " + model + " en memoire...");
  await preloadModel(url, model, Number(process.env.OLLAMA_NUM_CTX) || 3072);
  console.log("Assistant IA pret : " + model);
}
async function shutdown(code = 0) {
  if (shuttingDown) return shuttingDown;
  shuttingDown = (async () => {
    terminal?.close();
    await stopChild(webChild);
    await stopChild(ollamaChild);
    if (
      databaseChild &&
      databaseChild.exitCode === null &&
      databaseChild.signalCode === null
    ) {
      const bin = join(
        root,
        "node_modules",
        "@embedded-postgres",
        process.platform + "-" + process.arch,
        "native",
        "bin",
        process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl",
      );
      if (existsSync(bin))
        await completed(
          bin,
          [
            "-D",
            join(root, ".local/postgres"),
            "-m",
            "fast",
            "-w",
            "-t",
            "5",
            "stop",
          ],
          { stdio: "ignore" },
        ).catch(() => {});
      await stopChild(databaseChild);
    }
    if (lock) {
      await lock.close();
      await unlink(lockPath).catch(() => {});
      lock = null;
    }
    process.exitCode = code;
    console.log(
      "\nLanceur arrete. Les donnees sont conservees. Les services deja ouverts avant le lancement restent actifs.",
    );
    finish();
  })();
  return shuttingDown;
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.once(signal, () => void shutdown(0));
async function main() {
  if (Number(process.versions.node.split(".")[0]) < 24)
    throw new Error("Node.js 24 ou plus recent est requis.");
  for (const script of [
    "scripts/setup-local.mjs",
    "scripts/postgres-local.mjs",
    "scripts/migrate.mjs",
  ]) {
    if (!existsSync(join(root, script)))
      throw new Error(
        "Cette branche ne contient pas l'application M1. Utilisez la version fonctionnelle de la branche main.",
      );
  }
  let installed = true;
  for (const name of [
    "next",
    "pg",
    "better-auth",
    "embedded-postgres",
    "pdfkit",
    "exceljs",
    "@fontsource/noto-sans",
  ]) {
    try {
      require.resolve(name);
    } catch {
      installed = false;
    }
  }
  if (!installed) {
    console.log("Installation des dependances (premier lancement)...");
    const cli = join(
      dirname(process.execPath),
      "node_modules/npm/bin/npm-cli.js",
    );
    if (!existsSync(cli))
      throw new Error(
        "Lancez npm.cmd ci une fois, puis relancez Demarrer-ISCAE.bat.",
      );
    await completed(process.execPath, [cli, "ci"], { cwd: root });
  }
  if (!existsSync(join(root, ".env.local")))
    await nodeStep("scripts/setup-local.mjs");
  await import("./env.mjs");
  config = localAddress(process.env.BETTER_AUTH_URL || "http://localhost:3000");
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL manque dans .env.local.");
  if (shuttingDown) return;
  if (!(await takeLock())) {
    if (process.argv.includes("--seed"))
      throw new Error(
        "Un lanceur est deja actif. Dans un autre terminal, executez npm.cmd run db:migrate puis npm.cmd run db:seed, ou fermez ce lanceur avant de reutiliser --seed.",
      );
    return;
  }
  console.log("ISCAE EMBA Companion - lancement local\n");
  const connected = await connectDatabase();
  if (shuttingDown) return;
  if (connected) console.log("PostgreSQL est deja disponible.");
  else {
    if (process.env.LOCAL_DB !== "1")
      throw new Error(
        "PostgreSQL est inaccessible. Demarrez votre service de base de donnees ou verifiez .env.local.",
      );
    if (await listening("127.0.0.1", 54329))
      throw new Error(
        "Le port PostgreSQL est occupe, mais la connexion configuree echoue. Verifiez les identifiants dans .env.local.",
      );
    console.log("Demarrage de PostgreSQL...");
    databaseChild = node("scripts/postgres-local.mjs");
    children.push(databaseChild);
    await waitFor(connectDatabase, {
      children,
      description: "PostgreSQL",
      timeout: 60000,
    });
  }
  if (shuttingDown) return;
  console.log("Verification des migrations...");
  await nodeStep("scripts/migrate.mjs");
  if (shuttingDown) return;
  const { Client } = await import("pg");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  let empty;
  try {
    await client.connect();
    empty =
      Number(
        (await client.query('SELECT count(*) AS n FROM "user"')).rows[0].n,
      ) === 0;
  } finally {
    await client.end();
  }
  const explicitSeed = process.argv.includes("--seed");
  if (explicitSeed && process.env.DEMO_SEED_ENABLED !== "true")
    throw new Error(
      "Le chargement fictif --seed exige DEMO_SEED_ENABLED=true, hors production.",
    );
  if ((empty || explicitSeed) && process.env.DEMO_SEED_ENABLED === "true") {
    console.log(
      explicitSeed
        ? "Mise a jour explicite du jeu fictif, sans reinitialisation..."
        : "Initialisation des comptes fictifs (base vide)...",
    );
    await nodeStep("scripts/seed.mjs");
  }
  if (shuttingDown) return;
  // L'assistant se prepare pendant le demarrage du site (telechargement eventuel).
  const assistant = prepareAssistant().catch((error) => {
    console.log(
      "\nAssistant IA indisponible : " +
        error.message +
        " Le site fonctionne ; le chat renverra vers le formulaire.",
    );
  });
  if (
    (await listening(config.host, config.port)) ||
    (await applicationReady(config.url))
  ) {
    if (!(await applicationReady(config.url)))
      throw new Error(
        "Le port du site est utilise par un autre service. Fermez-le ou adaptez BETTER_AUTH_URL.",
      );
    console.log("Le site est deja disponible : " + config.url);
  } else {
    console.log("Demarrage du site...");
    const next = require.resolve("next/dist/bin/next");
    webChild = startChild(
      process.execPath,
      [next, "dev", "--hostname", config.host, "--port", String(config.port)],
      { cwd: root },
    );
    children.push(webChild);
    await waitFor(() => applicationReady(config.url), {
      children,
      description: "site Next.js",
    });
  }
  console.log("\nSite pret : " + config.url);
  openBrowser(config.url);
  await assistant;
  if (!databaseChild && !webChild && !ollamaChild) {
    await shutdown();
    return;
  }
  for (const child of children)
    child.once("exit", () => {
      if (!shuttingDown) {
        console.error("Un service s'est arrete. Relancez Demarrer-ISCAE.bat.");
        void shutdown(1);
      }
    });
  terminal = createInterface({ input: process.stdin, output: process.stdout });
  terminal.once("line", () => void shutdown());
  terminal.once("SIGINT", () => void shutdown());
  console.log(
    "Gardez cette seule fenetre ouverte. Appuyez sur Entree ou Ctrl+C pour arreter.",
  );
  await stopped;
}
try {
  await main();
} catch (error) {
  console.error("\nImpossible de lancer ISCAE : " + error.message);
  await shutdown(1);
}
