/**
 * Mise en forme des exports de résultats (CSV, Excel, PDF).
 * Les notes viennent du calcul M2 ; aucun export ne décide d’une admission.
 */
import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import { join } from "node:path";
import type { ResultFilters, ResultRow } from "./m2-results.ts";

const FONTS = join(process.cwd(), "node_modules/@fontsource/noto-sans/files");
const fontFile = (weight: number) =>
  join(FONTS, "noto-sans-latin-" + weight + "-normal.woff");
const LOGO = join(process.cwd(), "public/brand/iscae-logo-print.png");
const NAVY = "#0c1a3a",
  GOLD = "#caa51e",
  GOLD_DARK = "#8a6a17",
  INK = "#17233d",
  MUTED = "#5a687d",
  LINE = "#dde4ed",
  ZEBRA = "#f6f8fb";

type Rule = {
  id: string | null;
  numero: number | null;
  defaut: boolean;
  reference: string;
  parametres: {
    coefficients?: Record<string, number>;
    decimales?: number;
    seuil?: number | null;
  };
} | null;
type Data = {
  session: { libelle: string; campagne?: string; debute_le?: string; finit_le?: string };
  regle: Rule;
  items: ResultRow[];
  /** Décisions déjà prises (admission), par candidature. */
  decisions?: Record<string, "admis" | "non_admis">;
};
/** Libellés de la colonne « Décision » de l’Excel modifiable. */
export const DECISION_LABELS = {
  admis: "Admis",
  non_admis: "Non admis",
  attente: "À décider",
} as const;
export type Prepared = ReturnType<typeof prepareResults>;

const presenceLabel = (p: string | null, inscrit: boolean) =>
  !inscrit ? "non inscrit" : p === "present" ? "présent" : p === "absent" ? "absent" : "non relevée";
export const frNumber = (n: number | null, digits = 2) =>
  n === null || n === undefined
    ? ""
    : n.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function prepareResults(data: Data, filters: ResultFilters) {
  const examIds = new Set(
    data.items.flatMap((r) => r.epreuves.map((e) => e.id)),
  );
  const exams = [
    ...new Map(
      data.items.flatMap((r) => r.epreuves.map((e) => [e.id, e.libelle] as const)),
    ),
  ]
    .filter(([id]) => examIds.has(id) && (!filters.epreuveId || id === filters.epreuveId))
    .map(([id, libelle]) => ({
      id,
      libelle,
      coefficient: data.regle?.parametres.coefficients?.[id] ?? null,
    }));
  const digits = data.regle?.parametres.decimales ?? 2;
  const rows = data.items
    .map((r) => ({
      id: r.candidature_id,
      code: r.candidat_code,
      nom: r.candidat,
      notes: exams.map((x) => r.epreuves.find((e) => e.id === x.id)?.note ?? null),
      presences: exams.map((x) => {
        const e = r.epreuves.find((e) => e.id === x.id);
        return presenceLabel(e?.presence ?? null, !!e?.inscrit);
      }),
      details: r.epreuves
        .filter(
          (e) =>
            (!filters.epreuveId || e.id === filters.epreuveId) &&
            (!filters.commissionId || e.commission_id === filters.commissionId),
        )
        .map((e) => ({
          epreuve: e.libelle,
          jury: e.commission || "",
          presence: presenceLabel(e.presence, e.inscrit),
          evaluateurs: e.evaluations
            .map((v) => v.evaluateur + (v.note === null ? " (" + v.etat.replace("_", " ") + ")" : " : " + frNumber(v.note, 2)))
            .join(" · "),
          note: e.note,
        })),
      finale: r.note,
      admissible: r.admissible,
      /** Décision déjà prise (définitive) ou proposition selon le seuil. */
      decision: data.decisions?.[r.candidature_id] ?? null,
      proposition:
        data.decisions?.[r.candidature_id] ??
        (r.admissible === true ? "admis" : r.admissible === false ? "non_admis" : null),
      calcule: r.etat === "calcule",
      motifs: r.motifs,
      archive: !!r.instantane_id,
      rang: null as number | null,
    }))
    .sort((a, b) =>
      a.finale !== null && b.finale !== null
        ? b.finale - a.finale || a.nom.localeCompare(b.nom, "fr")
        : a.finale !== null
          ? -1
          : b.finale !== null
            ? 1
            : a.nom.localeCompare(b.nom, "fr"),
    );
  // Classement « 1, 2, 2, 4 » : les ex aequo partagent le rang.
  rows.forEach((r, i) => {
    if (r.finale === null) return;
    const prev = rows[i - 1];
    r.rang = prev && prev.finale === r.finale ? prev.rang : i + 1;
  });
  const grades = rows.map((r) => r.finale).filter((n): n is number => n !== null).sort((a, b) => a - b);
  const mean = grades.length ? grades.reduce((s, n) => s + n, 0) / grades.length : null;
  const median = grades.length
    ? grades.length % 2
      ? grades[(grades.length - 1) / 2]
      : (grades[grades.length / 2 - 1] + grades[grades.length / 2]) / 2
    : null;
  const seuil = data.regle?.parametres.seuil ?? null;
  return {
    session: data.session.libelle,
    campagne: data.session.campagne || "",
    exportedAt: new Date(),
    rule: data.regle,
    seuil,
    ruleLabel:
      !data.regle || data.regle.defaut
        ? "Règle par défaut (épreuve écrite × 1, entretien oral × 1)"
        : `Règle du responsable pédagogique · version ${data.regle.numero}`,
    method:
      exams.map((e) => `${e.libelle} × ${e.coefficient ?? 1}`).join(" · ") +
      ` · arrondi à ${digits} décimale${digits > 1 ? "s" : ""}` +
      (seuil !== null ? ` · seuil d’admission : ${frNumber(seuil, 2)} /20` : " · pas de seuil d’admission"),
    digits,
    exams,
    rows,
    filtered: !!(filters.epreuveId || filters.commissionId || filters.candidatureId),
    stats: {
      total: rows.length,
      calcules: grades.length,
      attente: rows.length - grades.length,
      moyenne: mean,
      mediane: median,
      max: grades.length ? grades[grades.length - 1] : null,
      min: grades.length ? grades[0] : null,
    },
  };
}
const DISCLAIMER =
  "Document de travail : le classement est indicatif et ne vaut pas décision d’admission. La décision appartient au jury.";
const longDate = (d: Date) =>
  d.toLocaleString("fr-FR", {
    timeZone: "Africa/Casablanca",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/* ----------------------------------- CSV ----------------------------------- */

export function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function resultsCsv(p: Prepared) {
  const head = [
    "Rang",
    "Code candidat",
    "Candidat",
    ...p.exams.map((e) => `${e.libelle} /20`),
    "Note finale /20",
    "Seuil atteint",
    "Décision",
    "État",
    "Motifs d’attente",
    "Session",
    "Règle",
    "Référence de la règle",
    "Archivé",
  ];
  const lines = p.rows.map((r) => [
    r.rang ?? "",
    r.code,
    r.nom,
    ...r.notes.map((n) => frNumber(n, 2)),
    frNumber(r.finale, p.digits),
    r.admissible === null ? "" : r.admissible ? "oui" : "non",
    DECISION_LABELS[r.proposition ?? "attente"],
    r.calcule ? "Calculée" : "En attente",
    r.motifs.join(" | "),
    p.session,
    p.ruleLabel,
    p.rule?.reference || "",
    r.archive ? "oui" : "non",
  ]);
  return Buffer.from(
    "﻿" + [head, ...lines].map((l) => l.map(csvCell).join(";")).join("\r\n") + "\r\n",
    "utf8",
  );
}

/* ---------------------------------- Excel ---------------------------------- */

const argb = (hex: string) => "FF" + hex.replace("#", "").toUpperCase();
const thin = { style: "thin" as const, color: { argb: argb(LINE) } };
const box = { top: thin, left: thin, bottom: thin, right: thin };

function title(sheet: ExcelJS.Worksheet, p: Prepared, text: string, width: number, logo: number) {
  sheet.mergeCells(1, 1, 1, Math.max(2, width - 2));
  const t = sheet.getCell(1, 1);
  t.value = text;
  t.font = { name: "Calibri", size: 16, bold: true, color: { argb: argb(NAVY) } };
  t.alignment = { vertical: "middle" };
  sheet.getRow(1).height = 34;
  sheet.mergeCells(2, 1, 2, Math.max(2, width - 2));
  const s = sheet.getCell(2, 1);
  s.value = `${p.session}${p.campagne ? " · " + p.campagne : ""} · exporté le ${longDate(p.exportedAt)}`;
  s.font = { size: 10, color: { argb: argb(MUTED) } };
  sheet.mergeCells(3, 1, 3, Math.max(2, width - 2));
  const r = sheet.getCell(3, 1);
  r.value = p.ruleLabel + (p.filtered ? " · résultats filtrés" : "");
  r.font = { size: 10, bold: true, color: { argb: argb(NAVY) } };
  sheet.addImage(logo, {
    tl: { col: Math.max(2, width - 2) + 0.1, row: 0.15 },
    ext: { width: 120, height: 42 },
  });
}
function header(row: ExcelJS.Row) {
  row.height = 32;
  row.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10.5 };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(NAVY) } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    c.border = { ...box, bottom: { style: "medium", color: { argb: argb(GOLD) } } };
  });
}
function printSetup(sheet: ExcelJS.Worksheet, p: Prepared, headerRow: number) {
  sheet.pageSetup = {
    orientation: "landscape",
    paperSize: 9,
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.6, header: 0.2, footer: 0.3 },
    printTitlesRow: `${headerRow}:${headerRow}`,
  };
  sheet.headerFooter = {
    oddFooter: `&L&8Groupe ISCAE · Executive MBA · ${p.session.replace(/&/g, "&&")}&R&8Page &P / &N`,
  };
}
export async function resultsXlsx(p: Prepared) {
  const book = new ExcelJS.Workbook();
  book.creator = "Groupe ISCAE · Executive MBA";
  book.created = p.exportedAt;
  const logo = book.addImage({ filename: LOGO, extension: "png" });

  // 1. Classement.
  const sheet = book.addWorksheet("Résultats", {
    properties: { tabColor: { argb: argb(NAVY) } },
    views: [{ state: "frozen", ySplit: 5, xSplit: 3, showGridLines: false }],
  });
  const heads = [
    "Rang",
    "Code",
    "Candidat",
    ...p.exams.map((e) => `${e.libelle}\n/20${e.coefficient !== null ? " · coef. " + e.coefficient : ""}`),
    "Note finale\n/20",
    p.seuil !== null ? `Seuil\n${frNumber(p.seuil, 2)} atteint` : "Seuil\natteint",
    "Décision\n(modifiable)",
    "État",
    "Motifs d’attente",
  ];
  const finalCol = 4 + p.exams.length;
  const seuilCol = finalCol + 1,
    decisionCol = finalCol + 2,
    stateCol = finalCol + 3;
  title(sheet, p, "Résultats du concours · Executive MBA", heads.length, logo);
  sheet.getRow(4).height = 6;
  const hr = sheet.getRow(5);
  hr.values = heads;
  header(hr);
  hr.getCell(decisionCol).fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(GOLD_DARK) } };
  const choices = `"${DECISION_LABELS.admis},${DECISION_LABELS.non_admis},${DECISION_LABELS.attente}"`;
  p.rows.forEach((r, i) => {
    const row = sheet.addRow([
      r.rang,
      r.code,
      r.nom,
      ...r.notes,
      r.finale,
      r.admissible === null ? "" : r.admissible ? "Oui" : "Non",
      DECISION_LABELS[r.proposition ?? "attente"],
      r.calcule ? "Calculée" : "En attente",
      r.motifs.join("\n"),
    ]);
    row.height = Math.max(22, Math.min(90, 15 * Math.max(1, r.motifs.length)));
    row.eachCell({ includeEmpty: true }, (c, col) => {
      c.border = box;
      c.alignment = { vertical: "middle", horizontal: col <= 2 || (col > 3 && col <= stateCol) ? "center" : "left", wrapText: col === heads.length };
      c.font = { size: 10.5, color: { argb: argb(INK) } };
      if (i % 2) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(ZEBRA) } };
      if (col > 3 && col <= finalCol) c.numFmt = "0.00";
    });
    const fin = row.getCell(finalCol);
    fin.font = { size: 11.5, bold: true, color: { argb: argb(NAVY) } };
    fin.numFmt = p.digits === 0 ? "0" : "0." + "0".repeat(p.digits);
    // Colonne « Décision » : liste déroulante, à compléter puis à réimporter.
    const decision = row.getCell(decisionCol);
    decision.dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [choices],
      showErrorMessage: true,
      errorTitle: "Décision",
      error: "Choisissez Admis, Non admis ou À décider.",
    };
    decision.protection = { locked: false };
    decision.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF8E1" } };
    decision.font = {
      bold: true,
      size: 10.5,
      color: { argb: r.proposition === "admis" ? "FF166534" : r.proposition === "non_admis" ? "FF8C2536" : argb(MUTED) },
    };
    const state = row.getCell(stateCol);
    state.font = { bold: true, size: 10, color: { argb: r.calcule ? "FF166534" : "FF9A5B00" } };
    state.fill = { type: "pattern", pattern: "solid", fgColor: { argb: r.calcule ? "FFE8F7EE" : "FFFFF4E5" } };
    row.getCell(seuilCol).font = { size: 10, bold: r.admissible === true, color: { argb: r.admissible ? "FF166534" : argb(MUTED) } };
    row.getCell(1).font = { bold: true, size: 10.5, color: { argb: argb(r.rang && r.rang <= 3 ? GOLD_DARK : INK) } };
    row.getCell(3).font = { bold: true, size: 10.5, color: { argb: argb(NAVY) } };
    row.getCell(heads.length).font = { size: 9, color: { argb: argb(MUTED) } };
  });
  if (p.rows.length) {
    const last = 5 + p.rows.length;
    sheet.autoFilter = { from: { row: 5, column: 1 }, to: { row: last, column: heads.length } };
    const colLetter = sheet.getColumn(finalCol).letter;
    sheet.addConditionalFormatting({
      ref: `${colLetter}6:${colLetter}${last}`,
      rules: [
        {
          type: "colorScale",
          priority: 1,
          cfvo: [{ type: "min" }, { type: "percentile", value: 50 }, { type: "max" }],
          color: [{ argb: "FFFBE3E3" }, { argb: "FFFFF6DC" }, { argb: "FFDDF3E4" }],
        },
      ],
    });
  }
  const how = sheet.addRow([
    "Colonne « Décision » : choisissez Admis, Non admis ou À décider pour chaque candidat, enregistrez le fichier puis importez-le dans « Admissions » : les candidats seront cochés, et vous confirmerez l’envoi des courriers.",
  ]);
  sheet.mergeCells(how.number, 1, how.number, heads.length);
  how.getCell(1).font = { bold: true, size: 9.5, color: { argb: argb(GOLD_DARK) } };
  how.getCell(1).alignment = { wrapText: true };
  how.height = 30;
  const note = sheet.addRow([]);
  note.height = 8;
  const disclaimer = sheet.addRow([DISCLAIMER]);
  sheet.mergeCells(disclaimer.number, 1, disclaimer.number, heads.length);
  disclaimer.getCell(1).font = { italic: true, size: 9, color: { argb: argb(MUTED) } };
  sheet.columns = heads.map((_, i) => ({
    width: i === 0 ? 8 : i === 1 ? 16 : i === 2 ? 28 : i === heads.length - 1 ? 60 : i === decisionCol - 1 ? 16 : i === heads.length - 2 ? 14 : 13,
  }));
  printSetup(sheet, p, 5);

  // 2. Détail par épreuve.
  const detail = book.addWorksheet("Détail par épreuve", {
    properties: { tabColor: { argb: argb(GOLD) } },
    views: [{ state: "frozen", ySplit: 5, showGridLines: false }],
  });
  const dHeads = ["Code", "Candidat", "Épreuve", "Jury", "Présence", "Évaluateurs et notes", "Note de l’épreuve /20"];
  title(detail, p, "Détail des notes par épreuve", dHeads.length, logo);
  detail.getRow(4).height = 6;
  const dh = detail.getRow(5);
  dh.values = dHeads;
  header(dh);
  let n = 0;
  for (const r of p.rows)
    for (const d of r.details) {
      const row = detail.addRow([r.code, r.nom, d.epreuve, d.jury, d.presence, d.evaluateurs, d.note]);
      row.eachCell({ includeEmpty: true }, (c, col) => {
        c.border = box;
        c.font = { size: 10, color: { argb: argb(INK) } };
        c.alignment = { vertical: "middle", wrapText: col === 6, horizontal: col === 7 || col === 5 ? "center" : "left" };
        if (n % 2) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(ZEBRA) } };
      });
      row.getCell(7).numFmt = "0.00";
      row.getCell(7).font = { bold: true, size: 10.5, color: { argb: argb(NAVY) } };
      n++;
    }
  if (n) detail.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5 + n, column: dHeads.length } };
  detail.columns = [14, 28, 22, 18, 13, 52, 16].map((width) => ({ width }));
  printSetup(detail, p, 5);

  // 3. Synthèse et méthode.
  const info = book.addWorksheet("Synthèse", {
    properties: { tabColor: { argb: "FF5A687D" } },
    views: [{ showGridLines: false }],
  });
  title(info, p, "Synthèse et méthode de calcul", 4, logo);
  const block = (label: string, value: unknown, strong = false) => {
    const row = info.addRow([label, value]);
    row.getCell(1).font = { size: 10, color: { argb: argb(MUTED) } };
    row.getCell(2).font = { size: 11, bold: strong, color: { argb: argb(NAVY) } };
    row.getCell(2).alignment = { wrapText: true, vertical: "top", horizontal: "left" };
    row.getCell(1).alignment = { vertical: "top" };
    row.getCell(1).border = { bottom: thin };
    row.getCell(2).border = { bottom: thin };
    return row;
  };
  const section = (label: string) => {
    info.addRow([]);
    const row = info.addRow([label.toUpperCase()]);
    row.getCell(1).font = { bold: true, size: 9, color: { argb: argb(GOLD_DARK) } };
  };
  info.getRow(4).height = 6;
  section("Chiffres clés");
  block("Candidats", p.stats.total, true);
  block("Notes finales calculées", p.stats.calcules, true);
  block("En attente", p.stats.attente, true);
  for (const [label, value] of [
    ["Moyenne", p.stats.moyenne],
    ["Médiane", p.stats.mediane],
    ["Note la plus haute", p.stats.max],
    ["Note la plus basse", p.stats.min],
  ] as const) {
    const row = block(label + " /20", value === null ? "—" : Number(value.toFixed(2)), true);
    if (value !== null) row.getCell(2).numFmt = "0.00";
  }
  section("Règle de calcul");
  block("Règle", p.ruleLabel, true);
  block("Référence", p.rule?.reference || "—");
  block("Poids des épreuves", p.method);
  block("Seuil d’admission", p.seuil === null ? "Aucun seuil fixé" : frNumber(p.seuil, 2) + " /20 : les candidats ayant au moins cette note sont proposés « Admis ».");
  block(
    "Méthode",
    "La note de l’oral est la somme des points de la grille (total sur 20). La note de l’écrit est saisie sur 20. Les épreuves sont ensuite pondérées selon la règle (1 et 1 par défaut). Une absence ne donne jamais de note implicite.",
  );
  section("Avertissement");
  block("", DISCLAIMER);
  info.columns = [{ width: 30 }, { width: 90 }, { width: 4 }, { width: 4 }];
  return Buffer.from(await book.xlsx.writeBuffer());
}

/* ----------------------------------- PDF ----------------------------------- */

export function resultsPdf(p: Prepared) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 0,
      bufferPages: true,
      info: {
        Title: "Résultats · " + p.session,
        Author: "Groupe ISCAE · Executive MBA",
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
      M = 40,
      inner = W - 2 * M,
      BOTTOM = H - 46;

    const pageHeader = (first: boolean) => {
      doc.rect(0, 0, W, 5).fill(GOLD);
      doc.image(LOGO, M, first ? 20 : 12, { width: first ? 104 : 62 });
      const tx = M + 220,
        tw = W - M - tx;
      doc.font("bold").fontSize(8).fillColor(GOLD_DARK).text("EXECUTIVE MBA · RÉSULTATS DU CONCOURS", tx, first ? 24 : 18, { width: tw, align: "right", characterSpacing: 1.8 });
      doc.font("bold").fontSize(first ? 20 : 13).fillColor(NAVY).text(p.session, tx, first ? 38 : 30, { width: tw, align: "right" });
      if (first)
        doc.font("regular").fontSize(9).fillColor(MUTED).text(
          `${p.campagne ? p.campagne + " · " : ""}exporté le ${longDate(p.exportedAt)}`,
          tx,
          66,
          { width: tw, align: "right" },
        );
      const y = first ? 88 : 64;
      doc.moveTo(M, y).lineTo(W - M, y).lineWidth(1.2).strokeColor(GOLD).stroke();
      return y + 12;
    };
    let y = pageHeader(true);

    // Indicateurs.
    const tiles: [string, string][] = [
      ["Candidats", String(p.stats.total)],
      ["Notes calculées", String(p.stats.calcules)],
      ["En attente", String(p.stats.attente)],
      ["Moyenne /20", p.stats.moyenne === null ? "—" : frNumber(p.stats.moyenne, 2)],
      ["Plus haute /20", p.stats.max === null ? "—" : frNumber(p.stats.max, 2)],
    ];
    const gap = 10,
      tw = (inner - gap * (tiles.length - 1)) / tiles.length;
    tiles.forEach(([label, value], i) => {
      const x = M + i * (tw + gap);
      doc.roundedRect(x, y, tw, 50, 8).fill(ZEBRA);
      doc.rect(x, y + 10, 3, 30).fill(i === 3 ? GOLD : NAVY);
      doc.font("bold").fontSize(18).fillColor(NAVY).text(value, x + 14, y + 8, { width: tw - 20 });
      doc.font("regular").fontSize(8).fillColor(MUTED).text(label.toUpperCase(), x + 14, y + 33, { width: tw - 20, characterSpacing: 0.8 });
    });
    y += 62;

    // Règle.
    const ruleText = `${p.ruleLabel}${p.rule?.reference ? " · réf. " + p.rule.reference : ""}\n${p.method}`;
    doc.font("regular").fontSize(9);
    const rh = doc.heightOfString(ruleText, { width: inner - 28 }) + 16;
    doc.roundedRect(M, y, inner, rh, 6).fillAndStroke("#f1f5fb", LINE);
    doc.font("semibold").fontSize(9).fillColor(NAVY).text(ruleText, M + 14, y + 8, { width: inner - 28, lineGap: 2 });
    y += rh + 14;

    // Tableau.
    const examW = Math.max(62, Math.min(92, (inner - 40 - 190 - 82 - 78) / Math.max(1, p.exams.length)));
    const cols = [
      { key: "rang", label: "Rang", w: 40, align: "center" as const },
      { key: "nom", label: "Candidat", w: inner - 40 - 82 - 78 - examW * p.exams.length, align: "left" as const },
      ...p.exams.map((e, i) => ({ key: "e" + i, label: e.libelle + (e.coefficient !== null ? `  ×${e.coefficient}` : ""), w: examW, align: "center" as const })),
      { key: "finale", label: "Note finale", w: 82, align: "center" as const },
      { key: "etat", label: "État", w: 78, align: "center" as const },
    ];
    const head = () => {
      doc.rect(M, y, inner, 24).fill(NAVY);
      let x = M;
      for (const c of cols) {
        doc.font("semibold").fontSize(8.5).fillColor("#ffffff").text(c.label, x + 6, y + 7.5, { width: c.w - 12, align: c.align, lineBreak: false, ellipsis: true });
        x += c.w;
      }
      doc.rect(M, y + 24, inner, 1.5).fill(GOLD);
      y += 26;
    };
    head();
    const ROW = 30;
    p.rows.forEach((r, i) => {
      if (y + ROW > BOTTOM) {
        doc.addPage();
        y = pageHeader(false);
        head();
      }
      if (i % 2) doc.rect(M, y, inner, ROW).fill(ZEBRA);
      let x = M;
      for (const c of cols) {
        const cx = x + 6,
          cw = c.w - 12;
        if (c.key === "rang") {
          if (r.rang !== null && r.rang <= 3) {
            doc.circle(x + c.w / 2, y + ROW / 2, 10).fill(r.rang === 1 ? GOLD : "#e9eef6");
            doc.font("bold").fontSize(9).fillColor(r.rang === 1 ? "#ffffff" : NAVY).text(String(r.rang), x, y + ROW / 2 - 5.5, { width: c.w, align: "center" });
          } else doc.font("semibold").fontSize(9).fillColor(MUTED).text(r.rang === null ? "—" : String(r.rang), cx, y + 10, { width: cw, align: "center" });
        } else if (c.key === "nom") {
          doc.font("semibold").fontSize(9.5).fillColor(NAVY).text(r.nom, cx, y + 5, { width: cw, lineBreak: false, ellipsis: true });
          doc.font("regular").fontSize(7.5).fillColor(MUTED).text(r.code, cx, y + 17, { width: cw, lineBreak: false });
        } else if (c.key === "finale") {
          doc.font("bold").fontSize(11).fillColor(r.finale === null ? MUTED : NAVY).text(r.finale === null ? "—" : frNumber(r.finale, p.digits), cx, y + 8.5, { width: cw, align: "center" });
        } else if (c.key === "etat") {
          const ok = r.calcule;
          const label = ok ? "Calculée" : "En attente";
          const pw = 62;
          doc.roundedRect(x + (c.w - pw) / 2, y + 8, pw, 14, 7).fill(ok ? "#e8f7ee" : "#fff4e5");
          doc.font("semibold").fontSize(7.5).fillColor(ok ? "#166534" : "#9a5b00").text(label, x + (c.w - pw) / 2, y + 11.2, { width: pw, align: "center" });
        } else {
          const k = Number(c.key.slice(1));
          const n = r.notes[k];
          doc.font(n === null ? "regular" : "semibold").fontSize(9.5).fillColor(n === null ? MUTED : INK).text(n === null ? "—" : frNumber(n, 2), cx, y + 6, { width: cw, align: "center" });
          doc.font("regular").fontSize(6.8).fillColor(MUTED).text(r.presences[k], cx, y + 18, { width: cw, align: "center" });
        }
        x += c.w;
      }
      doc.moveTo(M, y + ROW).lineTo(W - M, y + ROW).lineWidth(0.5).strokeColor(LINE).stroke();
      y += ROW;
    });
    if (!p.rows.length) {
      doc.font("regular").fontSize(10).fillColor(MUTED).text("Aucun candidat pour ces filtres.", M, y + 12, { width: inner, align: "center" });
      y += 40;
    }

    // Motifs d’attente.
    const pending = p.rows.filter((r) => r.motifs.length);
    if (pending.length) {
      y += 18;
      if (y + 60 > BOTTOM) {
        doc.addPage();
        y = pageHeader(false);
      }
      doc.font("bold").fontSize(8).fillColor(GOLD_DARK).text("POURQUOI CERTAINES NOTES SONT EN ATTENTE", M, y, { characterSpacing: 1.4 });
      y = doc.y + 6;
      for (const r of pending) {
        const text = r.motifs.map((m) => "• " + m).join("\n");
        doc.font("regular").fontSize(8.5);
        const h = doc.heightOfString(text, { width: inner - 190 }) + 8;
        if (y + h > BOTTOM) {
          doc.addPage();
          y = pageHeader(false);
        }
        doc.font("semibold").fontSize(9).fillColor(NAVY).text(r.nom, M, y, { width: 180 });
        doc.font("regular").fontSize(8.5).fillColor(INK).text(text, M + 190, y, { width: inner - 190, lineGap: 1 });
        y = Math.max(doc.y, y + 12) + 6;
      }
    }

    // Pieds de page et filigrane.
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc.moveTo(M, H - 34).lineTo(W - M, H - 34).lineWidth(0.5).strokeColor(LINE).stroke();
      doc.font("regular").fontSize(7.5).fillColor(MUTED).text(`Groupe ISCAE · Executive MBA — ${DISCLAIMER}`, M, H - 27, { width: inner - 80, lineBreak: false, ellipsis: true });
      doc.text(`Page ${i - range.start + 1} / ${range.count}`, W - M - 80, H - 27, { width: 80, align: "right", lineBreak: false });
    }
    doc.end();
  });
}

/* --------------------------- Import des décisions --------------------------- */

const norm = (v: unknown) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
const cellText = (v: ExcelJS.CellValue): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    if ("result" in v) return String(v.result ?? "");
    if ("text" in v) return String(v.text ?? "");
  }
  return String(v);
};

/**
 * Lit la colonne « Décision » de l’Excel des résultats complété par la
 * coordination. Renvoie une décision par code candidat (rien n’est enregistré).
 */
export async function readDecisions(bytes: Buffer) {
  const book = new ExcelJS.Workbook();
  try {
    await book.xlsx.load(bytes as unknown as ArrayBuffer);
  } catch {
    return { error: "Ce fichier n’est pas un classeur Excel (.xlsx) lisible." } as const;
  }
  for (const sheet of book.worksheets) {
    let codeCol = 0,
      decisionCol = 0,
      headerRow = 0;
    sheet.eachRow((row, n) => {
      if (headerRow) return;
      row.eachCell((cell, col) => {
        const t = norm(cellText(cell.value));
        if (t === "code" || t === "code candidat") codeCol = col;
        if (t.startsWith("decision")) decisionCol = col;
      });
      if (codeCol && decisionCol) headerRow = n;
      else codeCol = decisionCol = 0;
    });
    if (!headerRow) continue;
    const items: { code: string; decision: "admis" | "non_admis" | null }[] = [];
    const unknown: string[] = [];
    sheet.eachRow((row, n) => {
      if (n <= headerRow) return;
      const code = cellText(row.getCell(codeCol).value).trim().toUpperCase();
      if (!/^EMBA-[A-Z0-9]+$/.test(code)) return;
      const d = norm(cellText(row.getCell(decisionCol).value));
      const decision =
        d === "admis" || d === "admise" || d === "oui"
          ? "admis"
          : d === "non admis" || d === "non admise" || d === "refuse" || d === "non"
            ? "non_admis"
            : null;
      if (d && !decision && !d.startsWith("a decider")) unknown.push(code);
      items.push({ code, decision });
    });
    return { items, unknown } as const;
  }
  return {
    error: "Colonnes « Code » et « Décision » introuvables. Utilisez le fichier Excel téléchargé depuis « Résultats ».",
  } as const;
}
