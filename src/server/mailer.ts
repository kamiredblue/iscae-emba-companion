/**
 * Envoi d’e-mails réels (SMTP, par exemple Gmail) : convocations et décisions.
 * Configuration dans .env.local : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.
 * Les adresses fictives (.test, example.com…) ne sont jamais contactées.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { join } from "node:path";

export const mailConfigured = () =>
  !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** Domaines réservés aux essais (RFC 2606) : aucun envoi réel. */
export const fictitious = (email: string) =>
  /@(?:[^@]+\.)?(?:example\.(?:com|net|org)|example|test|invalid|localhost)$/i.test(
    email.trim(),
  );

let cached: Transporter | null = null;
function transporter() {
  if (cached) return cached;
  const port = Number(process.env.SMTP_PORT) || 465;
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  });
  return cached;
}

/** Message d’erreur compréhensible, sans secret. */
export function mailError(error: unknown) {
  const e = error as { code?: string; responseCode?: number; response?: string; message?: string };
  const text = `${e.response || e.message || ""}`;
  if (e.code === "EAUTH" || e.responseCode === 535 || /5\.7\.(8|9)|Application-specific password|Username and Password not accepted/i.test(text))
    return "Gmail refuse la connexion : il faut un « mot de passe d’application » Google (16 lettres) dans SMTP_PASS, pas le mot de passe habituel du compte.";
  if (e.code === "ECONNECTION" || e.code === "ETIMEDOUT" || e.code === "ESOCKET" || e.code === "EDNS")
    return "Serveur d’e-mail injoignable (connexion Internet ou pare-feu).";
  if (e.responseCode && e.responseCode >= 500)
    return "Adresse refusée par le serveur d’e-mail.";
  return "Envoi impossible pour le moment.";
}

export type MailAttachment = {
  filename: string;
  content: Buffer;
  contentType: string;
};
export type MailContent = {
  subject: string;
  html: string;
  text: string;
  attachments?: MailAttachment[];
};

export async function sendMail(message: MailContent & { to: string }) {
  const info = await transporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    attachments: [
      {
        filename: "iscae.png",
        path: join(process.cwd(), "public/brand/iscae-logo-print.png"),
        cid: "logo@iscae",
      },
      ...(message.attachments ?? []),
    ],
  });
  return info.messageId as string;
}

export async function verifyMail() {
  await transporter().verify();
}
