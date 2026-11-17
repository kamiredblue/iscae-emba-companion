import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import { join } from "node:path";
import type { Actor } from "./auth.ts";
import { transaction } from "./db.ts";
import { traceM2 } from "./m2-access.ts";
import { results, type ResultFilters } from "./m2-results.ts";
import { readConvocation } from "./m2-operations.ts";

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
export async function convocationPDF(actor: Actor, id: string) {
  const cv = await readConvocation(actor, id);
  const d = cv.contenu_fige;
  return attachment(
    await document(d.objet, [
      d.corps,
      "Candidat : " + d.candidat,
      "Identifiant candidat : " + d.candidat_code,
      "Dossier M1 : " + d.candidature_id,
      "Campagne : " + d.campagne,
      "Session : " + d.session,
      "Épreuve : " + d.epreuve + " (" + d.type + ")",
      "Du " + date(d.debut) + " au " + date(d.fin) + " · heure de Casablanca",
      "Lieu : " + d.lieu,
      "Commission : " + d.commission,
      "Convocation n° " + cv.numero + " · modèle v" + d.modele_version,
      "Données fictives pour les essais. Cette convocation ne vaut pas notification officielle ISCAE.",
    ]),
    "application/pdf",
    "convocation.pdf",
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
    "Commission",
    "Présence",
    "État",
    "Note épreuve /20",
    "Résultat global /20",
    "Motifs d’attente",
    "Règle",
    "Référence",
    "Instantané courant",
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
        e.presence || "non relevée",
        r.etat,
        e.note,
        r.note,
        r.motifs.join(" | "),
        data.regle
          ? data.regle.nature + " v" + data.regle.numero
          : "non configurée",
        data.regle?.reference || "",
        r.instantane_id || "Non archivé",
      ]),
  );
  const label =
    data.regle?.nature === "fictive"
      ? "RÈGLE FICTIVE · ESSAIS UNIQUEMENT"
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
