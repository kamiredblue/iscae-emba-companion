import "./env.mjs";
import { Pool } from "pg";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";
import { seedM2 } from "./seed-m2.mjs";
import { SECTEURS, seedDemo } from "./seed-demo.mjs";
if (
  process.env.DEMO_SEED_ENABLED !== "true" ||
  process.env.NODE_ENV === "production"
)
  throw new Error(
    "Jeu fictif réservé aux essais : DEMO_SEED_ENABLED=true, hors production.",
  );
/* Formulaire de la campagne fictive. Version 1 : rubriques simples. */
const questionsV1 = [
  ["nom", "Nom", "Identité", "texte", true, { maxLength: 100 }],
  ["prenom", "Prénom", "Identité", "texte", true, { maxLength: 100 }],
  ["telephone", "Téléphone", "Identité", "texte", true, { maxLength: 40 }],
  ["adresse", "Adresse", "Identité", "texte", false, {}],
  ["nationalite", "Nationalité", "Identité", "texte", false, {}],
  ["cin", "CIN", "Identité", "texte", false, { maxLength: 40 }],
  ["naissance", "Date de naissance", "Identité", "date", false, {}],
  ["degree", "Dernier diplôme obtenu", "Études", "texte", true, {}],
  ["school", "Établissement", "Études", "texte", true, {}],
  [
    "year",
    "Année d’obtention",
    "Études",
    "nombre",
    true,
    { min: 1950, max: 2100 },
  ],
  [
    "experience",
    "Années d’expérience professionnelle",
    "Expérience",
    "nombre",
    true,
    { min: 0, max: 60 },
  ],
  ["position", "Poste actuel", "Expérience", "texte", false, {}],
  ["company", "Employeur actuel", "Expérience", "texte", false, {}],
  [
    "motivation",
    "Motivation et projet professionnel",
    "Projet",
    "texte",
    true,
    { maxLength: 4000 },
  ],
  [
    "exactitude",
    "Je certifie l’exactitude des informations",
    "Déclarations",
    "booleen",
    true,
    {},
  ],
  [
    "communication",
    "Je souhaite recevoir les communications du programme",
    "Déclarations",
    "booleen",
    false,
    {},
  ],
];
const categories = [
  ["diplome", "Copie du diplôme", true],
  ["cv", "Curriculum vitæ", true],
  ["cin", "Copie de la CIN", false],
  ["travail", "Attestation de travail", false],
  ["photo", "Photo d’identité", false],
  ["synthese", "Note de synthèse", false],
  ["motivation", "Lettre de motivation", false],
  ["recommandations", "Recommandations (dossier PDF)", false],
  ["equivalence", "Équivalence éventuelle", false],
  ["langue", "TOEFL / GMAT facultatif", false],
];

/*
 * Version 2 : ajoute deux rubriques répétables (bouton « + ») demandées pour la
 * recette : autres formations après le dernier diplôme, autres expériences.
 * Les dossiers déjà créés restent sur leur version (pas de migration automatique).
 */
const autresEtudes = [
  "autres_etudes",
  "Autres formations suivies après ce diplôme",
  "Études",
  "groupe",
  false,
  {
    element: "Formation",
    ajout: "Ajouter une formation",
    maxElements: 10,
    champs: [
      {
        code: "intitule",
        libelle: "Formation, diplôme ou certificat",
        type: "texte",
        obligatoire: true,
        aide: "Le nom de la formation. Exemple : « Certificat en gestion de projet (PMP) ».",
      },
      {
        code: "etablissement",
        libelle: "Établissement",
        type: "texte",
        obligatoire: true,
        aide: "L’école, l’université ou l’organisme qui a délivré la formation.",
      },
      {
        code: "annee",
        libelle: "Année d’obtention",
        type: "nombre",
        min: 1950,
        max: 2100,
        aide: "L’année d’obtention. Si la formation est en cours, indiquez l’année de fin prévue.",
      },
    ],
  },
];
const autresExperiences = [
  "autres_experiences",
  "Autres expériences professionnelles",
  "Expérience",
  "groupe",
  false,
  {
    element: "Expérience",
    ajout: "Ajouter une expérience",
    maxElements: 15,
    champs: [
      {
        code: "poste",
        libelle: "Poste",
        type: "texte",
        obligatoire: true,
        aide: "L’intitulé du poste occupé. Exemple : « Contrôleur de gestion ».",
      },
      {
        code: "employeur",
        libelle: "Employeur",
        type: "texte",
        obligatoire: true,
        aide: "Le nom de l’entreprise ou de l’organisation.",
      },
      {
        code: "debut",
        libelle: "Année de début",
        type: "nombre",
        min: 1950,
        max: 2100,
        obligatoire: true,
        aide: "L’année où vous avez commencé à ce poste.",
      },
      {
        code: "fin",
        libelle: "Année de fin",
        type: "nombre",
        min: 1950,
        max: 2100,
        siVide: "en poste",
        aide: "L’année où vous avez quitté ce poste. Laissez vide si vous l’occupez encore.",
      },
    ],
  },
];
const questionsV2 = questionsV1.flatMap((q) =>
  q[0] === "year"
    ? [q, autresEtudes]
    : q[0] === "company"
      ? [q, autresExperiences]
      : [q],
);

/*
 * Version 3 : pièce d’identité au choix (CIN, passeport ou carte de séjour), numéro
 * obligatoire et unique par campagne, et alerte sous 5 ans d’expérience. Le minimum
 * de 5 ans vient du dossier Word (L1 R1) ; l’exception possible à 4 ans et le texte
 * exact de l’alerte restent à valider par l’ISCAE.
 */
const identite = [
  [
    "type_piece_identite",
    "Pièce d’identité",
    "Identité",
    "choix",
    true,
    { choix: ["CIN", "Passeport", "Carte de séjour"] },
  ],
  [
    "numero_piece_identite",
    "Numéro de la pièce d’identité",
    "Identité",
    "texte",
    true,
    {
      maxLength: 40,
      format: "identifiant",
      cleUnique: { type: "type_piece_identite" },
      libelleSelon: {
        question: "type_piece_identite",
        valeurs: {
          CIN: "Numéro de CIN",
          Passeport: "Numéro de passeport",
          "Carte de séjour": "Numéro de la carte de séjour",
        },
      },
    },
  ],
  [
    "validite_piece_identite",
    "Date de fin de validité de la pièce",
    "Identité",
    "date",
    false,
    {},
  ],
];
const alerteExperience = {
  valeur: 5,
  message:
    "Moins de 5 ans d’expérience : en l’état, votre dossier ne sera pas recevable. L’Executive MBA exige au moins 5 ans d’expérience professionnelle comme cadre ; avec moins, la candidature ne peut pas être acceptée par la coordination.",
};
const questionsV3 = questionsV2.flatMap((q) =>
  q[0] === "cin"
    ? identite
    : q[0] === "experience"
      ? [[...q.slice(0, 5), { ...q[5], alerteMin: alerteExperience }]]
      : [q],
);
/*
 * Version 4 : contrôles de saisie (test de charge du 7 décembre 2026). Téléphone de
 * 8 à 15 chiffres, nom et prénom en lettres, date de naissance entre 18 et 80 ans,
 * pièce d’identité en cours de validité (date désormais obligatoire), années de
 * diplôme et d’expérience pas dans le futur, fin d’une expérience pas avant son début,
 * cohérence avec la date de naissance (15 ans d’écart au moins) et motivation d’au
 * moins 100 caractères au dépôt. Seuils fictifs, à valider par l’ISCAE.
 */
const naissance15 = { question: "naissance", ecart: 15, sens: "annee" };
const controlesV4 = {
  nom: { format: "nom" },
  prenom: { format: "nom" },
  telephone: { format: "telephone" },
  naissance: {
    dates: {
      min: "aujourdhui-80a",
      max: "aujourdhui-18a",
      messageMin: "cette date indique plus de 80 ans : vérifiez l’année.",
      messageMax:
        "cette date indique moins de 18 ans ou se situe dans le futur : vérifiez-la.",
    },
  },
  validite_piece_identite: {
    obligatoire: true,
    dates: {
      min: "aujourdhui",
      max: "aujourdhui+20a",
      messageMin:
        "la pièce est expirée. Renouvelez-la ou choisissez une autre pièce en cours de validité.",
      messageMax:
        "une pièce d’identité n’est pas valable plus de 20 ans : vérifiez l’année.",
    },
  },
  year: { anneeMax: 0, coherenceNaissance: naissance15 },
  experience: {
    coherenceNaissance: { question: "naissance", ecart: 15, sens: "duree" },
  },
  motivation: { minLength: 100 },
};
const champsV4 = {
  annee: { anneeMax: 5, coherenceNaissance: naissance15 },
  debut: { anneeMax: 0, coherenceNaissance: naissance15 },
  fin: { anneeMax: 0, apres: "debut" },
};
const questionsV4 = questionsV3.map((q) => {
  const { obligatoire, ...extra } = controlesV4[q[0]] ?? {};
  const options = { ...q[5], ...extra };
  if (options.champs)
    options.champs = options.champs.map((f) => ({ ...f, ...champsV4[f.code] }));
  return [...q.slice(0, 4), obligatoire ?? q[4], options];
});
const categoriesV3 = categories.map((c) =>
  c[0] === "cin"
    ? ["identite", "Copie de la pièce d’identité (CIN, passeport ou carte de séjour)", false]
    : c,
);
/*
 * Version 5 (sessions annuelles, décembre 2026) : sexe (statistiques et équilibre des
 * jurys), secteur d’activité, motivation écrite OU lettre en PDF, justificatif de
 * paiement des frais de dossier (1 000 DH, non remboursables) obligatoire et
 * suppression de la note de synthèse. Règles proposées, à valider par l’ISCAE.
 */
const sexe = ["sexe", "Sexe", "Identité", "choix", true, { choix: ["Femme", "Homme"] }];
const secteur = ["secteur", "Secteur d’activité de l’employeur", "Expérience", "choix", true, { choix: SECTEURS }];
const questionsV5 = questionsV4.flatMap((q) =>
  q[0] === "prenom"
    ? [q, sexe]
    : q[0] === "company"
      ? [q, secteur]
      : q[0] === "motivation"
        ? [[q[0], "Motivation et projet professionnel (ou lettre en PDF)", q[2], q[3], false, { ...q[5], ouPiece: "motivation" }]]
        : [q],
);
const categoriesV5 = [
  ...categoriesV3
    .filter((c) => c[0] !== "synthese")
    .map((c) =>
      c[0] === "motivation" ? ["motivation", "Lettre de motivation (PDF, si vous ne l’écrivez pas)", false] : c,
    ),
  ["paiement", "Justificatif de paiement des frais de dossier (1 000 DH, non remboursables)", true],
];
/*
 * Version 6 (décembre 2026) : plusieurs attestations de travail (une par employeur),
 * motivation obligatoire au choix, écrite ou en lettre jointe. Le 4e élément d’une
 * catégorie indique qu’elle accepte plusieurs fichiers. Règles proposées, à valider
 * par l’ISCAE.
 */
const questionsV6 = questionsV5.map((q) =>
  q[0] === "motivation" ? [q[0], "Motivation et projet professionnel", ...q.slice(2)] : q,
);
const categoriesV6 = categoriesV5.map((c) =>
  c[0] === "travail"
    ? ["travail", "Attestations de travail", false, true]
    : c[0] === "motivation"
      ? ["motivation", "Lettre de motivation", false]
      : c,
);
/*
 * Version 7 (décembre 2026) : « Autres diplômes et formations » remplace « Autres
 * formations suivies après ce diplôme ». La rubrique reçoit tous les autres diplômes
 * (une licence avant le master, par exemple), certificats et formations continues,
 * sans condition de date, comme le dossier de candidature de l’ISCAE. Règle
 * proposée, à valider par l’ISCAE.
 */
const questionsV7 = questionsV6.map((q) =>
  q[0] === "autres_etudes"
    ? [
        q[0],
        "Autres diplômes et formations",
        ...q.slice(2, 5),
        {
          ...q[5],
          tousDiplomes: true,
          element: "Diplôme ou formation",
          ajout: "Ajouter un diplôme ou une formation",
          champs: q[5].champs.map((f) =>
            f.code === "intitule"
              ? {
                  ...f,
                  libelle: "Diplôme, certificat ou formation",
                  aide: "Le nom du diplôme ou de la formation. Exemples : « Licence en économie », « Certificat en gestion de projet (PMP) ».",
                }
              : f,
          ),
        },
      ]
    : q,
);
/** Valeurs d’une catégorie de pièce pour l’insertion : code, libellé, obligatoire, plusieurs fichiers. */
const categoryRow = (q) => [q[0], q[1], q[2], q[3] === true];

const pool = new Pool({
  connectionString: process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL,
});
const c = await pool.connect();
try {
  await c.query("BEGIN");
  await c.query("SELECT pg_advisory_xact_lock(861305)");
  const accounts = [
    ["salma@example.test", "Salma El Amrani", "candidat"],
    ["coordination@example.test", "Nora · Coordination Concours", "coordination"],
    ["admin@example.test", "Administrateur ISCAE", "admin_technique"],
    [
      "fonctionnel@example.test",
      "Lina · Responsable pédagogique Executive MBA",
      "admin_fonctionnel",
    ],
    // Jury Oral : le compte « Jury A » préside le jury A (il saisit les notes de l’oral)…
    ["jury-a@example.test", "Jury A", "evaluateur"],
    ["jury-b@example.test", "Jury B", "evaluateur"],
    ["jury-c@example.test", "Jury C", "evaluateur"],
    ["jury-d@example.test", "Jury D", "evaluateur"],
    // … les autres membres assistent aux entretiens.
    ["evaluateur@example.test", "Hicham · Jury Oral", "evaluateur"],
    ["evaluateur2@example.test", "Sara · Jury Oral", "evaluateur"],
    ["evaluateur3@example.test", "Meryem · Jury Oral", "evaluateur"],
    ["evaluateur4@example.test", "Omar · Jury Oral", "evaluateur"],
    ["correcteur@example.test", "Karim · Évaluateur épreuve écrite", "correcteur_ecrit"],
    ["concours@example.test", "Amal Fictive", "candidat"],
  ];
  const ids = {};
  const passwordHash = await hashPassword("00000000");
  for (const [email, name, role] of accounts) {
    let user = (await c.query('SELECT id FROM "user" WHERE email=$1', [email]))
      .rows[0];
    const existed = !!user;
    if (!user) {
      const id = randomUUID();
      user = (
        await c.query(
          'INSERT INTO "user"(id,name,email,"emailVerified") VALUES($1,$2,$3,true) RETURNING id',
          [id, name, email],
        )
      ).rows[0];
      await c.query(
        'INSERT INTO account(id,"userId","accountId","providerId",password) VALUES($1,$2::uuid,$2::text,\'credential\',$3)',
        [randomUUID(), id, passwordHash],
      );
    }
    if (role !== "candidat" && existed) {
      const existingAdmin = await c.query(
        "SELECT 1 FROM compte_role WHERE compte_id=$1 AND role=$2",
        [user.id, role],
      );
      if (!existingAdmin.rows[0])
        throw new Error(
          "Une adresse de recette existe sans le rôle attendu. Aucun privilège n’a été accordé automatiquement : " +
            email,
        );
    }
    ids[email] = user.id;
    // Libellés du personnel mis à jour (Coordination Concours, Jury Oral…).
    if (existed && role !== "candidat")
      await c.query('UPDATE "user" SET name=$2 WHERE id=$1 AND name<>$2', [user.id, name]);
    await c.query("INSERT INTO compte(id) VALUES($1) ON CONFLICT DO NOTHING", [
      user.id,
    ]);
    await c.query(
      "INSERT INTO compte_role(compte_id,role) VALUES($1,$2) ON CONFLICT DO NOTHING",
      [user.id, role],
    );
    if (role === "candidat")
      await c.query(
        "INSERT INTO candidat(compte_id) VALUES($1) ON CONFLICT DO NOTHING",
        [user.id],
      );
  }
  let campaign = (
    await c.query(
      "SELECT id,code FROM campagne WHERE annee='2026/2027' OR (code='ESSAI-M1' AND annee IS NULL) ORDER BY annee NULLS LAST LIMIT 1",
    )
  ).rows[0];
  if (!campaign)
    campaign = (
      await c.query(
        "INSERT INTO campagne(code,libelle,annee,ouverte,ouverture,cloture) VALUES('2026-2027','Session 2026/2027','2026/2027',true,'2026-09-01T09:00:00+01:00','2027-08-31T23:59:00+01:00') RETURNING id,code",
      )
    ).rows[0];
  await c.query(
    "INSERT INTO perimetre_coord(compte_id,campagne_id) VALUES($1,$2) ON CONFLICT DO NOTHING",
    [ids["coordination@example.test"], campaign.id],
  );
  let form = (
    await c.query(
      "SELECT id FROM formulaire_version WHERE campagne_id=$1 AND numero=1",
      [campaign.id],
    )
  ).rows[0];
  if (!form) {
    form = (
      await c.query(
        "INSERT INTO formulaire_version(campagne_id,numero,etat,auteur_id) VALUES($1,1,'brouillon',$2) RETURNING id",
        [campaign.id, ids["coordination@example.test"]],
      )
    ).rows[0];
    for (const [ordre, q] of questionsV1.entries())
      await c.query(
        "INSERT INTO question_version(formulaire_version_id,code,libelle,rubrique,type,obligatoire,options,ordre) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8)",
        [form.id, ...q.slice(0, 5), JSON.stringify(q[5]), ordre],
      );
    for (const q of categories)
      await c.query(
        "INSERT INTO categorie_piece_version(formulaire_version_id,code,libelle,obligatoire,multiple,formats,max_octets) VALUES($1,$2,$3,$4,$5,$6,5242880)",
        [form.id, ...categoryRow(q), ["application/pdf", "image/png", "image/jpeg"]],
      );
    await c.query(
      "UPDATE formulaire_version SET etat='publie',publie_le=now() WHERE id=$1",
      [form.id],
    );
  }
  const sources = [
    [
      "demo:pieces",
      "CV, copie du diplôme et justificatif de paiement des frais de dossier (1 000 DH, non remboursables) sont obligatoires dans cette campagne fictive. La motivation peut être écrite dans le formulaire ou jointe en PDF : l’un ou l’autre suffit. Les autres catégories sont facultatives pour les essais. Formats : PDF, PNG, JPEG, 5 Mo maximum par fichier.",
    ],
    [
      "demo:recevabilite",
      "La complétude du dossier (rubriques et pièces fournies) et sa recevabilité sont deux contrôles distincts. La coordination décide de la recevabilité selon les règles officielles de l’ISCAE. Seuls les dossiers déclarés recevables peuvent être convoqués au concours.",
    ],
    [
      "demo:parcours",
      "Connectez-vous, créez votre brouillon, renseignez les rubriques et joignez les pièces. Relisez le récapitulatif et confirmez le dépôt. La coordination instruit ensuite le dossier. Le formulaire et l’assistant de candidature complètent le même dossier.",
    ],
  ];
  // Référentiel fictif : le caractère non officiel figure dans le titre, pas dans le texte,
  // pour que l’assistant puisse s’appuyer sur le contenu. Version 2 mise à jour par le seed.
  for (const [reference, contenu] of sources)
    await c.query(
      "INSERT INTO source_assistant(campagne_id,titre,reference,version,contenu,approuve,publie_le) VALUES($1,'Référentiel fictif de recette · non officiel',$2,'essai-2',$3,true,now()) ON CONFLICT(campagne_id,reference) DO UPDATE SET contenu=EXCLUDED.contenu,version=EXCLUDED.version WHERE source_assistant.version<>EXCLUDED.version OR source_assistant.contenu<>EXCLUDED.contenu",
      [campaign.id, reference, contenu],
    );
  const oralGridId = await seedM2(c, ids);
  /*
   * Versions suivantes du formulaire, publiées dans l’ordre si la version publiée ne
   * les contient pas encore : un numéro de version a ainsi le même contenu sur chaque
   * base. Chaque publication retire la précédente ; les dossiers gardent leur version.
   */
  const versions = [
    {
      marker: "code='autres_etudes'",
      questions: questionsV2,
      categories,
      summary: "rubriques répétables « + »",
    },
    {
      marker: "code='type_piece_identite'",
      questions: questionsV3,
      categories: categoriesV3,
      summary: "pièce d’identité au choix, numéro unique, alerte d’expérience",
    },
    {
      marker: "code='telephone' AND options->>'format'='telephone'",
      questions: questionsV4,
      categories: categoriesV3,
      summary: "contrôles de saisie",
    },
    {
      marker: "code='sexe'",
      questions: questionsV5,
      categories: categoriesV5,
      summary: "sexe, secteur, motivation ou lettre, justificatif de paiement",
    },
    {
      check:
        "SELECT 1 FROM categorie_piece_version WHERE formulaire_version_id=$1 AND code='travail' AND multiple",
      questions: questionsV6,
      categories: categoriesV6,
      summary: "plusieurs attestations de travail, motivation écrite ou lettre jointe",
    },
    {
      marker: "code='autres_etudes' AND options->>'tousDiplomes'='true'",
      questions: questionsV7,
      categories: categoriesV6,
      summary: "autres diplômes et formations, sans condition de date",
    },
  ];
  for (const version of versions) {
    const published = (
      await c.query(
        "SELECT id FROM formulaire_version WHERE campagne_id=$1 AND etat='publie'",
        [campaign.id],
      )
    ).rows[0];
    const present =
      published &&
      (
        await c.query(
          version.check ??
            `SELECT 1 FROM question_version WHERE formulaire_version_id=$1 AND ${version.marker}`,
          [published.id],
        )
      ).rows[0];
    if (present) continue;
    const next = (
      await c.query(
        "INSERT INTO formulaire_version(campagne_id,numero,etat,auteur_id) SELECT $1,COALESCE(max(numero),0)+1,'brouillon',$2 FROM formulaire_version WHERE campagne_id=$1 RETURNING id,numero",
        [campaign.id, ids["coordination@example.test"]],
      )
    ).rows[0];
    for (const [ordre, q] of version.questions.entries())
      await c.query(
        "INSERT INTO question_version(formulaire_version_id,code,libelle,rubrique,type,obligatoire,options,ordre) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8)",
        [next.id, ...q.slice(0, 5), JSON.stringify(q[5]), ordre],
      );
    for (const q of version.categories)
      await c.query(
        "INSERT INTO categorie_piece_version(formulaire_version_id,code,libelle,obligatoire,multiple,formats,max_octets) VALUES($1,$2,$3,$4,$5,$6,5242880)",
        [next.id, ...categoryRow(q), ["application/pdf", "image/png", "image/jpeg"]],
      );
    if (published)
      await c.query("UPDATE formulaire_version SET etat='retire' WHERE id=$1", [
        published.id,
      ]);
    await c.query(
      "UPDATE formulaire_version SET etat='publie',publie_le=now() WHERE id=$1",
      [next.id],
    );
    console.log(
      "Formulaire v" +
        next.numero +
        " publié (" +
        version.summary +
        "). Les dossiers existants gardent leur version.",
    );
  }
  const demo = await seedDemo(c, { ids, passwordHash, campaign, oralGridId });
  await c.query("COMMIT");
  console.log("Jeu fictif chargé sans effacer les dossiers existants.");
  console.log(
    `Sessions ${demo.sessions.join(" et ")} : ${demo.created} dossier(s) fictif(s) créé(s).`,
  );
  console.log(
    "Comptes : salma@example.test (brouillon), concours@example.test (présélectionnée), coordination@example.test",
  );
  console.log(
    "Responsable pédagogique : fonctionnel@example.test · Jury Oral : jury-a@ à jury-d@example.test (présidents), evaluateur@ à evaluateur4@example.test",
  );
  console.log(
    "Évaluateur épreuve écrite : correcteur@example.test · Administration : admin@example.test",
  );
  console.log("Mot de passe fictif commun : 00000000");
} catch (e) {
  await c.query("ROLLBACK");
  throw e;
} finally {
  c.release();
  await pool.end();
}
