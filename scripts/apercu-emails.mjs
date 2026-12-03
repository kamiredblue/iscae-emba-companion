/**
 * Envoie un exemplaire de chaque e-mail aux candidats (données fictives) à une
 * adresse de relecture, avec les mêmes textes, pièces jointes et réglages SMTP
 * que le site. Rien n’est écrit en base.
 *
 *   npm run mail:apercu -- relecteur@exemple.ma
 *   npm run mail:apercu -- --local     (aucun envoi : fichiers HTML et PDF seulement)
 *
 * Les PDF correspondants sont aussi enregistrés dans .local/apercu-emails/.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { consignes, documentsAPresenter } from "../src/server/convocation-content.ts";
import { convocationBuffer, convocationFileName } from "../src/server/m2-exports.ts";
import { renderLetter } from "../src/server/admission-letter.ts";
import { convocationEmail, decisionEmail } from "../src/server/mail-templates.ts";
import { mailConfigured, mailError, sendMail } from "../src/server/mailer.ts";

const local = process.argv.includes("--local");
const to = process.argv.slice(2).find((a) => a.includes("@"));
if (!local && !to) {
  console.error("Indiquez l’adresse de relecture : npm run mail:apercu -- adresse@exemple.ma");
  process.exit(1);
}
if (!local && !mailConfigured()) {
  console.error("SMTP non configuré : renseignez SMTP_HOST, SMTP_USER et SMTP_PASS dans .env.local.");
  process.exit(1);
}
const site = process.env.APP_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";
const base = {
  candidat: "Younes Alaoui",
  candidat_code: "EMBA-7F3A21C4",
  session: "Concours Décembre 2026",
  campagne: "Executive MBA · Promotion 2027",
};
/** Instant correspondant à « h:m » à Casablanca, quel que soit le décalage en vigueur. */
const at = (day, h, m = 0) => {
  const guess = Date.UTC(2026, 11, day, h, m);
  const shown = new Date(guess).toLocaleString("en-GB", { timeZone: "Africa/Casablanca", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const [sh, sm] = shown.split(":").map(Number);
  return new Date(guess - ((sh - h) * 60 + (sm - m)) * 60000).toISOString();
};
const ecrit = {
  ...base,
  epreuve: "Épreuve écrite : analyse de cas",
  type: "ecrit",
  debut: at(14, 9),
  fin: at(14, 12),
  lieu: "Groupe ISCAE, Km 10 route de Nouaceur, Casablanca · Salle B12",
  commission: "Commission écrit",
  reference: "CONV-2026-7F3A21C4-01",
  accueil_minutes: 30,
  documents: documentsAPresenter,
  consignes: consignes("ecrit"),
  objet: "Convocation au concours d’entrée — Executive MBA",
  corps:
    "Nous avons le plaisir de vous informer que votre dossier de candidature à l’Executive MBA du Groupe ISCAE a été déclaré recevable. Vous êtes convoqué(e) à l’épreuve du concours d’entrée décrite ci-dessous. Nous vous remercions de vous présenter muni(e) des documents demandés et de respecter les consignes indiquées.",
};
const oral = {
  ...ecrit,
  epreuve: "Entretien de motivation",
  type: "oral",
  debut: at(18, 14, 30),
  fin: at(18, 15),
  lieu: "Groupe ISCAE, Casablanca · Salle du conseil",
  commission: "Jury A",
  reference: "CONV-2026-7F3A21C4-02",
  consignes: consignes("oral"),
};
const epreuves = [
  { libelle: ecrit.epreuve, type: "ecrit", debut: ecrit.debut },
  { libelle: oral.epreuve, type: "oral", debut: oral.debut },
];
const letter = (decision, reference) => ({
  reference,
  candidat: base.candidat,
  prenom: "Younes",
  candidat_code: base.candidat_code,
  session: base.session,
  campagne: base.campagne,
  decide_le: new Date().toISOString(),
  decision,
  epreuves,
});
const admis = letter("admis", "EMBA-ADM-2026-7F3A21C4-APERCU");
const refus = letter("non_admis", "EMBA-REP-2026-7F3A21C4-APERCU");

await mkdir(".local/apercu-emails", { recursive: true });
const convocation = async (snapshot, numero) => {
  const cv = { numero, generee_le: new Date().toISOString(), contenu_fige: snapshot };
  const pdf = await convocationBuffer(cv);
  await writeFile(".local/apercu-emails/" + convocationFileName(cv), pdf);
  return {
    ...convocationEmail({ ...snapshot, prenom: "Younes" }, site),
    attachments: [{ filename: convocationFileName(cv), content: pdf, contentType: "application/pdf" }],
  };
};
await writeFile(".local/apercu-emails/lettre-acceptation.pdf", await renderLetter(admis, false));
await writeFile(".local/apercu-emails/reponse-candidature.pdf", await renderLetter(refus, false));

const mails = [
  ["Convocation à l’épreuve écrite", await convocation(ecrit, 1)],
  ["Convocation à l’entretien oral", await convocation(oral, 2)],
  ["Admission", decisionEmail(admis, site)],
  ["Réponse négative", decisionEmail(refus, site)],
];
let failed = 0;
for (const [i, [name, mail]] of mails.entries()) {
  const subject = `[Aperçu ${i + 1}/${mails.length}] ${mail.subject}`;
  if (local) {
    const file = `.local/apercu-emails/email-${i + 1}.html`;
    await writeFile(file, mail.html.replace(/cid:logo@iscae/g, "../../public/brand/iscae-logo-print.png"));
    await writeFile(file.replace(/\.html$/, ".txt"), `${subject}\n\n${mail.text}`);
    console.log(`Écrit · ${name} → ${file}`);
    continue;
  }
  try {
    await sendMail({ to, ...mail, subject });
    console.log(`OK · ${name} → ${to}`);
  } catch (e) {
    failed++;
    console.log(`ÉCHEC · ${name} : ${mailError(e)}`);
  }
}
console.log("PDF enregistrés dans .local/apercu-emails/");
process.exit(failed ? 1 : 0);
