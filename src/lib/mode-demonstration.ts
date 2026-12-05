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
    task: "Remplir son dossier (formulaire ou assistant) et le déposer.",
    landing: "/espace",
  },
  {
    key: "coordination",
    role: "Coordination EMBA",
    person: "Nora",
    email: "coordination@example.test",
    task: "Vérifier les dossiers, puis organiser le concours.",
    landing: "/espace",
  },
  {
    key: "fonctionnel",
    role: "Administration fonctionnelle",
    person: "Lina",
    email: "fonctionnel@example.test",
    task: "Préparer les grilles de notation et la règle de calcul.",
    landing: "/configuration",
  },
  {
    key: "evaluateur",
    role: "Évaluateur",
    person: "Hicham",
    email: "evaluateur@example.test",
    task: "Noter les candidats qui lui sont confiés.",
    landing: "/evaluations",
  },
  {
    key: "concours",
    role: "Candidat accepté",
    person: "Amal",
    email: "concours@example.test",
    task: "Dossier déjà accepté : retrouver sa convocation.",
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
  ["Salma", "remplit son dossier puis clique sur « Confirmer le dépôt »."],
  ["Nora", "ouvre le dossier dans « Candidatures » et le déclare recevable."],
  [
    "Lina",
    "vérifie la grille de notation (une grille d’exemple est déjà publiée).",
  ],
  [
    "Nora",
    "ouvre « Concours » et suit les 6 étapes : épreuves, horaires, candidats, convocations, présences.",
  ],
  ["Hicham", "note le candidat dans « Mes évaluations » puis valide."],
  [
    "Lina",
    "publie la règle de calcul ; Nora consulte et exporte les résultats.",
  ],
] as const;
