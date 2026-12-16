/**
 * Modèles de courriers modifiables par la Coordination Concours : la lettre de
 * présélection (e-mail), les convocations à l’écrit et à l’oral (PDF + e-mail) et la
 * lettre d’acceptation (PDF). Tous les documents gardent les couleurs de l’ISCAE
 * (or et bleu nuit). Tous les textes et la mise en page des convocations se
 * modifient (documents à apporter, consignes, heure d’accueil comprises) ; la date,
 * l’heure et le lieu de l’épreuve viennent toujours du planning.
 *
 * Textes proposés pour la démonstration, à valider par l’ISCAE. Chaque
 * enregistrement crée une nouvelle version : les documents déjà émis gardent le
 * texte et la mise en page de leur version.
 */

export const MODELE_CODES = [
  "preselection",
  "convocation_ecrit",
  "convocation_oral",
  "lettre_acceptation",
] as const;
export type ModeleCode = (typeof MODELE_CODES)[number];

export const MODELE_INFOS: Record<
  ModeleCode,
  { titre: string; description: string; format: "email" | "pdf" }
> = {
  preselection: {
    titre: "Lettre de présélection",
    description:
      "E-mail envoyé aux candidats dont le dossier est retenu pour passer le concours.",
    format: "email",
  },
  convocation_ecrit: {
    titre: "Convocation à l’épreuve écrite",
    description:
      "Document PDF joint à l’e-mail de convocation à l’écrit (sans jury).",
    format: "pdf",
  },
  convocation_oral: {
    titre: "Convocation à l’entretien oral",
    description:
      "Document PDF joint à l’e-mail de convocation à l’oral. Le jury n’y figure jamais.",
    format: "pdf",
  },
  lettre_acceptation: {
    titre: "Lettre d’acceptation",
    description:
      "Courrier PDF remis aux candidats admis, téléchargeable depuis leur espace.",
    format: "pdf",
  },
};

/** Couleurs des documents : uniquement l’or et le bleu nuit de l’ISCAE. */
export const COULEURS = {
  or: {
    label: "Or et bleu nuit (ISCAE)",
    principal: "#0c1a3a",
    accent: "#caa51e",
    accentFonce: "#8a6a17",
    fond: "#fcf5e4",
    bordure: "#e7cf8a",
  },
} as const;
export type Couleur = keyof typeof COULEURS;

/** Réglages de mise en page communs aux documents PDF. */
export type MiseEnPage = {
  couleur: Couleur;
  /** Afficher le logo du Groupe ISCAE en haut de page. */
  logo: boolean;
  police: "normale" | "grande";
  alignement: "justifie" | "gauche";
};

export type ModeleConvocation = MiseEnPage & {
  titre: string;
  sousTitre: string;
  introduction: string;
  documents: string[];
  consignes: string[];
  accueilMinutes: number;
  contact: string;
  /** Code QR de vérification en bas de page. */
  qr: boolean;
  mailObjet: string;
  mailIntro: string;
};
export type ModeleLettre = MiseEnPage & {
  titre: string;
  objet: string;
  corps: string;
  etapesTitre: string;
  etapes: string[];
  formule: string;
  signature: string;
  signatureSous: string;
};
export type ModelePreselection = { objet: string; message: string };
export type ModeleContenu = {
  preselection: ModelePreselection;
  convocation_ecrit: ModeleConvocation;
  convocation_oral: ModeleConvocation;
  lettre_acceptation: ModeleLettre;
};

const MISE_EN_PAGE: MiseEnPage = {
  couleur: "or",
  logo: true,
  police: "normale",
  alignement: "justifie",
};
const CONTACT =
  "Coordination Concours · Executive MBA · Groupe ISCAE\nKm 9,5 Route de Nouasseur, BP 8114, Casablanca\nPour toute question, répondez à l’e-mail de convocation.";
const DOCUMENTS = [
  "Cette convocation, imprimée ou affichée sur votre téléphone.",
  "Votre carte d’identité nationale (CIN) ou votre passeport, en cours de validité.",
];

export const MODELES_PAR_DEFAUT: ModeleContenu = {
  preselection: {
    objet:
      "Executive MBA ISCAE · Vous êtes présélectionné(e) pour le concours {annee}",
    message: [
      "Bonjour {prenom},",
      "Nous avons le plaisir de vous informer que votre dossier de candidature à l’Executive MBA du Groupe ISCAE a été retenu : vous êtes présélectionné(e) pour le concours d’entrée de la session {annee}.",
      "Le concours se déroule en deux temps : une épreuve écrite, puis un entretien oral devant un jury. Vous recevrez prochainement votre convocation à l’épreuve écrite, avec la date, l’heure et le lieu.",
      "Toute l’équipe vous félicite pour cette première étape et reste à votre disposition pour toute question.",
    ].join("\n\n"),
  },
  convocation_ecrit: {
    ...MISE_EN_PAGE,
    titre: "Convocation",
    sousTitre: "à l’épreuve écrite du concours d’entrée",
    introduction:
      "Nous avons le plaisir de vous convoquer à l’épreuve écrite du concours d’entrée de l’Executive MBA du Groupe ISCAE, session {annee}. Merci de vous présenter muni(e) des documents demandés et de respecter les consignes indiquées ci-dessous.",
    documents: DOCUMENTS,
    consignes: [
      "Présentez-vous à l’accueil au moins 30 minutes avant le début de l’épreuve.",
      "Munissez-vous de stylos à encre bleue ou noire.",
      "Téléphones et objets connectés doivent être éteints et rangés pendant toute l’épreuve.",
      "Aucun document n’est autorisé, sauf indication contraire de la coordination.",
    ],
    accueilMinutes: 30,
    contact: CONTACT,
    qr: true,
    mailObjet: "Votre convocation à l’épreuve écrite · {date} à {heure}",
    mailIntro:
      "Vous êtes convoqué(e) à l’épreuve écrite du concours d’entrée de l’Executive MBA, session {annee}. Votre convocation officielle est jointe à cet e-mail (PDF) : imprimez-la ou gardez-la sur votre téléphone.",
  },
  convocation_oral: {
    ...MISE_EN_PAGE,
    titre: "Convocation",
    sousTitre: "à l’entretien oral du concours d’entrée",
    introduction:
      "Nous avons le plaisir de vous convoquer à l’entretien oral du concours d’entrée de l’Executive MBA du Groupe ISCAE, session {annee}. Vous serez reçu(e) par un jury à l’heure indiquée ci-dessous. Merci de vous présenter muni(e) des documents demandés.",
    documents: DOCUMENTS,
    consignes: [
      "Présentez-vous à l’accueil au moins 20 minutes avant votre heure de passage.",
      "Préparez une courte présentation de votre parcours et de votre projet professionnel.",
      "Apportez un exemplaire de votre CV.",
      "Votre téléphone doit rester éteint pendant l’entretien.",
    ],
    accueilMinutes: 20,
    contact: CONTACT,
    qr: true,
    mailObjet: "Votre convocation à l’entretien oral · {date} à {heure}",
    mailIntro:
      "Vous êtes convoqué(e) à l’entretien oral du concours d’entrée de l’Executive MBA, session {annee}. Votre convocation officielle, avec votre heure de passage, est jointe à cet e-mail (PDF).",
  },
  lettre_acceptation: {
    ...MISE_EN_PAGE,
    titre: "Lettre d’acceptation",
    objet: "Objet : admission au programme Executive MBA",
    corps: [
      "Madame, Monsieur,",
      "Nous avons le plaisir de vous informer qu’à l’issue du concours d’entrée de la session {annee}, le jury de l’Executive MBA du Groupe ISCAE a retenu votre candidature. Vous êtes admis(e) au programme Executive MBA.",
      "Cette admission récompense la qualité de votre parcours et de votre projet professionnel. Elle deviendra définitive après la confirmation de votre inscription et l’accomplissement des formalités décrites ci-dessous.",
      "Toute l’équipe de l’Executive MBA vous adresse ses plus sincères félicitations et se réjouit de vous accueillir prochainement.",
    ].join("\n\n"),
    etapesTitre: "VOS PROCHAINES ÉTAPES",
    etapes: [
      "Confirmez votre inscription auprès de la coordination Executive MBA.",
      "Transmettez les pièces administratives demandées (originaux des diplômes, CIN, photo).",
      "Réglez les frais de scolarité selon les modalités qui vous seront communiquées.",
      "Préparez la rentrée : le calendrier et le lieu des premiers cours vous seront envoyés.",
    ],
    formule:
      "Veuillez agréer, Madame, Monsieur, l’expression de nos salutations distinguées.",
    signature: "La Coordination de l’Executive MBA",
    signatureSous: "Groupe ISCAE",
  },
};

/** Variables disponibles dans les textes, avec leur valeur d’exemple. */
export const VARIABLES: Record<string, { aide: string; exemple: string }> = {
  prenom: { aide: "Prénom du candidat", exemple: "Salma" },
  nom: { aide: "Nom complet du candidat", exemple: "Salma El Amrani" },
  annee: { aide: "Année universitaire de la session", exemple: "2026/2027" },
  session: { aide: "Nom du concours", exemple: "Concours Executive MBA 2026/2027" },
  code: { aide: "Identifiant candidat", exemple: "EMBA-1A2B3C4D" },
  date: { aide: "Date de l’épreuve (convocations)", exemple: "samedi 16 janvier 2027" },
  heure: { aide: "Heure de début ou de passage (convocations)", exemple: "9 h 00" },
  lieu: { aide: "Lieu de l’épreuve (convocations)", exemple: "Amphithéâtre A" },
};

/** Remplace {prenom}, {annee}… ; une variable inconnue reste telle quelle. */
export function fillTemplate(text: string, values: Record<string, string>) {
  return text.replace(/\{([a-z]+)\}/g, (all, key: string) =>
    key in values ? values[key] : all,
  );
}

/** Remplace les variables dans tous les textes d’un modèle (listes comprises). */
export function fillContent<T>(contenu: T, values: Record<string, string>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(contenu as Record<string, unknown>))
    out[k] =
      typeof v === "string"
        ? fillTemplate(v, values)
        : Array.isArray(v)
          ? v.map((x) => (typeof x === "string" ? fillTemplate(x, values) : x))
          : v;
  return out as T;
}

/** Parties modifiables d’une convocation : tout, sauf les couleurs. */
const CONVOCATION_MODIFIABLE = [
  "titre",
  "sousTitre",
  "introduction",
  "accueilMinutes",
  "documents",
  "consignes",
  "contact",
  "mailObjet",
  "mailIntro",
  "logo",
  "qr",
  "police",
  "alignement",
];
/**
 * Parties modifiables de chaque modèle. Le reste (les couleurs de l’ISCAE) vient
 * toujours du modèle par défaut.
 */
export const MODIFIABLES: Record<ModeleCode, string[]> = {
  preselection: ["objet", "message"],
  convocation_ecrit: CONVOCATION_MODIFIABLE,
  convocation_oral: CONVOCATION_MODIFIABLE,
  lettre_acceptation: [
    "titre",
    "objet",
    "corps",
    "etapesTitre",
    "etapes",
    "formule",
    "signature",
    "signatureSous",
    "logo",
    "police",
    "alignement",
  ],
};

/**
 * Modèle complet : les parties modifiables enregistrées, le reste par défaut. Une
 * ancienne version qui modifiait la couleur est ramenée aux couleurs de l’ISCAE.
 */
export function withDefaults<C extends ModeleCode>(
  code: C,
  contenu: unknown,
): ModeleContenu[C] {
  const base = MODELES_PAR_DEFAUT[code];
  if (!contenu || typeof contenu !== "object") return base;
  const merged = { ...base } as Record<string, unknown>;
  for (const [k, v] of Object.entries(contenu as Record<string, unknown>))
    if (MODIFIABLES[code].includes(k) && v !== undefined && v !== null) merged[k] = v;
  return merged as ModeleContenu[C];
}
