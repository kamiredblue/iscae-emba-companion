/**
 * Courriers de décision (PDF) : lettre d’acceptation ou réponse négative.
 * Aucune note n’y figure. Textes proposés pour la démonstration : formulation,
 * signataire et prochaines étapes à valider par l’ISCAE.
 */
import PDFDocument from "pdfkit";
import { join } from "node:path";
import {
  COULEURS,
  fillContent,
  withDefaults,
  type ModeleLettre,
} from "../lib/modeles.ts";

const FONTS = join(process.cwd(), "node_modules/@fontsource/noto-sans/files");
const fontFile = (weight: number) =>
  join(FONTS, "noto-sans-latin-" + weight + "-normal.woff");
const LOGO = join(process.cwd(), "public/brand/iscae-logo-print.png");
const INK = "#17233d",
  MUTED = "#5a687d";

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
  /** Année universitaire de la session, par exemple « 2026/2027 ». */
  annee?: string | null;
  /** Modèle de lettre d’acceptation (textes personnalisés), figé avec la décision. */
  modele?: ModeleLettre;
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

/** Courrier par défaut des lettres créées avant les modèles modifiables. */
function legacyModel(d: LetterSnapshot, after: string): ModeleLettre {
  const base = withDefaults("lettre_acceptation", null);
  if (d.decision === "non_admis")
    return {
      ...base,
      titre: "Réponse à votre candidature",
      objet: "Objet : votre candidature au programme Executive MBA",
      corps: [
        "Madame, Monsieur,",
        `Nous vous remercions de l’intérêt que vous portez à l’Executive MBA du Groupe ISCAE et du temps que vous avez consacré aux épreuves ${concoursDe(d.session)}${after ? " (" + after + ")" : ""}.`,
        "Après un examen attentif de l’ensemble des candidatures et délibération du jury, nous avons le regret de vous informer que votre candidature n’a pas été retenue pour cette promotion.",
        "Le nombre de places étant limité, cette décision résulte d’un choix difficile parmi des profils de grande qualité. Elle ne remet en cause ni la valeur de votre parcours, ni l’intérêt de votre projet professionnel.",
        "Nous vous souhaitons pleine réussite dans la suite de votre parcours.",
      ].join("\n\n"),
      etapesTitre: "ET MAINTENANT ?",
      etapes: NEXT_AFTER_REFUSAL,
    };
  return fillContent(base, {
    prenom: d.prenom,
    nom: d.candidat,
    annee: d.annee || d.session,
    session: d.session,
    code: d.candidat_code,
  });
}

export function renderLetter(d: LetterSnapshot, demo: boolean) {
  const refused = d.decision === "non_admis";
  const after = d.epreuves?.length ? epreuvesPhrase(d.epreuves) : "";
  // Lettre d’acceptation : texte et mise en page du modèle figé avec la décision.
  const m = !refused && d.modele ? d.modele : legacyModel(d, after);
  const C = COULEURS[m.couleur] ?? COULEURS.or;
  const big = m.police === "grande" ? 1 : 0;
  const align = m.alignement === "gauche" ? "left" : "justify";
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: {
        Title: m.titre + " · " + d.reference,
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

    // Bandeau, logo (facultatif) et intitulé.
    doc.rect(0, 0, W, 7).fill(refused ? C.principal : C.accent);
    doc.rect(0, 7, 7, H - 7).fill(C.principal);
    if (m.logo) doc.image(LOGO, M, 34, { width: 124 });
    else doc.font("bold").fontSize(13).fillColor(C.principal).text("GROUPE ISCAE", M, 50, { characterSpacing: 2 });
    doc.font("bold").fontSize(9).fillColor(C.accentFonce).text("EXECUTIVE MBA", M + 200, 42, { width: inner - 200, align: "right", characterSpacing: 2.6 });
    doc.font("bold").fontSize(m.titre.length > 22 ? 22 : 26).fillColor(C.principal).text(m.titre, M + 120, m.titre.length > 22 ? 62 : 58, { width: inner - 120, align: "right" });
    doc.font("regular").fontSize(10).fillColor(MUTED).text(d.annee ? "Session " + d.annee : d.campagne, M + 120, 94, { width: inner - 120, align: "right" });
    let y = 132;
    doc.moveTo(M, y).lineTo(W - M, y).lineWidth(1.3).strokeColor(C.accent).stroke();

    // Référence, lieu et date.
    y += 14;
    doc.font("semibold").fontSize(9).fillColor(C.principal).text("Référence : " + d.reference, M, y, { width: inner / 2 });
    doc.font("regular").fontSize(9).fillColor(MUTED).text("Casablanca, le " + longDate(d.decide_le), M + inner / 2, y, { width: inner / 2, align: "right" });

    // Destinataire.
    y += 40;
    doc.font("bold").fontSize(7.5).fillColor(MUTED).text("À L’ATTENTION DE", M, y, { characterSpacing: 1.6 });
    doc.font("bold").fontSize(17).fillColor(C.principal).text(d.candidat, M, doc.y + 4, { width: inner });
    doc.font("regular").fontSize(9.5).fillColor(INK).text("Identifiant candidat : " + d.candidat_code, M, doc.y + 2);

    // Objet.
    y = doc.y + 22;
    if (m.objet) doc.font("semibold").fontSize(10.5 + big).fillColor(C.principal).text(m.objet, M, y, { width: inner });
    else doc.y = y;

    // Corps.
    doc.font("regular").fontSize(10.5 + big).fillColor(INK);
    doc.text(typo(m.corps), M, doc.y + 14, { width: inner, lineGap: 3.2, align });

    // Prochaines étapes.
    y = doc.y + 20;
    if (m.etapes.length) {
      const stepsText = typo(m.etapes.map((s, i) => `${i + 1}.  ${s}`).join("\n"));
      doc.font("regular").fontSize(9.8 + big);
      const bh = doc.heightOfString(stepsText, { width: inner - 40, lineGap: 4 }) + 46;
      doc.roundedRect(M, y, inner, bh, 8).fillAndStroke(refused ? "#f4f6fa" : C.fond, refused ? "#dde4ed" : C.bordure);
      doc.font("bold").fontSize(8).fillColor(refused ? C.principal : C.accentFonce).text(m.etapesTitre || "PROCHAINES ÉTAPES", M + 20, y + 14, { characterSpacing: 1.6 });
      doc.font("regular").fontSize(9.8 + big).fillColor(INK).text(stepsText, M + 20, y + 32, { width: inner - 40, lineGap: 4 });
      y += bh;
    }

    // Signature.
    y += 30;
    if (m.formule) {
      doc.font("regular").fontSize(10.5 + big).fillColor(INK).text(m.formule, M, y, { width: inner });
      y = doc.y + 26;
    }
    doc.font("semibold").fontSize(10.5).fillColor(C.principal).text(m.signature, M + inner / 2, y, { width: inner / 2, align: "right" });
    if (m.signatureSous) doc.font("regular").fontSize(9).fillColor(MUTED).text(m.signatureSous, M + inner / 2, doc.y + 2, { width: inner / 2, align: "right" });

    if (demo) {
      doc.save();
      doc.rotate(-30, { origin: [W / 2, H / 2] });
      doc.font("bold").fontSize(70).fillColor(C.accent).fillOpacity(0.08).text("DÉMONSTRATION", -100, H / 2 - 40, { width: W + 200, align: "center", lineBreak: false });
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

/** Aperçu d’un modèle de lettre d’acceptation avec un candidat d’exemple. */
export function letterPreview(contenu: ModeleLettre, values: Record<string, string>) {
  return renderLetter(
    {
      reference: "EMBA-ADM-2027-EXEMPLE",
      candidat: values.nom,
      prenom: values.prenom,
      candidat_code: values.code,
      session: values.session,
      campagne: "Session " + values.annee,
      annee: values.annee,
      decide_le: new Date().toISOString(),
      decision: "admis",
      modele: fillContent(contenu, values),
    },
    true,
  );
}
