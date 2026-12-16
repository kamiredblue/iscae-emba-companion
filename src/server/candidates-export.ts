/**
 * Export Excel des candidatures d’une session (Coordination Concours) :
 * une feuille « Candidats » (une ligne par dossier déposé) et une feuille
 * « Statistiques » (statuts, femmes et hommes, âges, expérience, diplômes,
 * secteurs, établissements). Les brouillons ne sont pas exportés.
 */
import ExcelJS from "exceljs";
import { join } from "node:path";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { currentRole, traceM2 } from "./m2-access.ts";
import { ageOf, diplomaFamily } from "../lib/repartition.ts";

const LOGO = join(process.cwd(), "public/brand/iscae-logo-print.png");
const NAVY = "FF0C1A3A",
  GOLD = "FFCAA51E",
  GOLD_DARK = "FF8A6A17",
  MUTED = "FF5A687D",
  LINE = "FFDDE4ED",
  ZEBRA = "FFF6F8FB";
const thin = { style: "thin" as const, color: { argb: LINE } };
const box = { top: thin, left: thin, bottom: thin, right: thin };

export const STATUT_LABELS: Record<string, string> = {
  soumis: "Déposé",
  en_verification: "En vérification",
  incomplet: "Incomplet",
  recevable: "Recevable",
  non_recevable: "Non recevable",
};
const CODES = [
  "nom",
  "prenom",
  "sexe",
  "naissance",
  "telephone",
  "nationalite",
  "degree",
  "school",
  "year",
  "experience",
  "position",
  "company",
  "secteur",
];

type Row = {
  id: string;
  code: string;
  name: string;
  email: string;
  statut: string;
  depose_le: Date | null;
  pieces: number;
  paiement: boolean;
  decision: string | null;
  r: Record<string, unknown> | null;
};
const text = (v: unknown) => (typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v));
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() && !isNaN(Number(v)) ? Number(v) : null);

function bracket(n: number | null, limits: number[], labels: string[]) {
  if (n === null) return "Non renseigné";
  for (let i = 0; i < limits.length; i++) if (n < limits[i]) return labels[i];
  return labels[labels.length - 1];
}
function tally(values: string[]) {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
}

export async function exportCandidates(
  actor: Actor,
  input: { campagneId: string; statut?: string; q?: string },
) {
  const session = await transaction(async (c) => {
    await currentRole(c, actor, "coordination");
    const s = (
      await c.query(
        `SELECT cp.id,cp.annee,cp.libelle FROM campagne cp JOIN perimetre_coord p ON p.campagne_id=cp.id AND p.compte_id=$2 WHERE cp.id=$1`,
        [input.campagneId, actor.id],
      )
    ).rows[0];
    ensure(s, 404, "SESSION_INTROUVABLE", "Session introuvable ou hors de votre périmètre.");
    await traceM2(c, actor, "candidatures_exportees", "campagne", s.id, null, {
      statut: input.statut || null,
      recherche: input.q ? true : false,
    });
    return s as { id: string; annee: string | null; libelle: string };
  });
  const rows = await query<Row>(
    `SELECT d.id,ca.code_candidat AS code,u.name,u.email,d.statut,d.depose_le,
      (SELECT count(*)::int FROM piece p WHERE p.candidature_id=d.id AND NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL) AS pieces,
      EXISTS(SELECT 1 FROM piece p JOIN categorie_piece_version cv ON cv.id=p.categorie_version_id WHERE p.candidature_id=d.id AND cv.code='paiement') AS paiement,
      (SELECT ad.decision FROM admission ad WHERE ad.candidature_id=d.id ORDER BY ad.decide_le DESC LIMIT 1) AS decision,
      (SELECT json_object_agg(q.code,r.valeur) FROM reponse r JOIN question_version q ON q.id=r.question_version_id
        WHERE r.candidature_id=d.id AND q.code=ANY($4::text[])) AS r
     FROM candidature d JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
     WHERE d.campagne_id=$1 AND d.statut<>'brouillon' AND ($2='' OR d.statut=$2)
       AND ($3='' OR u.name ILIKE '%'||$3||'%' OR ca.code_candidat ILIKE '%'||$3||'%')
     ORDER BY u.name`,
    [input.campagneId, input.statut || "", input.q || "", CODES],
  );
  const now = new Date();
  const people = rows.map((row) => {
    const a = row.r ?? {};
    const age = ageOf(a.naissance, now);
    const experience = num(a.experience);
    return {
      row,
      nom: text(a.nom),
      prenom: text(a.prenom),
      sexe: text(a.sexe),
      age,
      telephone: text(a.telephone),
      nationalite: text(a.nationalite),
      diplome: text(a.degree),
      famille: diplomaFamily(a.degree),
      ecole: text(a.school),
      annee: num(a.year),
      experience,
      poste: text(a.position),
      employeur: text(a.company),
      secteur: text(a.secteur) || "Non renseigné",
    };
  });

  const book = new ExcelJS.Workbook();
  book.creator = "Groupe ISCAE · Executive MBA";
  book.created = now;
  const logo = book.addImage({ filename: LOGO, extension: "png" });
  const label = session.annee ? "Session " + session.annee : session.libelle;
  const title = (sheet: ExcelJS.Worksheet, t: string, width: number) => {
    sheet.mergeCells(1, 1, 1, Math.max(2, width - 2));
    const cell = sheet.getCell(1, 1);
    cell.value = t;
    cell.font = { size: 16, bold: true, color: { argb: NAVY } };
    cell.alignment = { vertical: "middle" };
    sheet.getRow(1).height = 34;
    sheet.mergeCells(2, 1, 2, Math.max(2, width - 2));
    const sub = sheet.getCell(2, 1);
    sub.value =
      `${label} · ${people.length} dossier${people.length > 1 ? "s" : ""} déposé${people.length > 1 ? "s" : ""}` +
      (input.statut ? ` · statut : ${STATUT_LABELS[input.statut] ?? input.statut}` : "") +
      ` · exporté le ${now.toLocaleString("fr-FR", { timeZone: "Africa/Casablanca", dateStyle: "long", timeStyle: "short" })}`;
    sub.font = { size: 10, color: { argb: MUTED } };
    sheet.addImage(logo, { tl: { col: Math.max(2, width - 2) + 0.1, row: 0.15 }, ext: { width: 120, height: 42 } });
    sheet.getRow(3).height = 6;
  };
  const header = (row: ExcelJS.Row) => {
    row.height = 30;
    row.eachCell((c) => {
      c.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10.5 };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
      c.border = { ...box, bottom: { style: "medium", color: { argb: GOLD } } };
    });
  };

  // 1. Liste des candidats.
  const heads = [
    ["Code", 15],
    ["Nom", 18],
    ["Prénom", 16],
    ["E-mail", 30],
    ["Téléphone", 15],
    ["Sexe", 9],
    ["Âge", 7],
    ["Nationalité", 14],
    ["Dernier diplôme", 32],
    ["Famille de diplôme", 20],
    ["Établissement", 26],
    ["Année du diplôme", 11],
    ["Expérience (ans)", 11],
    ["Poste actuel", 24],
    ["Employeur", 22],
    ["Secteur d’activité", 26],
    ["Statut du dossier", 16],
    ["Déposé le", 13],
    ["Pièces jointes", 10],
    ["Justificatif de paiement", 13],
    ["Décision", 12],
  ] as const;
  const list = book.addWorksheet("Candidats", {
    properties: { tabColor: { argb: NAVY } },
    views: [{ state: "frozen", ySplit: 4, xSplit: 3, showGridLines: false }],
  });
  title(list, "Candidatures · Executive MBA", heads.length);
  const hr = list.getRow(4);
  hr.values = heads.map((h) => h[0]);
  header(hr);
  people.forEach((p, i) => {
    const row = list.addRow([
      p.row.code,
      p.nom || p.row.name,
      p.prenom,
      p.row.email,
      p.telephone,
      p.sexe,
      p.age,
      p.nationalite,
      p.diplome,
      p.famille,
      p.ecole,
      p.annee,
      p.experience,
      p.poste,
      p.employeur,
      p.secteur,
      STATUT_LABELS[p.row.statut] ?? p.row.statut,
      p.row.depose_le ? new Date(p.row.depose_le) : null,
      p.row.pieces,
      p.row.paiement ? "Oui" : "Non",
      p.row.decision === "admis" ? "Admis" : p.row.decision === "non_admis" ? "Non admis" : "",
    ]);
    row.eachCell({ includeEmpty: true }, (c, col) => {
      c.border = box;
      c.font = { size: 10 };
      c.alignment = { vertical: "middle", horizontal: [1, 6, 7, 12, 13, 17, 18, 19, 20, 21].includes(col) ? "center" : "left" };
      if (i % 2) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
    });
    row.getCell(18).numFmt = "dd/mm/yyyy";
    row.getCell(2).font = { size: 10, bold: true, color: { argb: NAVY } };
    if (!p.row.paiement) row.getCell(20).font = { size: 10, bold: true, color: { argb: "FF8C2536" } };
  });
  if (people.length)
    list.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + people.length, column: heads.length } };
  list.columns = heads.map(([, width]) => ({ width }));
  list.pageSetup = { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" };

  // 2. Statistiques.
  const stats = book.addWorksheet("Statistiques", {
    properties: { tabColor: { argb: GOLD } },
    views: [{ showGridLines: false }],
  });
  title(stats, "Statistiques des candidatures", 4);
  const total = people.length;
  const pct = (n: number) => (total ? n / total : 0);
  const section = (name: string, entries: [string, number][]) => {
    stats.addRow([]);
    const h = stats.addRow([name.toUpperCase(), "Nombre", "Part"]);
    h.eachCell((c) => {
      c.font = { bold: true, size: 9.5, color: { argb: "FFFFFFFF" } };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      c.alignment = { horizontal: "center", vertical: "middle" };
    });
    h.getCell(1).alignment = { horizontal: "left" };
    for (const [k, v] of entries) {
      const r = stats.addRow([k, v, pct(v)]);
      r.getCell(3).numFmt = "0.0 %";
      r.eachCell((c) => (c.border = { bottom: thin }));
      r.getCell(2).alignment = { horizontal: "center" };
      r.getCell(3).alignment = { horizontal: "center" };
      r.getCell(2).font = { bold: true, color: { argb: NAVY } };
    }
  };
  const figure = (name: string, value: number | string | null, fmt?: string) => {
    const r = stats.addRow([name, value ?? "—"]);
    r.getCell(1).font = { color: { argb: MUTED } };
    r.getCell(2).font = { bold: true, size: 12, color: { argb: NAVY } };
    r.getCell(2).alignment = { horizontal: "center" };
    if (fmt && typeof value === "number") r.getCell(2).numFmt = fmt;
    r.eachCell((c) => (c.border = { bottom: thin }));
  };
  const ages = people.map((p) => p.age).filter((a): a is number => a !== null);
  const exps = people.map((p) => p.experience).filter((a): a is number => a !== null);
  const mean = (l: number[]) => (l.length ? l.reduce((s, n) => s + n, 0) / l.length : null);
  const head = stats.addRow(["CHIFFRES CLÉS"]);
  head.getCell(1).font = { bold: true, size: 9.5, color: { argb: GOLD_DARK } };
  figure("Dossiers déposés", total);
  figure("Femmes", people.filter((p) => p.sexe === "Femme").length);
  figure("Hommes", people.filter((p) => p.sexe === "Homme").length);
  figure("Âge moyen (ans)", mean(ages), "0.0");
  figure("Âge minimum / maximum", ages.length ? `${Math.min(...ages)} / ${Math.max(...ages)} ans` : null);
  figure("Expérience moyenne (ans)", mean(exps), "0.0");
  figure("Justificatif de paiement fourni", people.filter((p) => p.row.paiement).length);
  section(
    "Statut du dossier",
    Object.entries(STATUT_LABELS)
      .map(([k, v]) => [v, people.filter((p) => p.row.statut === k).length] as [string, number])
      .filter(([, n]) => n > 0),
  );
  section("Femmes et hommes", tally(people.map((p) => p.sexe || "Non renseigné")));
  section(
    "Tranches d’âge",
    tally(people.map((p) => bracket(p.age, [30, 35, 40, 45], ["Moins de 30 ans", "30 à 34 ans", "35 à 39 ans", "40 à 44 ans", "45 ans et plus"]))),
  );
  section(
    "Expérience professionnelle",
    tally(people.map((p) => bracket(p.experience, [5, 10, 15], ["Moins de 5 ans", "5 à 9 ans", "10 à 14 ans", "15 ans et plus"]))),
  );
  section("Famille de diplôme", tally(people.map((p) => p.famille)));
  section("Secteur d’activité", tally(people.map((p) => p.secteur)));
  section("Établissements (10 plus fréquents)", tally(people.map((p) => p.ecole || "Non renseigné")).slice(0, 10));
  section("Nationalité", tally(people.map((p) => p.nationalite || "Non renseignée")));
  stats.columns = [{ width: 40 }, { width: 14 }, { width: 12 }, { width: 4 }];

  const bytes = Buffer.from(await book.xlsx.writeBuffer());
  const slug = (session.annee || session.libelle).replace(/[^0-9A-Za-z]+/g, "-");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="candidatures-${slug}.xlsx"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
