/**
 * Envois aux candidats :
 * - convocation par e-mail (message personnalisé et convocation PDF jointe) ;
 * - lettre de présélection (e-mail écrit par la Coordination Concours).
 */
import { z } from "zod";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { sessionFor, traceM2 } from "./m2-access.ts";
import {
  ACCUEIL_MINUTES,
  consignes,
  convocationReference,
  documentsAPresenter,
} from "./convocation-content.ts";
import { convocationBuffer, convocationFileName } from "./m2-exports.ts";
import { queueConvocation } from "./m2-operations.ts";
import {
  convocationEmail,
  preselectionEmail,
  type ConvocationMail,
} from "./mail-templates.ts";
import { deliver, siteUrl } from "./outbox.ts";
import { saveTemplate, templateFor } from "./modeles.ts";
import { fillTemplate } from "../lib/modeles.ts";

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
  const s = cv.contenu_fige as Partial<ConvocationMail> &
    Omit<ConvocationMail, "reference" | "accueil_minutes" | "documents" | "consignes" | "prenom"> & {
      modele?: { mailObjet?: string; mailIntro?: string };
    };
  const etat = await deliver(
    actor,
    { id: message.id, etat: message.etat },
    cv.email,
    async () => ({
      ...convocationEmail(
        {
          ...s,
          prenom: (s.prenom || cv.prenom || String(cv.name).split(" ")[0] || "").trim(),
          debut: new Date(s.debut).toISOString(),
          fin: new Date(s.fin).toISOString(),
          reference: s.reference || convocationReference(s.candidat_code, s.debut, cv.numero),
          accueil_minutes: s.accueil_minutes ?? ACCUEIL_MINUTES,
          documents: s.documents ?? documentsAPresenter,
          consignes: s.consignes ?? consignes(s.type),
          mailObjet: s.modele?.mailObjet,
          mailIntro: s.modele?.mailIntro,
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

/* ------------------------------ Présélection ------------------------------ */

export const preselectionSchema = z
  .object({
    candidatureIds: z.array(z.uuid()).min(1).max(500),
    /** Texte modifié juste avant l’envoi : il devient la nouvelle version du modèle. */
    objet: z.string().trim().min(1).max(200).optional(),
    message: z.string().trim().min(1).max(6000).optional(),
    renvoyer: z.boolean().default(false),
  })
  .strict();

type Recipient = {
  candidature_id: string;
  email: string;
  name: string;
  prenom: string | null;
  nom: string | null;
  code: string;
  message_id: string;
  etat: string;
  modele_id: string | null;
};

/**
 * Envoie la lettre de présélection aux candidats cochés (dossiers recevables de
 * la session). Un candidat ne la reçoit qu’une fois ; un envoi en échec peut
 * être relancé.
 */
export async function sendPreselection(
  actor: Actor,
  sessionId: string,
  input: z.infer<typeof preselectionSchema>,
  demo: boolean,
) {
  const ids = [...new Set(input.candidatureIds)];
  // Texte modifié dans la fenêtre d’envoi : enregistré comme nouvelle version du modèle.
  if (input.objet || input.message) {
    const current = await transaction((c) => templateFor(c, "preselection"));
    await saveTemplate(actor, "preselection", {
      objet: input.objet ?? current.contenu.objet,
      message: input.message ?? current.contenu.message,
    });
  }
  const { template, annee, rows } = await transaction(async (c) => {
    const s = await sessionFor(c, actor, sessionId, true);
    const template = await templateFor(c, "preselection");
    const annee =
      (await c.query("SELECT annee FROM campagne WHERE id=$1", [s.campagne_id])).rows[0]?.annee ?? "";
    const people = (
      await c.query(
        `SELECT d.id,ca.compte_id FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id
         WHERE d.id=ANY($1::uuid[]) AND d.campagne_id=$2 AND d.statut='recevable'`,
        [ids, s.campagne_id],
      )
    ).rows;
    ensure(
      people.length === ids.length,
      422,
      "DOSSIER_NON_RECEVABLE",
      "Un candidat coché n’a pas de dossier recevable dans cette session.",
    );
    for (const p of people) {
      const created = (
        await c.query(
          `INSERT INTO message_sortant(destinataire_id,type,dedup_cle,candidature_id,modele_id)
           VALUES($1,'preselection',$2,$3,$4) ON CONFLICT(dedup_cle) DO NOTHING RETURNING id`,
          [p.compte_id, "preselection:" + p.id, p.id, template.id],
        )
      ).rows[0];
      if (created)
        await traceM2(c, actor, "preselection_mise_en_file", "candidature", p.id, null, {
          message_id: created.id,
          modele_version: template.version,
        });
    }
    const rows = (
      await c.query<Recipient>(
        `SELECT d.id AS candidature_id,u.email,u.name,ca.code_candidat AS code,m.id AS message_id,m.etat,m.modele_id,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='prenom') AS prenom,
          (SELECT r.valeur #>> '{}' FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=d.id AND q.code='nom') AS nom
         FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
         JOIN message_sortant m ON m.dedup_cle='preselection:'||d.id::text
         WHERE d.id=ANY($1::uuid[])`,
        [ids],
      )
    ).rows;
    return { template, annee: String(annee), rows };
  });
  const sent: { candidature_id: string; etat: string }[] = [];
  for (const r of rows) {
    const full = [r.prenom, r.nom].filter(Boolean).join(" ").trim() || r.name;
    const values = {
      prenom: (r.prenom || full.split(" ")[0] || "").trim(),
      nom: full,
      annee,
      session: "Concours Executive MBA " + annee,
      code: r.code,
    };
    const etat = await deliver(
      actor,
      { id: r.message_id, etat: r.etat },
      r.email,
      () =>
        preselectionEmail(
          {
            objet: fillTemplate(template.contenu.objet, values),
            message: fillTemplate(template.contenu.message, values),
            code: r.code,
            annee,
          },
          siteUrl(),
        ),
      { action: "preselection_envoi", cible: "candidature", id: r.candidature_id },
      demo,
      input.renvoyer,
    );
    sent.push({ candidature_id: r.candidature_id, etat });
  }
  return { items: sent, modele_version: template.version };
}
