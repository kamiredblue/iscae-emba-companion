/**
 * Envoi d’un message de la file (message_sortant) : convocation ou décision.
 * Les adresses d’essai ne sont jamais contactées, le mode démonstration simule
 * l’envoi, et un message déjà traité n’est renvoyé que sur demande explicite
 * après un échec.
 */
import type { Actor } from "./auth.ts";
import { transaction } from "./db.ts";
import { traceM2 } from "./m2-access.ts";
import {
  fictitious,
  mailConfigured,
  mailError,
  sendMail,
  type MailContent,
} from "./mailer.ts";

export const siteUrl = () =>
  process.env.APP_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";

/** États finaux : rien n’est renvoyé, sauf un échec si la coordination le demande. */
const DONE = new Set(["envoye", "adresse_fictive", "simule"]);

export async function deliver(
  actor: Actor,
  message: { id: string; etat: string | null },
  email: string,
  build: () => Promise<MailContent> | MailContent,
  trace: { action: string; cible: string; id: string },
  demo: boolean,
  retry = false,
) {
  const current = message.etat ?? "a_traiter";
  if (DONE.has(current) || (current === "echec" && !retry)) return current;
  let etat: string,
    erreur: string | null = null,
    reference: string | null = null;
  if (fictitious(email)) {
    etat = "adresse_fictive";
    erreur = "Adresse d’essai : aucun e-mail réel n’est envoyé.";
  } else if (demo) {
    etat = "simule";
    erreur = "Mode démonstration : envoi simulé.";
  } else if (!mailConfigured()) {
    etat = "echec";
    erreur = "Envoi d’e-mails non configuré (SMTP_HOST, SMTP_USER, SMTP_PASS).";
  } else {
    try {
      reference = await sendMail({ to: email, ...(await build()) });
      etat = "envoye";
    } catch (e) {
      etat = "echec";
      erreur = mailError(e);
    }
  }
  await transaction(async (c) => {
    await c.query(
      "UPDATE message_sortant SET etat=$2,erreur=$3,reference_externe=COALESCE($4,reference_externe),tentatives=tentatives+1,derniere_tentative=now() WHERE id=$1",
      [message.id, etat, erreur, reference],
    );
    await traceM2(c, actor, trace.action, trace.cible, trace.id, null, { etat });
  });
  return etat;
}
