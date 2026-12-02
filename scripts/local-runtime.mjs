import { spawn } from "node:child_process";
import { createConnection } from "node:net";

export function localAddress(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("BETTER_AUTH_URL doit contenir une URL locale valide.");
  }
  if (
    url.protocol !== "http:" ||
    !["localhost", "127.0.0.1"].includes(url.hostname) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new Error(
      "Ce lanceur est reserve a http://localhost:PORT ou http://127.0.0.1:PORT. Utilisez le deploiement serveur pour une URL publique.",
    );
  return { url: url.origin, host: "127.0.0.1", port: Number(url.port || 80) };
}
export async function listening(host, port) {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(700);
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
    socket.once("timeout", () => finish(false));
  });
}
export async function waitFor(
  check,
  { children = [], timeout = 90000, description = "service" } = {},
) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (children.some((child) => child.launchError))
      throw new Error("Impossible de creer le processus : " + description);
    if (
      children.some(
        (child) => child.exitCode !== null || child.signalCode !== null,
      )
    )
      throw new Error("Arret inattendu pendant le demarrage : " + description);
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("Delai de demarrage depasse : " + description);
}
export async function applicationReady(url) {
  try {
    const response = await fetch(url + "/api/auth/ok", {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return false;
    const status = await response.json();
    if (status.ok !== true && status.status !== "ok") return false;
    const home = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return home.ok && (await home.text()).includes("ISCAE");
  } catch {
    return false;
  }
}
export function startChild(command, args, options = {}) {
  const child = spawn(command, args, {
    windowsHide: true,
    stdio: "inherit",
    ...options,
  });
  child.on("error", (error) => {
    child.launchError = error;
  });
  return child;
}
export async function completed(command, args, options = {}) {
  const child = startChild(command, args, options);
  await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0
        ? resolve()
        : reject(
            new Error("Une etape du lancement a echoue (code " + code + ")."),
          ),
    );
  });
}
export async function stopChild(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === "win32") {
    // Only the process tree created by this launcher, never a reused service.
    await completed("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
    }).catch(() => {});
  } else child.kill("SIGTERM");
  if (child.exitCode !== null || child.signalCode !== null) return;
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, 2000)),
  ]);
}

/* ---------- Assistant : Ollama (modèle d’IA local) ---------- */

/** Chemin de l’exécutable Ollama, ou null s’il n’est pas installé. */
export async function findOllama(env = process.env) {
  const { existsSync } = await import("node:fs");
  const { join, delimiter } = await import("node:path");
  const exe = process.platform === "win32" ? "ollama.exe" : "ollama";
  const candidates = [
    env.OLLAMA_EXE,
    ...(process.platform === "win32"
      ? [
          env.LOCALAPPDATA && join(env.LOCALAPPDATA, "Programs", "Ollama", exe),
          env.ProgramFiles && join(env.ProgramFiles, "Ollama", exe),
        ]
      : []),
    ...(env.PATH || env.Path || "")
      .split(delimiter)
      .filter(Boolean)
      .map((dir) => join(dir, exe)),
  ];
  return candidates.find((path) => path && existsSync(path)) || null;
}
export async function ollamaReady(url) {
  try {
    const response = await fetch(url + "/api/version", {
      signal: AbortSignal.timeout(1500),
    });
    return response.ok;
  } catch {
    return false;
  }
}
/** « ministral-3:8b » ou « ministral-3 » (étiquette latest) figure-t-il parmi les modèles ? */
export function modelInstalled(names, model) {
  const wanted = model.includes(":") ? model : model + ":latest";
  return names.some((name) => name === model || name === wanted);
}
export async function installedModels(url) {
  const response = await fetch(url + "/api/tags", {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Ollama ne liste pas ses modeles.");
  return ((await response.json()).models || []).map((m) => m.name);
}
/** Télécharge un modèle en affichant la progression (une seule fois par machine). */
export async function pullModel(
  url,
  model,
  write = (s) => process.stdout.write(s),
) {
  const response = await fetch(url + "/api/pull", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, stream: true }),
  });
  if (!response.ok || !response.body)
    throw new Error("Telechargement du modele impossible : " + model);
  const decoder = new TextDecoder();
  let buffer = "",
    last = "";
  for await (const chunk of response.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines.filter(Boolean)) {
      const event = JSON.parse(line);
      if (event.error) throw new Error("Ollama : " + event.error);
      const text =
        event.total && event.completed
          ? "  " + Math.floor((event.completed / event.total) * 100) + " %"
          : "  " + event.status;
      if (text !== last) write("\r" + text.padEnd(40));
      last = text;
    }
  }
  write("\n");
}
/** Charge le modèle en mémoire vidéo pour que la première réponse soit rapide. */
export async function preloadModel(url, model, numCtx) {
  const response = await fetch(url + "/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      keep_alive: "30m",
      options: { num_ctx: numCtx },
    }),
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok)
    throw new Error("Chargement du modele impossible : " + model);
  await response.json();
}
