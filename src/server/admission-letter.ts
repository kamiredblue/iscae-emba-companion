/**
 * Courriers de décision (PDF) : lettre d’acceptation ou réponse négative.
 * Aucune note n’y figure. Textes proposés pour la démonstration : formulation,
 * signataire et prochaines étapes à valider par l’ISCAE.
 */
import PDFDocument from "pdfkit";
import { join } from "node:path";

const FONTS = join(process.cwd(), "node_modules/@fontsource/noto-sans/files");
const fontFile = (weight: number) =>
  join(FONTS, "noto-sans-latin-" + weight + "-normal.woff");
const LOGO = join(process.cwd(), "public/brand/iscae-logo-print.png");
const NAVY = "#0c1a3a",
  GOLD = "#caa51e",
  GOLD_DARK = "#8a6a17",
  INK = "#17233d",
  MUTED = "#5a687d",
  CREAM = "#fcf5e4",
  CREAM_BORDER = "#e7cf8a";

export type LetterSnapshot = {
  reference: string;
  candidat: string;
  prenom: string;
  candidat_code: string;
  session: string;
  campagne: string;
  decide_le: string;
  /** Absent dans les lettres créées avant la migration 009 : admission. */
  decision?: "admis" | "non_admis";
  /** Épreuves passées par le candidat (sans note), pour personnaliser le courrier. */
  epreuves?: { libelle: string; type: string; debut: string | null }[];
};
const longDate = (v: string | Date) =>
  new Date(v).toLocaleDateString("fr-FR", {
    timeZone: "Africa/Casablanca",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
/** « « Analyse de cas » le 14 décembre 2026 et « Entretien de motivation » le 18 décembre 2026 » */
export function epreuvesPhrase(list: NonNullable<LetterSnapshot["epreuves"]>) {
  const parts = list.map(
    (e) => "« " + e.libelle + " »" + (e.debut ? " le " + longDate(e.debut) : ""),
  );
  return parts.length > 1
    ? parts.slice(0, -1).join(", ") + " et " + parts[parts.length - 1]
    : (parts[0] ?? "");
}
/** « du Concours Décembre 2026 » ou « du concours d’entrée « Session X » ». */
export const concoursDe = (session: string) =>
  /^concours\b/i.test(session.trim())
    ? "du " + session.trim()
    : "du concours d’entrée « " + session.trim() + " »";
/** Espaces insécables de la typographie française : « oui » ; question ? */
export const typo = (s: string) =>
  s.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
export const NEXT_AFTER_REFUSAL = [
  "Si votre projet reste d’actualité, vous pourrez présenter une nouvelle candidature lors d’une prochaine campagne.",
  "La coordination de l’Executive MBA reste à votre écoute pour toute question : il suffit de répondre à notre e-mail.",
];
export const NEXT_STEPS = [
  "Confirmez votre inscription auprès de la coordination Executive MBA.",
  "Transmettez les pièces administratives demandées (originaux des diplômes, CIN, photo).",
  "Réglez les frais de scolarité selon les modalités qui vous seront communiquées.",
  "Préparez la rentrée : le calendrier et le lieu des premiers cours vous seront envoyés.",
];

export function renderLetter(d: LetterSnapshot, demo: boolean) {
  const refused = d.decision === "non_admis";
  const after = d.epreuves?.length ? epreuvesPhrase(d.epreuves) : "";
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: {
        Title: (refused ? "Réponse à votre candidature · " : "Lettre d’acceptation · ") + d.reference,
        Author: "Groupe ISCAE · Executive MBA",
        Subject: refused ? "Candidature à l’Executive MBA" : "Admission à l’Executive MBA",
      },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.registerFont("regular", fontFile(400));
    doc.registerFont("semibold", fontFile(600));
    doc.registerFont("bold", fontFile(700));
    const W = doc.page.width,
      H = doc.page.height,
      M = 58,
      inner = W - 2 * M;

    // Bandeau doré, logo et intitulé.
    doc.rect(0, 0, W, 7).fill(refused ? NAVY : GOLD);
    doc.rect(0, 7, 7, H - 7).fill(NAVY);
    doc.image(LOGO, M, 34, { width: 124 });
    doc.font("bold").fontSize(9).fillColor(GOLD_DARK).text("EXECUTIVE MBA", M + 200, 42, { width: inner - 200, align: "right", characterSpacing: 2.6 });
    doc.font("bold").fontSize(refused ? 22 : 26).fillColor(NAVY).text(refused ? "Réponse à votre candidature" : "Lettre d’acceptation", M + 120, refused ? 62 : 58, { width: inner - 120, align: "right" });
    doc.font("regular").fontSize(10).fillColor(MUTED).text(d.campagne, M + 120, 94, { width: inner - 120, align: "right" });
    let y = 132;
    doc.moveTo(M, y).lineTo(W - M, y).lineWidth(1.3).strokeColor(GOLD).stroke();

    // Référence, lieu et date.
    y += 14;
    doc.font("semibold").fontSize(9).fillColor(NAVY).text("Référence : " + d.reference, M, y, { width: inner / 2 });
    doc.font("regular").fontSize(9).fillColor(MUTED).text("Casablanca, le " + longDate(d.decide_le), M + inner / 2, y, { width: inner / 2, align: "right" });

    // Destinataire.
    y += 40;
    doc.font("bold").fontSize(7.5).fillColor(MUTED).text("À L’ATTENTION DE", M, y, { characterSpacing: 1.6 });
    doc.font("bold").fontSize(17).fillColor(NAVY).text(d.candidat, M, doc.y + 4, { width: inner });
    doc.font("regular").fontSize(9.5).fillColor(INK).text("Identifiant candidat : " + d.candidat_code, M, doc.y + 2);

    // Objet.
    y = doc.y + 22;
    doc.font("semibold").fontSize(10.5).fillColor(NAVY).text(refused ? "Objet : votre candidature au programme Executive MBA" : "Objet : admission au programme Executive MBA", M, y, { width: inner });

    // Corps.
    const body = refused
      ? [
          "Madame, Monsieur,",
          `Nous vous remercions de l’intérêt que vous portez à l’Executive MBA du Groupe ISCAE et du temps que vous avez consacré aux épreuves ${concoursDe(d.session)}${after ? " (" + after + ")" : ""}.`,
          "Après un examen attentif de l’ensemble des candidatures et délibération du jury, nous avons le regret de vous informer que votre candidature n’a pas été retenue pour cette promotion.",
          "Le nombre de places étant limité, cette décision résulte d’un choix difficile parmi des profils de grande qualité. Elle ne remet en cause ni la valeur de votre parcours, ni l’intérêt de votre projet professionnel.",
          "Nous vous souhaitons pleine réussite dans la suite de votre parcours.",
        ]
      : [
          "Madame, Monsieur,",
          `Nous avons le plaisir de vous informer qu’à l’issue ${concoursDe(d.session)}${after ? " (" + after + ")" : ""}, le jury de l’Executive MBA du Groupe ISCAE a retenu votre candidature. Vous êtes admis(e) au programme Executive MBA.`,
          "Cette admission récompense la qualité de votre parcours et de votre projet professionnel. Elle deviendra définitive après la confirmation de votre inscription et l’accomplissement des formalités décrites ci-dessous.",
          "Toute l’équipe de l’Executive MBA vous adresse ses plus sincères félicitations et se réjouit de vous accueillir prochainement.",
        ];
    doc.font("regular").fontSize(10.5).fillColor(INK);
    doc.text(typo(body.join("\n\n")), M, doc.y + 14, { width: inner, lineGap: 3.2, align: "justify" });

    // Prochaines étapes.
    y = doc.y + 20;
    const steps = refused ? NEXT_AFTER_REFUSAL : NEXT_STEPS;
    const stepsText = typo(steps.map((s, i) => `${i + 1}.  ${s}`).join("\n"));
    doc.font("regular").fontSize(9.8);
    const bh = doc.heightOfString(stepsText, { width: inner - 40, lineGap: 4 }) + 46;
    doc.roundedRect(M, y, inner, bh, 8).fillAndStroke(refused ? "#f4f6fa" : CREAM, refused ? "#dde4ed" : CREAM_BORDER);
    doc.font("bold").fontSize(8).fillColor(refused ? NAVY : GOLD_DARK).text(refused ? "ET MAINTENANT ?" : "VOS PROCHAINES ÉTAPES", M + 20, y + 14, { characterSpacing: 1.6 });
    doc.font("regular").fontSize(9.8).fillColor(INK).text(stepsText, M + 20, y + 32, { width: inner - 40, lineGap: 4 });

    // Signature.
    y += bh + 30;
    doc.font("regular").fontSize(10.5).fillColor(INK).text("Veuillez agréer, Madame, Monsieur, l’expression de nos salutations distinguées.", M, y, { width: inner });
    y = doc.y + 26;
    doc.font("semibold").fontSize(10.5).fillColor(NAVY).text("La Coordination de l’Executive MBA", M + inner / 2, y, { width: inner / 2, align: "right" });
    doc.font("regular").fontSize(9).fillColor(MUTED).text("Groupe ISCAE", M + inner / 2, doc.y + 2, { width: inner / 2, align: "right" });

    if (demo) {
      doc.save();
      doc.rotate(-30, { origin: [W / 2, H / 2] });
      doc.font("bold").fontSize(70).fillColor(GOLD).fillOpacity(0.08).text("DÉMONSTRATION", -100, H / 2 - 40, { width: W + 200, align: "center", lineBreak: false });
      doc.restore();
      doc.fillOpacity(1);
    }

    // Pied de page.
    doc.moveTo(M, H - 58).lineTo(W - M, H - 58).lineWidth(0.6).strokeColor("#dde4ed").stroke();
    doc.font("regular").fontSize(7.8).fillColor(MUTED).text(
      `Groupe ISCAE · Executive MBA — Courrier ${d.reference}, établi le ${longDate(d.decide_le)}. Ce document est personnel et téléchargeable depuis l’espace candidat.`,
      M,
      H - 48,
      { width: inner, align: "center" },
    );
    doc.end();
  });
}
