/** Mode démonstration : activé volontairement depuis le bas de l’accueil. */
export const DEMO_COOKIE = "iscae_demo";

export type DemoProfile = {
  key: string;
  role: string;
  person: string;
  email: string;
  task: string;
  landing: string;
};

/** Comptes fictifs créés par `npm run db:seed` (adresses example.test). */
export const demoProfiles = [
  {
    key: "nouveau",
    role: "Nouveau candidat",
    person: "Compte vierge",
    email: "",
    task: "Un compte neuf à chaque clic : remplir un dossier depuis zéro, avec la dernière version du formulaire.",
    landing: "/espace",
  },
  {
    key: "candidat",
    role: "Candidat",
    person: "Salma",
    email: "salma@example.test",
    task: "Remplir son dossier (formulaire ou assistant), joindre le justificatif de paiement et le déposer.",
    landing: "/espace",
  },
  {
    key: "coordination",
    role: "Coordination Concours",
    person: "Nora",
    email: "coordination@example.test",
    task: "Vérifier les dossiers, envoyer les courriers et organiser l’écrit, les jurys et l’oral.",
    landing: "/espace",
  },
  {
    key: "fonctionnel",
    role: "Responsable pédagogique Executive MBA",
    person: "Lina",
    email: "fonctionnel@example.test",
    task: "Préparer la grille de l’oral (sur 20), les coefficients et le seuil d’admission.",
    landing: "/configuration",
  },
  {
    key: "evaluateur",
    role: "Jury Oral (président)",
    person: "Jury A",
    email: "jury-a@example.test",
    task: "Président du jury A : saisir la note de l’oral des candidats de son jury.",
    landing: "/evaluations",
  },
  {
    key: "correcteur",
    role: "Évaluateur épreuve écrite",
    person: "Karim",
    email: "correcteur@example.test",
    task: "Saisir la note sur 20 de l’épreuve écrite.",
    landing: "/evaluations",
  },
  {
    key: "concours",
    role: "Candidat présélectionné",
    person: "Amal",
    email: "concours@example.test",
    task: "Dossier présélectionné : retrouver ses convocations et sa décision.",
    landing: "/espace",
  },
  {
    key: "admin",
    role: "Administrateur",
    person: "Admin",
    email: "admin@example.test",
    task: "Créer des comptes et attribuer les rôles.",
    landing: "/administration",
  },
] as const satisfies readonly DemoProfile[];

export type DemoProfileKey = (typeof demoProfiles)[number]["key"];
export const demoProfileKeys = demoProfiles.map((p) => p.key) as [
  DemoProfileKey,
  ...DemoProfileKey[],
];

/** Parcours conseillé pour présenter le site de bout en bout. */
export const demoScenario = [
  ["Salma", "remplit son dossier, joint le justificatif de paiement puis clique sur « Confirmer le dépôt »."],
  ["Nora", "ouvre « Candidatures », choisit la session 2026/2027 et déclare le dossier recevable."],
  ["Lina", "vérifie la grille de l’oral (total sur 20) et la règle : écrit × 1, oral × 1, seuil d’admission."],
  [
    "Nora",
    "ouvre « Concours » : lettres de présélection, convocations à l’écrit, jurys, puis convocations à l’oral.",
  ],
  ["Karim et Jury A", "saisissent les notes : l’écrit pour Karim, l’oral des candidats du jury A pour son président."],
  ["Nora", "consulte les résultats, télécharge l’Excel des décisions et envoie les courriers."],
] as const;
