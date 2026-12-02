import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import {
  DEMO_COOKIE,
  demoProfiles,
  type DemoProfileKey,
} from "../lib/mode-demonstration.ts";
import { auth } from "./auth.ts";
import { AppError, ensure } from "./errors.ts";
import { demoAllowedByAdmin } from "./parametres.ts";

/** Mot de passe commun des comptes fictifs créés par scripts/seed.mjs. */
const DEMO_PASSWORD = "Emba-Essai-2026!";

/**
 * Le mode démonstration n’est proposé que si les données fictives sont autorisées
 * sur ce serveur (DEMO_SEED_ENABLED) ET si l’administrateur l’a laissé activé.
 */
export async function demoAvailable() {
  return (
    process.env.DEMO_SEED_ENABLED === "true" && (await demoAllowedByAdmin())
  );
}

export async function demoActive() {
  return (
    (await cookies()).get(DEMO_COOKIE)?.value === "1" && (await demoAvailable())
  );
}

export async function demoRequested(request: Request) {
  return (
    (request.headers.get("cookie") || "")
      .split(";")
      .some((part) => part.trim() === DEMO_COOKIE + "=1") &&
    (await demoAvailable())
  );
}

/** Connexion en un clic à un compte fictif, uniquement en mode démonstration. */
export async function demoSignIn(request: Request, key: DemoProfileKey) {
  ensure(
    await demoRequested(request),
    404,
    "INTROUVABLE",
    "Le mode démonstration n’est pas activé.",
  );
  const profile = demoProfiles.find((p) => p.key === key)!;
  try {
    await auth().api.signOut({ headers: request.headers });
  } catch {
    // Aucune session à fermer.
  }
  // « Nouveau candidat » : un compte fictif neuf, connecté directement après sa création.
  const response =
    key === "nouveau"
      ? await auth().api.signUpEmail({
          body: {
            name: "Candidat démo " + randomUUID().slice(0, 4).toUpperCase(),
            email: "demo-" + randomUUID().slice(0, 8) + "@example.test",
            password: randomUUID(),
          },
          headers: request.headers,
          asResponse: true,
        })
      : await auth().api.signInEmail({
          body: { email: profile.email, password: DEMO_PASSWORD },
          headers: request.headers,
          asResponse: true,
        });
  if (!response.ok)
    throw new AppError(
      409,
      "DEMO_INDISPONIBLE",
      "Ce compte de démonstration n’existe pas encore. Lancez « npm.cmd run db:seed » puis réessayez.",
    );
  const result = Response.json(
    { redirect: profile.landing },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  for (const cookie of response.headers.getSetCookie())
    result.headers.append("Set-Cookie", cookie);
  return result;
}
