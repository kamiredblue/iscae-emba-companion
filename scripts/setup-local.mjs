import { access, mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { findOllama } from "./local-runtime.mjs";
await mkdir(".local", { recursive: true });
try {
  await access(".env.local");
  console.log(".env.local existe : configuration conservée.");
} catch {
  const password = randomBytes(24).toString("hex");
  const appPassword = randomBytes(24).toString("hex");
  // Usage reel : modele d'IA local si Ollama est installe (le mode demonstration reste simule).
  const assistant = (await findOllama()) ? "ollama" : "simule";
  await writeFile(
    ".env.local",
    `LOCAL_DB=1\nDATABASE_ADMIN_URL=postgresql://postgres:${password}@127.0.0.1:54329/emba_local\nDATABASE_URL=postgresql://emba_app:${appPassword}@127.0.0.1:54329/emba_local\nBETTER_AUTH_SECRET=${randomBytes(48).toString("base64url")}\nBETTER_AUTH_URL=http://localhost:3000\nASSISTANT_ENABLED=true\nASSISTANT_PROVIDER=${assistant}\nOLLAMA_URL=http://127.0.0.1:11434\nOLLAMA_MODEL=ministral-3:8b\nDEMO_SEED_ENABLED=true\n`,
    { flag: "wx", mode: 0o600 },
  );
  console.log(".env.local créé avec des secrets aléatoires, ignorés par Git.");
}
console.log(
  "Dans un terminal séparé : npm run db:local. Ensuite : npm run db:migrate && npm run db:seed",
);
