/**
 * E-mails envoyés aux candidats : convocation, admission, réponse négative.
 * Même présentation pour tous (logo, bandeau, carte d’informations, bouton vers
 * l’espace candidat). Aucun e-mail ne mentionne de note.
 * Textes proposés pour la démonstration, à valider par l’ISCAE.
 */
import type { LetterSnapshot } from "./admission-letter.ts";
import {
  NEXT_AFTER_REFUSAL,
  NEXT_STEPS,
  concoursDe,
  epreuvesPhrase,
  typo,
} from "./admission-letter.ts";
import type { MailContent } from "./mailer.ts";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const casablanca = (v: string | Date, o: Intl.DateTimeFormatOptions) =>
  new Date(v).toLocaleString("fr-FR", { timeZone: "Africa/Casablanca", ...o });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const longDay = (v: string | Date) =>
  capital(casablanca(v, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
/** « 9 h 00 », « 14 h 30 » (heure de Casablanca). */
export const hour = (v: string | Date) =>
  casablanca(v, { hour: "2-digit", minute: "2-digit" })
    .replace(":", " h ")
    .replace(/^0/, "");
const espace = (site: string) => site.replace(/\/+$/, "") + "/espace";

type Layout = {
  preheader: string;
  eyebrow: string;
  title: string;
  /** Couleur d’accent : or pour les bonnes nouvelles, bleu nuit pour une réponse sobre. */
  accent: "gold" | "navy";
  /** Paragraphes (HTML déjà échappé). */
  intro: string[];
  card?: { title: string; rows: [string, string][] };
  button?: { label: string; href: string; note?: string };
  boxes?: { title: string; items: string[] }[];
  outro?: string[];
  signature?: string;
  footer: string;
};

function layout(l: Layout) {
  const accent = l.accent === "gold" ? "#caa51e" : "#0c1a3a";
  const eyebrow = l.accent === "gold" ? "#8a6a17" : "#42506a";
  const p = (html: string) => `<p style="margin:0 0 14px">${html}</p>`;
  const card = l.card
    ? `<tr><td style="padding:6px 36px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fcf5e4;border:1px solid #e7cf8a;border-radius:12px">
<tr><td style="padding:16px 20px 6px;font-size:11px;letter-spacing:1.6px;color:#8a6a17;font-weight:bold">${escapeHtml(l.card.title)}</td></tr>
${l.card.rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:5px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="110" valign="top" style="font-size:13px;color:#5a687d;padding-top:1px">${escapeHtml(k)}</td><td valign="top" style="font-size:15px;color:#0c1a3a;font-weight:bold">${escapeHtml(v)}</td></tr></table></td></tr>`,
  )
  .join("")}
<tr><td style="height:12px;font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr>`
    : "";
  const button = l.button
    ? `<tr><td align="center" style="padding:22px 36px 6px">
<a href="${escapeHtml(l.button.href)}" style="display:inline-block;background:#0c1a3a;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 28px;border-radius:999px;border:2px solid ${accent}">${escapeHtml(l.button.label)}</a>
${l.button.note ? `<p style="margin:10px 0 0;font-size:12.5px;color:#5a687d;line-height:1.5">${l.button.note}</p>` : ""}</td></tr>`
    : "";
  const boxes = (l.boxes ?? [])
    .map(
      (b) => `<tr><td style="padding:14px 36px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f8fb;border:1px solid #e3e8f0;border-radius:10px">
<tr><td style="padding:14px 20px;font-size:14px;line-height:1.6"><p style="margin:0 0 6px;font-size:11px;letter-spacing:1.5px;color:${eyebrow};font-weight:bold">${escapeHtml(b.title)}</p>
${b.items.map((x) => `<p style="margin:5px 0"><span style="color:${accent === "#0c1a3a" ? "#0c1a3a" : "#caa51e"};font-weight:bold">•</span>&nbsp; ${escapeHtml(x)}</p>`).join("")}</td></tr></table></td></tr>`,
    )
    .join("");
  return typo(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(l.title)}</title></head>
<body style="margin:0;padding:0;background:#f2f4f8;font-family:Arial,Helvetica,sans-serif;color:#17233d">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(l.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4f8;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px rgba(12,26,58,.12)">
<tr><td style="height:6px;background:${accent};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:26px 36px 8px"><img src="cid:logo@iscae" alt="Groupe ISCAE" width="130" style="display:block;border:0"></td></tr>
<tr><td style="padding:8px 36px 0"><p style="margin:0;font-size:12px;letter-spacing:2px;color:${eyebrow};font-weight:bold">${escapeHtml(l.eyebrow)}</p>
<h1 style="margin:10px 0 0;font-size:26px;line-height:1.25;color:#0c1a3a">${escapeHtml(l.title)}</h1></td></tr>
<tr><td style="padding:18px 36px 4px;font-size:15px;line-height:1.65">${l.intro.map(p).join("")}</td></tr>
${card}${button}${boxes}
<tr><td style="padding:22px 36px 30px;font-size:14.5px;line-height:1.65">${(l.outro ?? []).map(p).join("")}${l.signature ?? `Bien cordialement,<br><strong style="color:#0c1a3a">La Coordination de l’Executive MBA</strong><br><span style="color:#5a687d">Groupe ISCAE · Casablanca</span>`}</td></tr>
<tr><td style="padding:14px 36px;background:#0c1a3a;color:#c9d2e3;font-size:11.5px;line-height:1.55">${l.footer}</td></tr>
</table>
<p style="margin:14px 0 0;font-size:11px;color:#8a96aa">Executive MBA du Groupe ISCAE · Ce message vous est adressé dans le cadre de votre candidature.</p>
</td></tr></table></body></html>`);
}

/* ---------- Convocation ---------- */

export type ConvocationMail = {
  prenom: string;
  candidat: string;
  candidat_code: string;
  session: string;
  campagne: string;
  epreuve: string;
  type: string;
  debut: string;
  fin: string;
  lieu: string;
  reference: string;
  accueil_minutes: number;
  documents: string[];
  consignes: string[];
  /** Objet et introduction du modèle (textes déjà personnalisés). */
  mailObjet?: string;
  mailIntro?: string;
};

/** Paragraphes d’un texte saisi (séparés par une ligne vide), échappés pour le HTML. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => escapeHtml(p).replace(/\n/g, "<br>"));

/** Convocation : le jury n’est jamais indiqué (anonymat), seulement l’heure et le lieu. */
export function convocationEmail(d: ConvocationMail, siteUrl: string): MailContent {
  const oral = d.type === "oral";
  const kind = oral ? "l’entretien oral" : "l’épreuve écrite";
  const welcome = new Date(new Date(d.debut).getTime() - d.accueil_minutes * 60000);
  const rows: [string, string][] = [
    ["Épreuve", d.epreuve],
    ["Date", longDay(d.debut)],
    oral
      ? ["Passage", `à ${hour(d.debut)}`]
      : ["Horaire", `de ${hour(d.debut)} à ${hour(d.fin)}`],
    ...(d.accueil_minutes > 0
      ? ([["Accueil", `à partir de ${hour(welcome)} (${d.accueil_minutes} min avant)`]] as [string, string][])
      : []),
    ["Lieu", d.lieu],
  ];
  const link = espace(siteUrl);
  const subject =
    d.mailObjet ||
    `Votre convocation · ${d.epreuve} · ${longDay(d.debut).toLowerCase()} à ${hour(d.debut)}`;
  const intro = d.mailIntro
    ? paragraphs(d.mailIntro)
    : [
        `Vous êtes convoqué(e) à <strong>${kind}</strong> ${escapeHtml(concoursDe(d.session))}. Voici l’essentiel à retenir :`,
      ];
  const html = layout({
    preheader: `${longDay(d.debut)} à ${hour(d.debut)} · ${d.lieu}. Votre convocation est jointe.`,
    eyebrow: "EXECUTIVE MBA · CONCOURS D’ENTRÉE",
    title: `Bonjour ${d.prenom}, voici votre convocation`,
    accent: "gold",
    intro,
    card: { title: oral ? "VOTRE ENTRETIEN" : "VOTRE ÉPREUVE", rows },
    button: {
      label: "Voir ma convocation dans mon espace",
      href: link,
      note: "Votre convocation officielle est <strong>jointe à cet e-mail (PDF)</strong>. Imprimez-la ou gardez-la sur votre téléphone : elle vous sera demandée à l’accueil.",
    },
    boxes: [
      ...(d.documents.length ? [{ title: "À APPORTER LE JOUR J", items: d.documents }] : []),
      ...(d.consignes.length ? [{ title: "BON À SAVOIR", items: d.consignes }] : []),
    ],
    outro: [
      "En cas d’empêchement, prévenez-nous le plus tôt possible en répondant simplement à cet e-mail. Nous vous souhaitons une excellente préparation.",
    ],
    footer: `Référence ${escapeHtml(d.reference)} · Identifiant candidat ${escapeHtml(d.candidat_code)} · ${escapeHtml(d.campagne)}`,
  });
  const text = [
    `Bonjour ${d.prenom},`,
    "",
    d.mailIntro || `Vous êtes convoqué(e) à ${kind} ${concoursDe(d.session)}.`,
    "",
    ...rows.map(([k, v]) => `${k} : ${v}`),
    "",
    "Votre convocation officielle est jointe à cet e-mail (PDF). Elle est aussi dans votre espace candidat :",
    link,
    ...(d.documents.length ? ["", "À apporter :", ...d.documents.map((x) => "- " + x)] : []),
    ...(d.consignes.length ? ["", "Bon à savoir :", ...d.consignes.map((x) => "- " + x)] : []),
    "",
    "En cas d’empêchement, prévenez-nous le plus tôt possible en répondant à cet e-mail.",
    "",
    "Bien cordialement,",
    "La Coordination Concours de l’Executive MBA — Groupe ISCAE",
    "",
    `Référence ${d.reference}`,
  ].join("\n");
  return { subject, html, text };
}

/* ---------- Lettre de présélection ---------- */

/** E-mail de présélection : objet et message écrits par la Coordination Concours. */
export function preselectionEmail(
  d: { objet: string; message: string; code: string; annee: string },
  siteUrl: string,
): MailContent {
  const link = espace(siteUrl);
  const html = layout({
    preheader: "Votre dossier est retenu pour le concours d’entrée de l’Executive MBA.",
    eyebrow: "EXECUTIVE MBA · PRÉSÉLECTION",
    title: "Vous êtes présélectionné(e)",
    accent: "gold",
    intro: paragraphs(d.message),
    button: { label: "Ouvrir mon espace candidat", href: link },
    footer: `Identifiant candidat ${escapeHtml(d.code)}${d.annee ? " · Session " + escapeHtml(d.annee) : ""}`,
    signature: `Bien cordialement,<br><strong style="color:#0c1a3a">La Coordination Concours · Executive MBA</strong><br><span style="color:#5a687d">Groupe ISCAE · Casablanca</span>`,
  });
  const text = [d.message, "", "Votre espace candidat : " + link, "", "La Coordination Concours · Executive MBA — Groupe ISCAE"].join("\n");
  return { subject: d.objet, html, text };
}

/* ---------- Décision après le concours ---------- */

/** Admission ou réponse négative. Le courrier officiel se télécharge après connexion. */
export function decisionEmail(d: LetterSnapshot, siteUrl: string): MailContent {
  const link = espace(siteUrl);
  const first = d.prenom || d.candidat;
  const after = d.epreuves?.length ? epreuvesPhrase(d.epreuves) : "";
  if (d.decision === "non_admis") {
    const subject = "Votre candidature à l’Executive MBA ISCAE : réponse du jury";
    const html = layout({
      preheader: "La réponse du jury à votre candidature et votre courrier officiel.",
      eyebrow: "EXECUTIVE MBA · RÉPONSE À VOTRE CANDIDATURE",
      title: `Bonjour ${first},`,
      accent: "navy",
      intro: [
        `Nous vous remercions sincèrement pour votre candidature à l’Executive MBA du Groupe ISCAE et pour l’engagement dont vous avez fait preuve tout au long ${escapeHtml(concoursDe(d.session))}${after ? " (" + escapeHtml(after) + ")" : ""}.`,
        "Après délibération, le jury n’a malheureusement pas pu retenir votre candidature pour cette promotion. Le nombre de places étant limité, cette décision a été difficile à prendre : elle ne remet en cause ni la qualité de votre parcours, ni la valeur de votre projet.",
        "Votre courrier officiel est disponible dans votre espace candidat.",
      ],
      button: { label: "Consulter mon courrier", href: link },
      boxes: [{ title: "ET MAINTENANT ?", items: NEXT_AFTER_REFUSAL }],
      outro: ["Nous vous souhaitons pleine réussite dans la suite de votre parcours professionnel."],
      footer: `Référence ${escapeHtml(d.reference)} · Pour votre confidentialité, le courrier n’est pas joint : il se consulte uniquement après connexion à votre espace.`,
    });
    const text = [
      `Bonjour ${first},`,
      "",
      `Nous vous remercions sincèrement pour votre candidature à l’Executive MBA du Groupe ISCAE et pour l’engagement dont vous avez fait preuve tout au long ${concoursDe(d.session)}${after ? " (" + after + ")" : ""}.`,
      "",
      "Après délibération, le jury n’a malheureusement pas pu retenir votre candidature pour cette promotion. Le nombre de places étant limité, cette décision a été difficile à prendre : elle ne remet en cause ni la qualité de votre parcours, ni la valeur de votre projet.",
      "",
      "Votre courrier officiel est disponible dans votre espace candidat :",
      link,
      "",
      "Et maintenant ?",
      ...NEXT_AFTER_REFUSAL.map((x) => "- " + x),
      "",
      "Nous vous souhaitons pleine réussite dans la suite de votre parcours professionnel.",
      "",
      "Bien cordialement,",
      "La Coordination de l’Executive MBA — Groupe ISCAE",
      "",
      `Référence ${d.reference}`,
    ].join("\n");
    return { subject, html, text };
  }
  const subject = `Félicitations ${first} : vous êtes admis(e) à l’Executive MBA ISCAE`;
  const html = layout({
    preheader: "Le jury a retenu votre candidature. Votre lettre d’acceptation vous attend.",
    eyebrow: "EXECUTIVE MBA · ADMISSION",
    title: `Félicitations ${first} !`,
    accent: "gold",
    intro: [
      `Nous avons le grand plaisir de vous annoncer que le jury de l’Executive MBA du Groupe ISCAE a <strong>retenu votre candidature</strong> à l’issue ${escapeHtml(concoursDe(d.session))}${after ? " (" + escapeHtml(after) + ")" : ""}.`,
      "Cette admission récompense votre parcours, votre engagement et la solidité de votre projet. Vous rejoindrez une promotion de cadres et de dirigeants qui, comme vous, ont choisi de donner un nouvel élan à leur carrière.",
      "Votre <strong>lettre d’acceptation officielle</strong> vous attend dans votre espace candidat.",
    ],
    button: {
      label: "Télécharger ma lettre d’acceptation",
      href: link,
      note: "Connectez-vous avec votre adresse e-mail habituelle.",
    },
    boxes: [{ title: d.modele?.etapesTitre || "VOS PROCHAINES ÉTAPES", items: d.modele?.etapes ?? NEXT_STEPS }],
    outro: ["Toute l’équipe de l’Executive MBA vous adresse ses plus chaleureuses félicitations et se réjouit de vous accueillir très bientôt."],
    footer: `Référence ${escapeHtml(d.reference)} · Pour votre confidentialité, la lettre n’est pas jointe : elle se télécharge uniquement après connexion à votre espace.`,
  });
  const text = [
    `Félicitations ${first} !`,
    "",
    `Nous avons le grand plaisir de vous annoncer que le jury de l’Executive MBA du Groupe ISCAE a retenu votre candidature à l’issue ${concoursDe(d.session)}${after ? " (" + after + ")" : ""}.`,
    "",
    "Cette admission récompense votre parcours, votre engagement et la solidité de votre projet.",
    "",
    "Votre lettre d’acceptation officielle vous attend dans votre espace candidat :",
    link,
    "",
    "Vos prochaines étapes :",
    ...(d.modele?.etapes ?? NEXT_STEPS).map((s, i) => `${i + 1}. ${s}`),
    "",
    "Toute l’équipe vous félicite et se réjouit de vous accueillir très bientôt.",
    "",
    "La Coordination de l’Executive MBA — Groupe ISCAE",
    "",
    `Référence ${d.reference}`,
  ].join("\n");
  return { subject, html, text };
}
