import PDFDocument from "pdfkit";
import { join } from "node:path";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { traceM2 } from "./m2-access.ts";
import { results, type ResultFilters } from "./m2-results.ts";
import { readConvocation } from "./m2-operations.ts";
import {
  prepareResults,
  resultsCsv,
  resultsPdf,
  resultsXlsx,
} from "./results-export.ts";
export { csvCell } from "./results-export.ts";
import QRCode from "qrcode";
import { convocationReference } from "./convocation-content.ts";
import {
  COULEURS,
  fillContent,
  withDefaults,
  type ModeleConvocation,
} from "../lib/modeles.ts";
import { hour, longDay } from "./mail-templates.ts";

export function attachment(bytes: Buffer, type: string, name: string) {
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
const FONTS = join(process.cwd(), "node_modules/@fontsource/noto-sans/files");
const fontFile = (weight: number) =>
  join(FONTS, "noto-sans-latin-" + weight + "-normal.woff");
// Logo officiel du Groupe ISCAE (bleu et or), détouré pour le papier blanc.
const LOGO_PRINT = join(process.cwd(), "public/brand/iscae-logo-print.png");
const INK = "#17233d",
  MUTED = "#5a687d",
  LINE = "#dde4ed";
type ConvocationSnapshot = {
  candidat: string;
  candidat_code: string;
  campagne: string;
  session: string;
  annee?: string | null;
  epreuve: string;
  type: string;
  debut: string;
  fin: string;
  lieu: string;
  objet: string;
  corps: string;
  modele_version: number;
  /** Modèle (textes déjà personnalisés) figé avec la convocation. */
  modele?: ModeleConvocation;
  reference?: string;
  accueil_minutes?: number;
  documents?: string[];
  consignes?: string[];
};
const casablanca = (v: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Date(v).toLocaleString("fr-FR", {
    timeZone: "Africa/Casablanca",
    ...options,
  });
const longDate = (v: string | Date) =>
  casablanca(v, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const hourMinute = (v: string | Date) =>
  casablanca(v, { hour: "2-digit", minute: "2-digit" });

/** Modèle d’une convocation : celui figé avec elle, sinon le texte par défaut. */
function modelOf(d: ConvocationSnapshot): ModeleConvocation {
  if (d.modele) return d.modele;
  const base = withDefaults(d.type === "oral" ? "convocation_oral" : "convocation_ecrit", null);
  return {
    ...base,
    introduction: d.corps || base.introduction,
    documents: d.documents ?? base.documents,
    consignes: d.consignes ?? base.consignes,
    accueilMinutes: d.accueil_minutes ?? base.accueilMinutes,
  };
}

function renderConvocation(
  d: ConvocationSnapshot,
  numero: number,
  issuedAt: string,
  demo: boolean,
) {
  const m = modelOf(d);
  const C = COULEURS[m.couleur] ?? COULEURS.or;
  const big = m.police === "grande" ? 1 : 0;
  const align = m.alignement === "gauche" ? "left" : "justify";
  const oral = d.type === "oral";
  return new Promise<Buffer>((resolve, reject) => {
    const reference =
      d.reference || convocationReference(d.candidat_code, d.debut, numero);
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: {
        Title: m.titre + " Executive MBA · " + reference,
        Author: "Groupe ISCAE · Executive MBA",
        Subject: d.objet,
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
      M = 50,
      inner = W - 2 * M;

    // En-tête : bande de couleur, logo (facultatif), titre du modèle.
    doc.rect(0, 0, W, 6).fill(C.accent);
    if (m.logo) doc.image(LOGO_PRINT, M, 28, { width: 120 });
    else
      doc
        .font("bold")
        .fontSize(13)
        .fillColor(C.principal)
        .text("GROUPE ISCAE", M, 44, { characterSpacing: 2 });
    const tx = 240,
      tw = W - M - tx;
    doc
      .font("bold")
      .fontSize(9)
      .fillColor(C.accentFonce)
      .text("EXECUTIVE MBA", tx, 34, {
        width: tw,
        align: "right",
        characterSpacing: 2.4,
      });
    doc
      .font("bold")
      .fontSize(27)
      .fillColor(C.principal)
      .text(m.titre, tx, 50, { width: tw, align: "right" });
    if (m.sousTitre)
      doc
        .font("regular")
        .fontSize(12.5)
        .fillColor(C.principal)
        .text(m.sousTitre, tx, doc.y + 2, { width: tw, align: "right" });
    doc
      .font("regular")
      .fontSize(8.5)
      .fillColor(MUTED)
      .text(d.annee ? "Session " + d.annee : d.campagne, tx, doc.y + 2, {
        width: tw,
        align: "right",
      });
    let y = Math.max(130, doc.y + 10);
    doc
      .moveTo(M, y)
      .lineTo(W - M, y)
      .lineWidth(1.4)
      .strokeColor(C.accent)
      .stroke();

    // Référence et date d’édition.
    y += 10;
    doc
      .font("semibold")
      .fontSize(9)
      .fillColor(C.principal)
      .text("Référence : " + reference, M, y, { width: inner / 2 });
    doc
      .font("regular")
      .fontSize(9)
      .fillColor(MUTED)
      .text("Éditée le " + longDate(issuedAt), M + inner / 2, y, {
        width: inner / 2,
        align: "right",
      });

    // Destinataire.
    y += 30;
    doc
      .font("bold")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text("CANDIDAT(E)", M, y, { characterSpacing: 1.6 });
    doc
      .font("bold")
      .fontSize(16)
      .fillColor(C.principal)
      .text(d.candidat, M, doc.y + 3, { width: inner });
    doc
      .font("regular")
      .fontSize(10)
      .fillColor(INK)
      .text("Identifiant candidat : " + d.candidat_code, M, doc.y + 2);

    // Texte du modèle.
    doc
      .font("regular")
      .fontSize(10.5 + big)
      .fillColor(INK)
      .text(m.introduction.replace(/'/g, "’"), M, doc.y + 12, {
        width: inner,
        lineGap: 3,
        align,
      });

    // Encadré « Votre épreuve » : jamais de jury (anonymat).
    const accueil = m.accueilMinutes;
    const welcome = new Date(new Date(d.debut).getTime() - accueil * 60000);
    const rows: [string, string][] = [
      ["Épreuve", d.epreuve],
      ["Date", longDate(d.debut)],
      oral
        ? ["Heure de passage", hourMinute(d.debut) + " (heure du Maroc)"]
        : [
            "Horaire",
            "de " + hourMinute(d.debut) + " à " + hourMinute(d.fin) + " (heure du Maroc)",
          ],
      ...(accueil > 0
        ? ([
            [
              "Accueil",
              "à partir de " + hourMinute(welcome) + ", soit " + accueil + " minutes avant",
            ],
          ] as [string, string][])
        : []),
      ["Lieu", d.lieu],
      ["Session", d.session],
    ];
    const pad = 15,
      labelW = 100,
      valueX = M + pad + labelW,
      valueW = inner - 2 * pad - labelW;
    doc.font("bold").fontSize(11 + big);
    const rowHeights = rows.map(
      ([, v]) => Math.max(doc.heightOfString(v, { width: valueW }), 14) + 4,
    );
    const cardY = doc.y + 14,
      cardH = pad + 20 + rowHeights.reduce((a, b) => a + b, 0) + pad - 4;
    doc
      .roundedRect(M, cardY, inner, cardH, 8)
      .lineWidth(1)
      .fillAndStroke(C.fond, C.bordure);
    doc
      .font("bold")
      .fontSize(8.5)
      .fillColor(C.accentFonce)
      .text(
        "VOTRE ÉPREUVE · " + (oral ? "ENTRETIEN ORAL" : "ÉPREUVE ÉCRITE SUR TABLE"),
        M + pad,
        cardY + pad,
        { characterSpacing: 1.6 },
      );
    y = cardY + pad + 20;
    rows.forEach(([label, value], i) => {
      doc
        .font("semibold")
        .fontSize(9)
        .fillColor(MUTED)
        .text(label, M + pad, y + 1.5, { width: labelW - 8 });
      doc
        .font("bold")
        .fontSize(11 + big)
        .fillColor(C.principal)
        .text(value, valueX, y, { width: valueW });
      y += rowHeights[i];
    });

    // Deux colonnes : pièces à présenter et consignes.
    const gap = 24,
      colW = (inner - gap) / 2,
      top = cardY + cardH + 16;
    const list = (title: string, items: string[], x: number) => {
      if (!items.length) return top;
      doc
        .font("bold")
        .fontSize(10.5 + big)
        .fillColor(C.principal)
        .text(title, x, top, { width: colW });
      let ly = doc.y + 5;
      for (const item of items) {
        doc.font("bold").fontSize(9 + big).fillColor(C.accent).text("•", x, ly);
        doc
          .font("regular")
          .fontSize(9 + big)
          .fillColor(INK)
          .text(item, x + 12, ly, { width: colW - 12, lineGap: 1.2 });
        ly = doc.y + 4;
      }
      return ly;
    };
    const bottom = Math.max(
      list("À présenter le jour de l’épreuve", m.documents, M),
      list("Consignes", m.consignes, M + colW + gap),
    );

    // Contact et code de vérification, en bas de page.
    let blockY = Math.max(bottom + 14, H - 150);
    if (blockY > H - 142) {
      doc.addPage({ size: "A4", margin: 0 });
      blockY = 60;
    }
    doc
      .moveTo(M, blockY)
      .lineTo(W - M, blockY)
      .lineWidth(0.8)
      .strokeColor(LINE)
      .stroke();
    const qrSize = m.qr ? 64 : 0,
      qrX = W - M - qrSize,
      qrY = blockY + 14,
      textW = inner - (m.qr ? qrSize + 30 : 0);
    if (m.contact) {
      doc
        .font("bold")
        .fontSize(10)
        .fillColor(C.principal)
        .text("Une question ?", M, blockY + 16, { width: textW });
      doc
        .font("regular")
        .fontSize(9)
        .fillColor(INK)
        .text(m.contact, M, doc.y + 4, { width: textW, lineGap: 2 });
    }
    if (m.qr) {
      const qr = QRCode.create(reference, { errorCorrectionLevel: "M" });
      const n = qr.modules.size,
        cell = qrSize / n;
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (qr.modules.get(r, c))
            doc.rect(qrX + c * cell, qrY + r * cell, cell + 0.02, cell + 0.02);
      doc.fill(C.principal);
      doc
        .font("regular")
        .fontSize(7)
        .fillColor(MUTED)
        .text("Code de vérification", qrX - 20, qrY + qrSize + 4, {
          width: qrSize + 40,
          align: "center",
        });
    }

    // Pied de page.
    const footY = H - 34;
    if (demo)
      doc
        .font("semibold")
        .fontSize(8)
        .fillColor("#8c2536")
        .text(
          "Mode démonstration : données fictives. Ce document ne vaut pas convocation officielle de l’ISCAE.",
          M,
          footY - 14,
          { width: inner, align: "center" },
        );
    doc
      .moveTo(M, footY)
      .lineTo(W - M, footY)
      .lineWidth(0.6)
      .strokeColor(LINE)
      .stroke();
    doc
      .font("regular")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(
        "Document personnel et nominatif · Convocation n° " +
          numero +
          (d.modele_version ? " · modèle v" + d.modele_version : " · aperçu du modèle"),
        M,
        footY + 8,
        { width: inner / 2 },
      )
      .text("Groupe ISCAE · Executive MBA", M + inner / 2, footY + 8, {
        width: inner / 2,
        align: "right",
      });

    // Filigrane du mode démonstration.
    if (demo) {
      doc.save();
      doc.rotate(-32, { origin: [W / 2, H / 2] });
      doc
        .font("bold")
        .fontSize(58)
        .fillColor(C.principal)
        .fillOpacity(0.06)
        .text("DÉMONSTRATION", -150, H / 2 - 36, {
          width: W + 300,
          align: "center",
          lineBreak: false,
        });
      doc.restore();
    }
    doc.end();
  });
}

/** Aperçu d’un modèle de convocation avec un candidat d’exemple. */
export function convocationPreview(
  code: "convocation_ecrit" | "convocation_oral",
  contenu: ModeleConvocation,
  values: Record<string, string>,
) {
  const oral = code === "convocation_oral";
  const debut = oral ? "2027-01-23T10:30:00+01:00" : "2027-01-16T09:00:00+01:00";
  const fin = oral ? "2027-01-23T11:00:00+01:00" : "2027-01-16T12:00:00+01:00";
  const modele = fillContent(contenu, {
    ...values,
    date: longDay(debut).toLowerCase(),
    heure: hour(debut),
  });
  return renderConvocation(
    {
      candidat: values.nom,
      candidat_code: values.code,
      campagne: "Session " + values.annee,
      session: values.session,
      annee: values.annee,
      epreuve: oral ? "Entretien oral" : "Épreuve écrite",
      type: oral ? "oral" : "ecrit",
      debut,
      fin,
      lieu: values.lieu,
      objet: modele.mailObjet,
      corps: modele.introduction,
      modele_version: 0,
      modele,
      reference: convocationReference(values.code, debut, 1),
    },
    1,
    new Date().toISOString(),
    true,
  );
}
/** PDF d’une convocation enregistrée (téléchargement ou pièce jointe de l’e-mail). */
export function convocationBuffer(
  cv: { numero: number; generee_le: string | Date; contenu_fige: unknown },
  demo = false,
) {
  return renderConvocation(
    cv.contenu_fige as ConvocationSnapshot,
    cv.numero,
    cv.generee_le instanceof Date ? cv.generee_le.toISOString() : String(cv.generee_le),
    demo,
  );
}
export const convocationFileName = (cv: { numero: number; contenu_fige: unknown }) => {
  const s = cv.contenu_fige as ConvocationSnapshot;
  return (
    "convocation-executive-mba-" +
    (s.reference || convocationReference(s.candidat_code, s.debut, cv.numero)) +
    ".pdf"
  );
};
export async function convocationPDF(actor: Actor, id: string, demo = false) {
  const cv = await readConvocation(actor, id);
  const snapshot = cv.contenu_fige as ConvocationSnapshot;
  return attachment(
    await renderConvocation(
      snapshot,
      cv.numero,
      cv.generee_le instanceof Date
        ? cv.generee_le.toISOString()
        : String(cv.generee_le),
      demo,
    ),
    "application/pdf",
    "convocation-executive-mba-" +
      (snapshot.reference ||
        convocationReference(
          snapshot.candidat_code,
          snapshot.debut,
          cv.numero,
        )) +
      ".pdf",
  );
}
export async function exportResults(
  actor: Actor,
  id: string,
  format: "csv" | "xlsx" | "pdf",
  filters: ResultFilters,
) {
  const data = await results(actor, id, filters);
  // Décisions déjà prises : elles remplissent la colonne « Décision » de l’Excel.
  const decisions = Object.fromEntries(
    (
      await query<{ candidature_id: string; decision: "admis" | "non_admis" }>(
        "SELECT candidature_id,decision FROM admission WHERE session_id=$1",
        [id],
      )
    ).map((r) => [r.candidature_id, r.decision]),
  );
  const prepared = prepareResults({ ...data, decisions }, filters);
  const rows = prepared.rows;
  let bytes: Buffer, type: string;
  if (format === "csv") {
    bytes = resultsCsv(prepared);
    type = "text/csv; charset=utf-8";
  } else if (format === "xlsx") {
    bytes = await resultsXlsx(prepared);
    type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  } else {
    bytes = await resultsPdf(prepared);
    type = "application/pdf";
  }
  await transaction((c) =>
    traceM2(c, actor, "resultats_exportes", "session_concours", id, null, {
      format,
      filtres: filters,
      lignes: rows.length,
    }),
  );
  const slug = String(data.session.libelle)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return attachment(bytes, type, `resultats-${slug || "session"}.${format}`);
}
