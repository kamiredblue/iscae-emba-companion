import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import { join } from "node:path";
import type { Actor } from "./auth.ts";
import { transaction } from "./db.ts";
import { traceM2 } from "./m2-access.ts";
import { results, type ResultFilters } from "./m2-results.ts";
import { readConvocation } from "./m2-operations.ts";
import QRCode from "qrcode";
import {
  ACCUEIL_MINUTES,
  consignes as defaultConsignes,
  convocationReference,
  documentsAPresenter,
} from "./convocation-content.ts";

function document(title: string, lines: string[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      info: { Title: title, Author: "ISCAE EMBA Companion" },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.font(
      join(
        process.cwd(),
        "node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
      ),
    );
    const heading = () => {
      doc.fillColor("#102044").fontSize(19).text("ISCAE · EMBA Companion");
      doc.moveDown().fontSize(15).text(title);
      doc.moveDown();
    };
    heading();
    for (const line of lines) {
      doc.fontSize(10);
      const height = doc.heightOfString(line, { paragraphGap: 8 });
      // Keep a result record together when it fits on a fresh page.
      if (
        doc.y + height > doc.page.height - 64 &&
        height < doc.page.height - 230
      ) {
        doc.addPage();
        heading();
      }
      doc.fontSize(10).fillColor("#17233d").text(line, { paragraphGap: 8 });
    }
    doc.end();
  });
}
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
const date = (v: string) =>
  new Date(v).toLocaleString("fr-MA", { timeZone: "Africa/Casablanca" });
const FONTS = join(process.cwd(), "node_modules/@fontsource/noto-sans/files");
const fontFile = (weight: number) =>
  join(FONTS, "noto-sans-latin-" + weight + "-normal.woff");
// Logo officiel du Groupe ISCAE (bleu et or), détouré pour le papier blanc.
const LOGO_PRINT = join(process.cwd(), "public/brand/iscae-logo-print.png");
const NAVY = "#0c1a3a",
  GOLD = "#caa51e",
  GOLD_DARK = "#8a6a17",
  INK = "#17233d",
  MUTED = "#5a687d",
  CREAM = "#fcf5e4",
  CREAM_BORDER = "#e7cf8a",
  LINE = "#dde4ed";
type ConvocationSnapshot = {
  candidat: string;
  candidat_code: string;
  campagne: string;
  session: string;
  epreuve: string;
  type: string;
  debut: string;
  fin: string;
  lieu: string;
  commission: string;
  objet: string;
  corps: string;
  modele_version: number;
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

function renderConvocation(
  d: ConvocationSnapshot,
  numero: number,
  issuedAt: string,
  demo: boolean,
) {
  return new Promise<Buffer>((resolve, reject) => {
    const reference =
      d.reference || convocationReference(d.candidat_code, d.debut, numero);
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: {
        Title: "Convocation Executive MBA · " + reference,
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

    // En-tête : bande dorée, logo officiel, mention Executive MBA.
    doc.rect(0, 0, W, 6).fill(GOLD);
    doc.image(LOGO_PRINT, M, 28, { width: 120 });
    const tx = 240,
      tw = W - M - tx;
    doc
      .font("bold")
      .fontSize(9)
      .fillColor(GOLD_DARK)
      .text("EXECUTIVE MBA", tx, 34, {
        width: tw,
        align: "right",
        characterSpacing: 2.4,
      });
    doc
      .font("bold")
      .fontSize(27)
      .fillColor(NAVY)
      .text("Convocation", tx, 50, { width: tw, align: "right" });
    doc
      .font("regular")
      .fontSize(12.5)
      .fillColor(NAVY)
      .text("au concours d’entrée", tx, 86, { width: tw, align: "right" });
    doc
      .font("regular")
      .fontSize(8.5)
      .fillColor(MUTED)
      .text(d.campagne, tx, 106, { width: tw, align: "right" });
    let y = 130;
    doc
      .moveTo(M, y)
      .lineTo(W - M, y)
      .lineWidth(1.4)
      .strokeColor(GOLD)
      .stroke();

    // Référence et date d’édition.
    y += 10;
    doc
      .font("semibold")
      .fontSize(9)
      .fillColor(NAVY)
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
      .fillColor(NAVY)
      .text(d.candidat, M, doc.y + 3, { width: inner });
    doc
      .font("regular")
      .fontSize(10)
      .fillColor(INK)
      .text("Identifiant candidat : " + d.candidat_code, M, doc.y + 2);

    // Texte du modèle publié (versionné en base).
    doc
      .font("regular")
      .fontSize(10.5)
      .fillColor(INK)
      .text(d.corps.replace(/'/g, "’"), M, doc.y + 12, {
        width: inner,
        lineGap: 3,
        align: "justify",
      });

    // Encadré « Votre épreuve ».
    const accueil = d.accueil_minutes ?? ACCUEIL_MINUTES;
    const welcome = new Date(new Date(d.debut).getTime() - accueil * 60000);
    const rows: [string, string][] = [
      ["Épreuve", d.epreuve],
      ["Date", longDate(d.debut)],
      [
        "Horaire",
        "de " +
          hourMinute(d.debut) +
          " à " +
          hourMinute(d.fin) +
          " (heure du Maroc)",
      ],
      [
        "Accueil",
        "à partir de " +
          hourMinute(welcome) +
          ", soit " +
          accueil +
          " minutes avant le début",
      ],
      ["Lieu", d.lieu],
      ...(d.type === "oral"
        ? ([["Jury", d.commission]] as [string, string][])
        : []),
      ["Session", d.session],
    ];
    const pad = 15,
      labelW = 92,
      valueX = M + pad + labelW,
      valueW = inner - 2 * pad - labelW;
    doc.font("bold").fontSize(11);
    const rowHeights = rows.map(
      ([, v]) => Math.max(doc.heightOfString(v, { width: valueW }), 14) + 4,
    );
    const cardY = doc.y + 14,
      cardH = pad + 20 + rowHeights.reduce((a, b) => a + b, 0) + pad - 4;
    doc
      .roundedRect(M, cardY, inner, cardH, 8)
      .lineWidth(1)
      .fillAndStroke(CREAM, CREAM_BORDER);
    doc
      .font("bold")
      .fontSize(8.5)
      .fillColor(GOLD_DARK)
      .text(
        "VOTRE ÉPREUVE · " +
          (d.type === "oral"
            ? "ENTRETIEN ORAL DEVANT UN JURY"
            : "ÉPREUVE ÉCRITE SUR TABLE"),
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
        .fontSize(11)
        .fillColor(NAVY)
        .text(value, valueX, y, { width: valueW });
      y += rowHeights[i];
    });

    // Deux colonnes : pièces à présenter et consignes.
    const gap = 24,
      colW = (inner - gap) / 2,
      top = cardY + cardH + 16;
    const list = (title: string, items: string[], x: number) => {
      doc
        .font("bold")
        .fontSize(10.5)
        .fillColor(NAVY)
        .text(title, x, top, { width: colW });
      let ly = doc.y + 5;
      for (const item of items) {
        doc.font("bold").fontSize(9).fillColor(GOLD).text("•", x, ly);
        doc
          .font("regular")
          .fontSize(9)
          .fillColor(INK)
          .text(item, x + 12, ly, { width: colW - 12, lineGap: 1.2 });
        ly = doc.y + 4;
      }
      return ly;
    };
    const bottom = Math.max(
      list(
        "À présenter le jour de l’épreuve",
        d.documents ?? documentsAPresenter,
        M,
      ),
      list(
        "Consignes",
        d.consignes ?? defaultConsignes(d.type),
        M + colW + gap,
      ),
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
    const qrSize = 64,
      qrX = W - M - qrSize,
      qrY = blockY + 14;
    doc
      .font("bold")
      .fontSize(10)
      .fillColor(NAVY)
      .text("Une question ?", M, blockY + 16, { width: inner - qrSize - 30 });
    doc
      .font("regular")
      .fontSize(9)
      .fillColor(INK)
      .text(
        "Coordination Executive MBA · Groupe ISCAE\nKm 9,5 Route de Nouasseur, BP 8114, Casablanca\nÉcrivez à la coordination depuis votre espace candidat sur le portail.",
        M,
        doc.y + 4,
        { width: inner - qrSize - 30, lineGap: 2 },
      );
    const qr = QRCode.create(reference, { errorCorrectionLevel: "M" });
    const n = qr.modules.size,
      cell = qrSize / n;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        if (qr.modules.get(r, c))
          doc.rect(qrX + c * cell, qrY + r * cell, cell + 0.02, cell + 0.02);
    doc.fill(NAVY);
    doc
      .font("regular")
      .fontSize(7)
      .fillColor(MUTED)
      .text("Code de vérification", qrX - 20, qrY + qrSize + 4, {
        width: qrSize + 40,
        align: "center",
      });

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
          " · modèle v" +
          d.modele_version,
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
        .fillColor(NAVY)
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
export function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export async function exportResults(
  actor: Actor,
  id: string,
  format: "csv" | "xlsx" | "pdf",
  filters: ResultFilters,
) {
  const data = await results(actor, id, filters);
  const headers = [
    "Session",
    "Dossier M1",
    "Code candidat",
    "Candidat",
    "Épreuve",
    "Jury",
    "Présence",
    "État du calcul",
    "Note épreuve /20",
    "Résultat global /20",
    "Motifs d’attente",
    "Règle",
    "Référence",
    "Archive des résultats",
  ];
  const rows = data.items.flatMap((r) =>
    r.epreuves
      .filter(
        (e) =>
          (!filters.epreuveId || e.id === filters.epreuveId) &&
          (!filters.commissionId || e.commission_id === filters.commissionId),
      )
      .map((e) => [
        data.session.libelle,
        r.candidature_id,
        r.candidat_code,
        r.candidat,
        e.libelle,
        e.commission || "",
        e.presence === "present"
          ? "présent"
          : e.presence === "absent"
            ? "absent"
            : "non relevée",
        r.etat === "calcule" ? "calculé" : "en attente",
        e.note,
        r.note,
        r.motifs.join(" | "),
        data.regle
          ? (data.regle.nature === "fictive" ? "provisoire" : "officielle") +
            " v" +
            data.regle.numero
          : "non configurée",
        data.regle?.reference || "",
        r.instantane_id ? "Archivé" : "Non archivé",
      ]),
  );
  const label =
    data.regle?.nature === "fictive"
      ? "RÈGLE PROVISOIRE · NON VALIDÉE PAR L’ISCAE"
      : "Aucune décision d’admission automatique";
  let bytes: Buffer, type: string;
  if (format === "csv") {
    bytes = Buffer.from(
      "\uFEFF" +
        [headers, ...rows]
          .map((row) => row.map(csvCell).join(";"))
          .join("\r\n"),
      "utf8",
    );
    type = "text/csv; charset=utf-8";
  } else if (format === "xlsx") {
    const book = new ExcelJS.Workbook();
    book.creator = "ISCAE EMBA Companion";
    const sheet = book.addWorksheet("Résultats");
    sheet.addRow(headers);
    for (const row of rows) sheet.addRow(row);
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF102044" },
    };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: Math.max(1, rows.length + 1), column: headers.length },
    };
    sheet.columns.forEach((col, index) => {
      col.width = index === 10 ? 65 : 24;
    });
    const info = book.addWorksheet("Règles");
    info.addRow([label]);
    info.addRow([
      "Formule configurée",
      data.regle?.algorithme_code || "En attente",
    ]);
    info.addRow(["Référence", data.regle?.reference || ""]);
    info.addRow([
      "Calcul",
      "Normalisation de chaque critère sur 20, moyenne pondérée des critères, moyenne simple des évaluateurs, moyenne pondérée des épreuves et arrondi final. Aucune note implicite pour absence.",
    ]);
    bytes = Buffer.from(await book.xlsx.writeBuffer());
    type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  } else {
    bytes = await document("Résultats · " + data.session.libelle, [
      label,
      "Référence : " + (data.regle?.reference || "Règle non publiée"),
      "Export du " + date(new Date().toISOString()),
      ...rows.map((row) =>
        headers.map((h, i) => h + " : " + (row[i] ?? "en attente")).join("\n"),
      ),
    ]);
    type = "application/pdf";
  }
  await transaction((c) =>
    traceM2(c, actor, "resultats_exportes", "session_concours", id, null, {
      format,
      filtres: filters,
      lignes: rows.length,
    }),
  );
  return attachment(bytes, type, "resultats." + format);
}
