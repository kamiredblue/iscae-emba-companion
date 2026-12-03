/**
 * Envoi de la convocation par e-mail : message personnalisé (prénom, épreuve,
 * date, lieu, consignes) et convocation officielle en pièce jointe (PDF).
 */
import type { Actor } from "./auth.ts";
import { query } from "./db.ts";
import {
  ACCUEIL_MINUTES,
  consignes,
  convocationReference,
  documentsAPresenter,
} from "./convocation-content.ts";
import { convocationBuffer, convocationFileName } from "./m2-exports.ts";
import { queueConvocation } from "./m2-operations.ts";
import { convocationEmail, type ConvocationMail } from "./mail-templates.ts";
import { deliver, siteUrl } from "./outbox.ts";

export async function sendConvocation(
  actor: Actor,
  id: string,
  demo: boolean,
  retry = false,
) {
  // Contrôle des droits et mise en file sans doublon.
  const message = await queueConvocation(actor, id);
  const [cv] = await query<{
    numero: number;
    generee_le: string | Date;
    // Contenu figé de la convocation (voir m2-operations.ts).
    contenu_fige: Record<string, any>;
    email: string;
    name: string;
    prenom: string | null;
  }>(
    `SELECT cv.numero,cv.generee_le,cv.contenu_fige,u.email,u.name,
      (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id
        WHERE r.candidature_id=d.id AND q.code='prenom') AS prenom
     FROM convocation cv JOIN affectation a ON a.id=cv.affectation_id JOIN candidature d ON d.id=a.candidature_id
     JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id WHERE cv.id=$1`,
    [id],
  );
  // Les convocations anciennes n’ont pas tous les champs : valeurs par défaut ci-dessous.
  const s = cv.contenu_fige as Partial<ConvocationMail> & Omit<ConvocationMail, "reference" | "accueil_minutes" | "documents" | "consignes" | "prenom">;
  const etat = await deliver(
    actor,
    { id: message.id, etat: message.etat },
    cv.email,
    async () => ({
      ...convocationEmail(
        {
          ...s,
          prenom: (cv.prenom || String(cv.name).split(" ")[0] || "").trim(),
          debut: new Date(s.debut).toISOString(),
          fin: new Date(s.fin).toISOString(),
          reference: s.reference || convocationReference(s.candidat_code, s.debut, cv.numero),
          accueil_minutes: s.accueil_minutes ?? ACCUEIL_MINUTES,
          documents: s.documents ?? documentsAPresenter,
          consignes: s.consignes ?? consignes(s.type),
        },
        siteUrl(),
      ),
      attachments: [
        {
          filename: convocationFileName(cv),
          content: await convocationBuffer(cv),
          contentType: "application/pdf",
        },
      ],
    }),
    { action: "convocation_envoi", cible: "convocation", id },
    demo,
    retry,
  );
  return { ...message, etat };
}
