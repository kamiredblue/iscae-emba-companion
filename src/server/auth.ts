import { betterAuth } from "better-auth";
import { db, query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";

let instance: ReturnType<typeof createAuth> | undefined;
function createAuth() {
  if (
    !process.env.BETTER_AUTH_SECRET ||
    process.env.BETTER_AUTH_SECRET.length < 32
  )
    throw new Error("BETTER_AUTH_SECRET doit contenir au moins 32 caractères.");
  if (!process.env.BETTER_AUTH_URL)
    throw new Error("BETTER_AUTH_URL manquante.");
  return betterAuth({
    appName: "ISCAE EMBA Companion",
    database: db(),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    advanced: { database: { generateId: "uuid" } },
    session: {
      expiresIn: 60 * 60 * 8,
      updateAge: 60 * 60,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 30,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await transaction(async (client) => {
              await client.query(
                "INSERT INTO compte(id) VALUES($1) ON CONFLICT DO NOTHING",
                [user.id],
              );
              await client.query(
                "INSERT INTO compte_role(compte_id,role) VALUES($1,'candidat') ON CONFLICT DO NOTHING",
                [user.id],
              );
              await client.query(
                "INSERT INTO candidat(compte_id) VALUES($1) ON CONFLICT DO NOTHING",
                [user.id],
              );
            });
          },
        },
      },
    },
  });
}
export function auth() {
  return (instance ??= createAuth());
}
export type Actor = {
  id: string;
  name: string;
  email: string;
  roles: string[];
  candidateId: string | null;
  candidateCode: string | null;
  /** Date de la photo de profil (pour rafraîchir l’image), ou null sans photo. */
  photoVersion: string | null;
};
export async function identity(headers: Headers): Promise<Actor> {
  const session = await auth().api.getSession({ headers });
  ensure(session, 401, "SESSION_REQUISE", "Connectez-vous pour continuer.");
  const [row] = await query(
    `SELECT u.id,u.name,u.email,c.actif,
    ARRAY(SELECT role FROM compte_role WHERE compte_id=u.id) AS roles,
    ca.id AS "candidateId",ca.code_candidat AS "candidateCode",
    (SELECT floor(extract(epoch FROM p.modifie_le))::text FROM photo_profil p WHERE p.compte_id=u.id) AS "photoVersion"
    FROM "user" u JOIN compte c ON c.id=u.id LEFT JOIN candidat ca ON ca.compte_id=u.id WHERE u.id=$1`,
    [session.user.id],
  );
  ensure(
    row?.actif,
    403,
    "COMPTE_INACTIF",
    "Compte désactivé ou habilitation absente.",
  );
  return row as Actor;
}
