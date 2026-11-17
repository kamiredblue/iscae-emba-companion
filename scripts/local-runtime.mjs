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
