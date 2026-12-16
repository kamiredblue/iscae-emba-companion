/*
 * Jeu de démonstration (données entièrement fictives, adresses example.test) :
 * - session 2025/2026, fermée : 20 candidats ayant déposé un dossier ;
 * - session 2026/2027, ouverte : 35 candidats aux profils variés (femmes et
 *   hommes, âges, diplômes, secteurs, nationalités), plus le brouillon de Salma.
 * Chaque dossier a ses réponses, ses pièces PDF fictives (dont le justificatif de
 * paiement des frais de dossier), son dépôt et l’historique de ses statuts.
 * Le script est rejouable : un candidat qui a déjà son dossier est laissé tel quel.
 */
import PDFDocument from "pdfkit";
import { randomUUID } from "node:crypto";

/* ------------------------------ Hasard reproductible ------------------------------ */
function generator(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const pick = (list) => list[Math.floor(next() * list.length)];
  return { next, int, pick };
}

/* ------------------------------------ Référentiels ------------------------------------ */
export const SECTEURS = [
  "Banque, finance, assurance",
  "Industrie, énergie",
  "BTP, immobilier",
  "Commerce, distribution",
  "Télécoms, numérique",
  "Conseil, audit",
  "Santé, pharmacie",
  "Administration, secteur public",
  "Transport, logistique",
  "Agroalimentaire, agriculture",
  "Tourisme, hôtellerie",
  "Éducation, formation",
  "Autre",
];
// Employeurs inventés pour la démonstration.
const POSTES = {
  "Banque, finance, assurance": [
    ["Responsable des risques de crédit", "Banque Azurine"],
    ["Chargé d’affaires entreprises", "Crédit Atlantis"],
    ["Souscripteur senior", "Assurances Mirador"],
    ["Contrôleur de gestion", "Azurine Leasing"],
  ],
  "Industrie, énergie": [
    ["Responsable de production", "Cimenterie Nova Oriental"],
    ["Chef de projet énergies renouvelables", "Solaria Énergie"],
    ["Responsable qualité", "Métaux du Nord Industries"],
  ],
  "BTP, immobilier": [
    ["Directeur de travaux", "Bâtisseurs du Sud"],
    ["Responsable des programmes immobiliers", "Résidences Al Manar Promotion"],
  ],
  "Commerce, distribution": [
    ["Responsable des achats", "Oasis Distribution"],
    ["Directrice régionale des ventes", "Marché Plus Retail"],
  ],
  "Télécoms, numérique": [
    ["Chef de produit digital", "Sahar Télécom"],
    ["Responsable data et analytics", "NumériCasa"],
    ["Architecte solutions cloud", "Nuage Atlas Services"],
  ],
  "Conseil, audit": [
    ["Manager audit", "Cap Audit & Conseil"],
    ["Consultante senior en organisation", "Horizon Stratégie Conseil"],
  ],
  "Santé, pharmacie": [
    ["Responsable des affaires réglementaires", "Nour Pharma"],
    ["Directeur d’établissement de soins", "Clinique des Orangers"],
  ],
  "Administration, secteur public": [
    ["Chef de service du budget", "Office régional fictif de l’eau"],
    ["Cadre au service des marchés publics", "Agence de développement fictive"],
  ],
  "Transport, logistique": [
    ["Responsable logistique", "Rif Logistique"],
    ["Responsable des opérations portuaires", "Trans-Détroit Fret"],
  ],
  "Agroalimentaire, agriculture": [
    ["Directeur commercial", "Souss Agro"],
    ["Responsable supply chain", "Laiterie des Plaines"],
  ],
  "Tourisme, hôtellerie": [
    ["Directrice d’hôtel", "Riad Palmeraie Hôtels"],
    ["Responsable revenue management", "Atlas Resorts"],
  ],
  "Éducation, formation": [
    ["Responsable pédagogique", "Institut Avenir Compétences"],
    ["Directeur des études", "École Supérieure Privée Al Qalam"],
  ],
  Autre: [
    ["Gérant", "Entreprise familiale Benslimane"],
    ["Responsable d’association", "Association Jeunes Entrepreneurs"],
  ],
};
const DIPLOMES = [
  ["Master en finance et comptabilité", "Université Hassan II de Casablanca"],
  ["Diplôme de l’ENCG, option finance", "ENCG Settat"],
  ["Diplôme du Programme Grande École", "Groupe ISCAE"],
  ["Master en marketing et communication", "Université Mohammed V de Rabat"],
  ["Master spécialisé en audit et contrôle de gestion", "ISCAE Rabat"],
  ["Mastère en management des ressources humaines", "HEM Business School"],
  ["Master en logistique et supply chain", "Université Cadi Ayyad"],
  ["Master en droit des affaires", "Université Mohammed V de Rabat"],
  ["Diplôme d’ingénieur d’État en génie civil", "EHTP"],
  ["Diplôme d’ingénieur d’État en informatique", "ENSIAS"],
  ["Diplôme d’ingénieur d’État en génie industriel", "EMI"],
  ["Diplôme d’ingénieur en télécommunications", "INPT"],
  ["Diplôme d’ingénieur agronome", "IAV Hassan II"],
  ["Licence en économie et gestion", "Université Ibn Tofail"],
  ["Licence professionnelle en commerce international", "Université Ibn Zohr"],
  ["Bachelor in Business Administration", "Université Al Akhawayn"],
  ["DUT Techniques de management", "EST Casablanca"],
  ["Doctorat en sciences de gestion", "Université Hassan II de Casablanca"],
  ["Diplôme de docteur en médecine", "Faculté de médecine de Casablanca"],
  ["Diplôme de pharmacien", "Faculté de médecine et de pharmacie de Rabat"],
];
const DIPLOMES_ETRANGERS = {
  Sénégalaise: ["Master en gestion des entreprises", "Université Cheikh Anta Diop de Dakar"],
  Ivoirienne: ["Master en finance", "Université Félix Houphouët-Boigny"],
  Tunisienne: ["Mastère professionnel en finance", "IHEC Carthage"],
  Française: ["Master Management et administration des entreprises", "Université Lyon 3"],
  Malienne: ["Diplôme d’ingénieur en génie électrique", "École nationale d’ingénieurs de Bamako"],
};
const VILLES = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Kénitra", "Oujda", "Meknès", "El Jadida"];
const FEMMES = ["Imane", "Kenza", "Houda", "Nadia", "Ghita", "Sanaa", "Meriem", "Hajar", "Zineb", "Asmae", "Loubna", "Khadija", "Rim", "Yasmine", "Siham", "Hind", "Btissam", "Oumaima", "Laila", "Souad", "Amina", "Fatima Zahra", "Nawal", "Ilham", "Dounia", "Chaimae"];
const HOMMES = ["Youssef", "Mehdi", "Hamza", "Anas", "Omar", "Adil", "Rachid", "Soufiane", "Reda", "Amine", "Ayoub", "Tarik", "Nabil", "Driss", "Othmane", "Badr", "Zakaria", "Ilyas", "Hassan", "Saad", "Ismail", "Jalal", "Khalid", "Walid", "Yassine", "Marouane"];
const NOMS = ["Alaoui", "Bennani", "Tazi", "El Fassi", "Berrada", "Chraibi", "Idrissi", "Benjelloun", "Lahlou", "Sqalli", "Ouazzani", "Kettani", "Bouzidi", "El Khatib", "Naciri", "Rami", "Ziani", "Haddad", "Mansouri", "Belkadi", "Cherkaoui", "Saadi", "Filali", "Jabri", "Lamrani", "Hajji", "Sebti", "Rahmouni", "Zouhair", "Benkirane", "Marzouki", "El Ouafi", "Bakkali", "Touimi", "Guessous", "Sefrioui", "Amrani", "Fikri", "Kabbaj", "Lazrak"];
const ETRANGERS = [
  ["Femme", "Aïssatou", "Diallo", "Sénégalaise"],
  ["Homme", "Mamadou", "Ndiaye", "Sénégalaise"],
  ["Femme", "Awa", "Koné", "Ivoirienne"],
  ["Homme", "Sami", "Ben Salah", "Tunisienne"],
  ["Femme", "Claire", "Martin", "Française"],
  ["Homme", "Moussa", "Traoré", "Malienne"],
];
const PROJETS = [
  "Mon objectif est de prendre la direction d’une business unit d’ici trois ans et de piloter sa croissance.",
  "Je prépare la création de ma propre entreprise et je veux consolider mes bases en stratégie et en finance.",
  "Je souhaite accompagner la transformation digitale de mon organisation et mieux conduire le changement.",
  "Je vise un poste de direction financière dans un groupe régional, avec une vision plus large des métiers.",
  "Je veux évoluer vers un poste de direction générale et mieux comprendre les enjeux de gouvernance.",
  "Je souhaite développer l’activité de mon entreprise à l’international, notamment en Afrique subsaharienne.",
  "Après un parcours très technique, je veux acquérir les compétences managériales pour diriger des équipes plus larges.",
];
const AUTRES_ETUDES = [
  ["Certificat en gestion de projet (PMP)", "Project Management Institute"],
  ["Certificat en finance d’entreprise", "Formation continue universitaire"],
  ["Diplôme universitaire en management de la qualité", "Université Hassan II de Casablanca"],
  ["Certificat en transformation digitale", "Formation en ligne certifiante"],
];

const plain = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

/* ------------------------------ Profils des candidats ------------------------------ */
/**
 * Profils reproductibles. `statuts` : liste des statuts à attribuer, dans l’ordre.
 * Les dossiers « non recevables » ont moins de 5 ans d’expérience.
 */
function people(count, seed, statuts, reserved, annee) {
  const r = generator(seed);
  const first = Number(annee.slice(0, 4));
  const list = [];
  const women = [...FEMMES].sort(() => r.next() - 0.5);
  const men = [...HOMMES].sort(() => r.next() - 0.5);
  const lastNames = [...NOMS].sort(() => r.next() - 0.5);
  const foreigners = [...ETRANGERS].sort(() => r.next() - 0.5).slice(0, Math.max(2, Math.round(count / 9)));
  for (let i = 0; i < count; i++) {
    const statut = statuts[i];
    let sexe, prenom, nom, nationalite;
    if (i % 9 === 4 && foreigners.length) [sexe, prenom, nom, nationalite] = foreigners.shift();
    else {
      sexe = i % 20 < 9 ? "Femme" : "Homme";
      prenom = sexe === "Femme" ? women.shift() : men.shift();
      nom = lastNames.shift();
      nationalite = "Marocaine";
    }
    const name = prenom + " " + nom;
    if (reserved.has(name)) {
      i--;
      continue;
    }
    reserved.add(name);
    const age = r.int(29, 52);
    const birthYear = first - age;
    const naissance = `${birthYear}-${String(r.int(1, 12)).padStart(2, "0")}-${String(r.int(1, 28)).padStart(2, "0")}`;
    const [degree, school] =
      nationalite !== "Marocaine" ? DIPLOMES_ETRANGERS[nationalite] : r.pick(DIPLOMES);
    // Expérience cohérente avec l’âge ; diplôme obtenu avant le début de la carrière.
    const experience =
      statut === "non_recevable" ? r.int(2, 4) : r.int(5, Math.max(5, Math.min(22, age - 23)));
    const year = Math.max(birthYear + 21, first - experience - r.int(0, 2));
    const secteur = SECTEURS[(i * 5 + r.int(0, 2)) % SECTEURS.length];
    const [position, company] = r.pick(POSTES[secteur]);
    const ecrite = r.next() < 0.7;
    const motivation = ecrite
      ? `Après ${experience} ans d’expérience, aujourd’hui ${position.toLowerCase()} chez ${company}, je souhaite prendre du recul sur mes pratiques et renforcer ma vision stratégique. ${r.pick(PROJETS)} L’Executive MBA du Groupe ISCAE me permet de continuer à travailler tout en apprenant aux côtés de cadres d’horizons différents.`
      : "";
    const identite =
      nationalite === "Marocaine"
        ? ["CIN", String.fromCharCode(65 + r.int(0, 25)) + String.fromCharCode(65 + r.int(0, 25)) + r.int(100000, 999999)]
        : r.next() < 0.5
          ? ["Passeport", String.fromCharCode(65 + r.int(0, 25)) + r.int(10000000, 99999999)]
          : ["Carte de séjour", "E" + r.int(1000000, 9999999)];
    const etude = r.next() < 0.35 ? r.pick(AUTRES_ETUDES) : null;
    const autresEtudes = etude
      ? [{ intitule: etude[0], etablissement: etude[1], annee: Math.min(first - 1, year + r.int(2, 8)) }]
      : [];
    const before = experience >= 7 && r.next() < 0.7;
    const autresExperiences = before
      ? [
          {
            poste: r.pick(["Analyste", "Chef de projet", "Ingénieur d’études", "Chargé de clientèle", "Auditeur junior", "Responsable commercial"]),
            employeur: r.pick(Object.values(POSTES).flat())[1],
            debut: first - experience,
            fin: first - r.int(1, Math.max(2, experience - 3)),
          },
        ]
      : [];
    list.push({
      statut,
      sexe,
      prenom,
      nom,
      name,
      email: `${plain(prenom)}.${plain(nom)}@example.test`,
      answers: {
        nom,
        prenom,
        sexe,
        telephone: "+2126" + String(r.int(10000000, 99999999)),
        adresse: r.pick(VILLES),
        nationalite,
        type_piece_identite: identite[0],
        numero_piece_identite: identite[1],
        validite_piece_identite: `${first + r.int(2, 9)}-${String(r.int(1, 12)).padStart(2, "0")}-15`,
        naissance,
        degree,
        school,
        year,
        ...(autresEtudes.length ? { autres_etudes: autresEtudes } : {}),
        experience,
        position,
        company,
        secteur,
        ...(autresExperiences.length ? { autres_experiences: autresExperiences } : {}),
        ...(motivation ? { motivation } : {}),
        exactitude: true,
        communication: r.next() < 0.6,
      },
      lettre: !ecrite,
      recommandations: r.next() < 0.6,
      langue: r.next() < 0.25,
    });
  }
  return list;
}

/* ------------------------------------ Pièces fictives ------------------------------------ */
function pdf(lines) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: "A4", margin: 56, info: { Title: lines[0], Author: "Jeu de démonstration" } });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.fillColor("#b42318").fontSize(9).text("DOCUMENT FICTIF · DÉMONSTRATION · AUCUNE VALEUR", { align: "right" });
    doc.moveDown(2).fillColor("#0c1a3a").fontSize(18).text(lines[0]);
    doc.moveDown().fontSize(11).fillColor("#24344f");
    for (const l of lines.slice(1)) doc.text(l).moveDown(0.4);
    doc.end();
  });
}
function pieceContent(code, p, codeCandidat, depot) {
  const a = p.answers;
  const who = `${a.prenom} ${a.nom} · ${codeCandidat}`;
  switch (code) {
    case "paiement":
      return [
        "Reçu de versement · frais de dossier",
        `Donneur d’ordre : ${a.prenom} ${a.nom}`,
        "Bénéficiaire : Groupe ISCAE · Executive MBA",
        "Montant : 1 000,00 DH (frais de dossier, non remboursables)",
        `Référence : VRS-${codeCandidat.slice(5)}`,
        `Date du versement : ${depot.toLocaleDateString("fr-FR")}`,
      ];
    case "cv":
      return [
        `Curriculum vitæ · ${a.prenom} ${a.nom}`,
        `${a.position} · ${a.company} (${a.experience} ans d’expérience)`,
        `Formation : ${a.degree}, ${a.school} (${a.year})`,
        ...(a.autres_experiences ?? []).map((x) => `Auparavant : ${x.poste}, ${x.employeur} (${x.debut}-${x.fin})`),
        ...(a.autres_etudes ?? []).map((x) => `Formation complémentaire : ${x.intitule} (${x.annee})`),
        `Contact : ${a.telephone} · ${a.adresse}`,
      ];
    case "diplome":
      return ["Copie du diplôme", a.degree, a.school, `Année d’obtention : ${a.year}`, who];
    case "identite":
      return [`Copie de la pièce d’identité (${a.type_piece_identite})`, `${a.type_piece_identite} n° ${a.numero_piece_identite}`, `Valable jusqu’au ${a.validite_piece_identite}`, who];
    case "travail":
      return ["Attestation de travail", `${a.company} atteste que ${a.prenom} ${a.nom} occupe le poste de ${a.position}.`, who];
    case "travail-ancien": {
      const x = a.autres_experiences[0];
      return ["Attestation de travail", `${x.employeur} atteste que ${a.prenom} ${a.nom} a occupé le poste de ${x.poste} de ${x.debut} à ${x.fin}.`, who];
    }
    case "photo":
      return ["Photo d’identité", "(photo fictive)", who];
    case "motivation":
      return ["Lettre de motivation", `${a.prenom} ${a.nom}, ${a.position} chez ${a.company}.`, "Je présente ma candidature à l’Executive MBA du Groupe ISCAE pour renforcer ma vision stratégique et préparer une évolution vers un poste de direction.", who];
    case "recommandations":
      return ["Lettres de recommandation", `Recommandation de l’employeur actuel (${a.company})`, "Recommandation d’un ancien responsable", who];
    case "equivalence":
      return ["Équivalence du diplôme", `${a.degree} (${a.school})`, who];
    case "langue":
      return ["Score TOEFL (fictif)", "Score : 95/120", who];
    default:
      return [code, who];
  }
}

/* ------------------------------------ Sessions ------------------------------------ */
async function ensureCampaign(c, annee, ouverte, fallbackCode) {
  const [first, second] = annee.split("/");
  let row = (
    await c.query(
      "SELECT * FROM campagne WHERE annee=$1 OR ($2::text IS NOT NULL AND code=$2 AND annee IS NULL) ORDER BY annee NULLS LAST LIMIT 1",
      [annee, fallbackCode ?? null],
    )
  ).rows[0];
  if (row && !row.annee)
    row = (
      await c.query(
        "UPDATE campagne SET annee=$2,code=$3,libelle=$4,ouverte=$5,cloture=GREATEST(cloture,($6::text||'-08-31T23:59:00+01:00')::timestamptz) WHERE id=$1 RETURNING *",
        [row.id, annee, annee.replace("/", "-"), "Session " + annee, ouverte, second],
      )
    ).rows[0];
  if (!row)
    row = (
      await c.query(
        `INSERT INTO campagne(code,libelle,annee,ouverte,ouverture,cloture)
         VALUES($1,$2,$3,$4,($5::text||'-01-15T09:00:00+01:00')::timestamptz,($6::text||'-08-31T23:59:00+01:00')::timestamptz) RETURNING *`,
        [annee.replace("/", "-"), "Session " + annee, annee, ouverte, first, second],
      )
    ).rows[0];
  return row;
}

/** Formulaire publié de la campagne, copié depuis une autre campagne si elle n’en a pas. */
async function ensureForm(c, campaignId, sourceFormId, authorId) {
  const found = (
    await c.query("SELECT id FROM formulaire_version WHERE campagne_id=$1 AND etat='publie'", [campaignId])
  ).rows[0];
  if (found) return found.id;
  const source = (await c.query("SELECT campagne_id FROM formulaire_version WHERE id=$1", [sourceFormId])).rows[0];
  const form = (
    await c.query(
      "INSERT INTO formulaire_version(campagne_id,numero,etat,auteur_id) VALUES($1,1,'brouillon',$2) RETURNING id",
      [campaignId, authorId],
    )
  ).rows[0];
  await c.query(
    `INSERT INTO question_version(formulaire_version_id,code,libelle,rubrique,type,obligatoire,ordre,options)
     SELECT $1,code,libelle,rubrique,type,obligatoire,ordre,options FROM question_version WHERE formulaire_version_id=$2`,
    [form.id, sourceFormId],
  );
  await c.query(
    `INSERT INTO categorie_piece_version(formulaire_version_id,code,libelle,obligatoire,multiple,formats,max_octets)
     SELECT $1,code,libelle,obligatoire,multiple,formats,max_octets FROM categorie_piece_version WHERE formulaire_version_id=$2`,
    [form.id, sourceFormId],
  );
  await c.query("UPDATE formulaire_version SET etat='publie',publie_le=now() WHERE id=$1", [form.id]);
  await c.query(
    `INSERT INTO source_assistant(campagne_id,titre,reference,version,contenu,approuve,publie_le)
     SELECT $1,titre,reference,version,contenu,approuve,publie_le FROM source_assistant WHERE campagne_id=$2 AND approuve
     ON CONFLICT(campagne_id,reference) DO NOTHING`,
    [campaignId, source.campagne_id],
  );
  return form.id;
}

/** Concours de la session avec ses deux épreuves : écrit (note sur 20) et oral (grille). */
async function ensureConcours(c, campaign, authorId, oralGridId) {
  const [first, second] = campaign.annee.split("/");
  let session = (await c.query("SELECT id FROM session_concours WHERE campagne_id=$1 LIMIT 1", [campaign.id])).rows[0];
  if (!session)
    session = (
      await c.query(
        "INSERT INTO session_concours(campagne_id,libelle,debute_le,finit_le) VALUES($1,$2,$3,$4) RETURNING id",
        [campaign.id, "Concours Executive MBA " + campaign.annee, first + "-01-01", second + "-12-31"],
      )
    ).rows[0];
  let written = (await c.query("SELECT id FROM grille_version WHERE code='SYS-ECRIT-20' AND etat='publie'")).rows[0];
  if (!written) {
    written = (
      await c.query(
        "INSERT INTO grille_version(code,numero,libelle,auteur_id) VALUES('SYS-ECRIT-20',(SELECT COALESCE(max(numero),0)+1 FROM grille_version WHERE code='SYS-ECRIT-20'),'Note de l’épreuve écrite',$1) RETURNING id",
        [authorId],
      )
    ).rows[0];
    await c.query(
      "INSERT INTO critere(grille_version_id,code,libelle,note_min,note_max,coefficient,ordre,commentaire_requis) VALUES($1,'note','Note de l’épreuve écrite',0,20,1,0,false)",
      [written.id],
    );
    await c.query("UPDATE grille_version SET etat='publie',publie_le=now(),revision=1 WHERE id=$1", [written.id]);
  }
  const exams = (await c.query("SELECT type FROM epreuve WHERE session_id=$1", [session.id])).rows.map((e) => e.type);
  if (!exams.includes("ecrit"))
    await c.query("INSERT INTO epreuve(session_id,libelle,type,grille_version_id) VALUES($1,'Épreuve écrite','ecrit',$2)", [session.id, written.id]);
  if (!exams.includes("oral"))
    await c.query("INSERT INTO epreuve(session_id,libelle,type,grille_version_id) VALUES($1,'Entretien oral','oral',$2)", [session.id, oralGridId]);
  return session.id;
}

/* ------------------------------------ Dossiers ------------------------------------ */
async function account(c, email, name, passwordHash) {
  let user = (await c.query('SELECT id FROM "user" WHERE email=$1', [email])).rows[0];
  if (!user) {
    const id = randomUUID();
    user = (
      await c.query('INSERT INTO "user"(id,name,email,"emailVerified") VALUES($1,$2,$3,true) RETURNING id', [id, name, email])
    ).rows[0];
    await c.query(
      "INSERT INTO account(id,\"userId\",\"accountId\",\"providerId\",password) VALUES($1,$2::uuid,$2::text,'credential',$3)",
      [randomUUID(), id, passwordHash],
    );
  } else {
    const roles = (await c.query("SELECT role FROM compte_role WHERE compte_id=$1", [user.id])).rows.map((r) => r.role);
    if (roles.some((r) => r !== "candidat"))
      throw new Error("Adresse de démonstration déjà utilisée par un compte du personnel : " + email);
  }
  await c.query("INSERT INTO compte(id) VALUES($1) ON CONFLICT DO NOTHING", [user.id]);
  await c.query("INSERT INTO compte_role(compte_id,role) VALUES($1,'candidat') ON CONFLICT DO NOTHING", [user.id]);
  await c.query("INSERT INTO candidat(compte_id) VALUES($1) ON CONFLICT DO NOTHING", [user.id]);
  return (await c.query("SELECT id,code_candidat,compte_id FROM candidat WHERE compte_id=$1", [user.id])).rows[0];
}

const MOTIFS = {
  non_recevable:
    "Moins de 5 ans d’expérience professionnelle comme cadre : le dossier ne remplit pas la condition d’accès (dossier fictif).",
  incomplet: "L’attestation de travail est illisible : merci de joindre une copie nette, signée par votre employeur.",
};

async function application(c, { p, campaign, formId, coordination, passwordHash, depot, rank }) {
  const candidate = await account(c, p.email, p.name, passwordHash);
  if ((await c.query("SELECT 1 FROM candidature WHERE candidat_id=$1 AND campagne_id=$2", [candidate.id, campaign.id])).rows[0])
    return false;
  const questions = (await c.query("SELECT id,code FROM question_version WHERE formulaire_version_id=$1", [formId])).rows;
  const categories = (await c.query("SELECT id,code,libelle,obligatoire,multiple FROM categorie_piece_version WHERE formulaire_version_id=$1", [formId])).rows;
  const draft = p.statut === "brouillon";
  const created = addDays(depot, -((rank % 6) + 3));
  const d = (
    await c.query(
      "INSERT INTO candidature(candidat_id,campagne_id,formulaire_version_id,cree_le) VALUES($1,$2,$3,$4) RETURNING id",
      [candidate.id, campaign.id, formId, created],
    )
  ).rows[0];
  const answers = draft
    ? Object.fromEntries(["nom", "prenom", "sexe", "telephone", "nationalite"].map((k) => [k, p.answers[k]]))
    : p.answers;
  for (const q of questions)
    if (q.code in answers)
      await c.query(
        "INSERT INTO reponse(candidature_id,question_version_id,formulaire_version_id,valeur) VALUES($1,$2,$3,$4::jsonb)",
        [d.id, q.id, formId, JSON.stringify(answers[q.code])],
      );
  if (draft) {
    await c.query("UPDATE candidature SET revision=1 WHERE id=$1", [d.id]);
    return true;
  }
  // Pièces : les obligatoires, puis les facultatives selon le profil.
  const wanted = new Set(["diplome", "cv", "paiement", "identite", "travail", "photo"]);
  if (p.lettre) wanted.add("motivation");
  if (p.recommandations) wanted.add("recommandations");
  if (p.langue) wanted.add("langue");
  if (p.answers.nationalite !== "Marocaine") wanted.add("equivalence");
  const checked = ["recevable", "non_recevable", "incomplet"].includes(p.statut) || (p.statut === "en_verification" && rank % 2 === 0);
  const pieces = [];
  // Catégorie à plusieurs fichiers (attestations de travail) : une attestation de plus
  // pour l’employeur précédent.
  const files = categories.flatMap((cat) =>
    cat.multiple && cat.code === "travail" && p.answers.autres_experiences?.length
      ? [[cat, "travail"], [cat, "travail-ancien"]]
      : [[cat, cat.code]],
  );
  for (const [cat, kind] of files) {
    if (!cat.obligatoire && !wanted.has(cat.code)) continue;
    const content = await pdf(pieceContent(kind, p, candidate.code_candidat, depot));
    const toReplace = p.statut === "incomplet" && kind === "travail";
    const piece = (
      await c.query(
        `INSERT INTO piece(candidature_id,categorie_version_id,formulaire_version_id,nom_original,mime,octets,contenu,depose_le,etat_verification,verifie_par,verifie_le,commentaire)
         VALUES($1,$2,$3,$4,'application/pdf',$5,$6,$7,$8,$9,$10,$11) RETURNING id,categorie_version_id,nom_original,mime,octets`,
        [
          d.id,
          cat.id,
          formId,
          `${kind}-${plain(p.prenom)}-${plain(p.nom)}.pdf`,
          content.length,
          content,
          addDays(depot, -1),
          toReplace ? "a_remplacer" : checked ? "conforme" : "a_verifier",
          checked ? coordination : null,
          checked ? addDays(depot, 3) : null,
          toReplace ? "Copie illisible : merci de joindre une attestation nette et signée." : null,
        ],
      )
    ).rows[0];
    pieces.push(piece);
  }
  await c.query(
    "INSERT INTO depot(candidature_id,formulaire_version_id,numero,instantane,depose_le) VALUES($1,$2,1,$3::jsonb,$4)",
    [d.id, formId, JSON.stringify({ answers, pieces }), depot],
  );
  await c.query(
    "INSERT INTO cle_identite(campagne_id,type,numero,candidature_id) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
    [campaign.id, p.answers.type_piece_identite, p.answers.numero_piece_identite, d.id],
  );
  const steps = [["brouillon", "soumis", candidate.compte_id, depot, null]];
  if (p.statut !== "soumis") steps.push(["soumis", "en_verification", coordination, addDays(depot, 2), null]);
  if (["recevable", "non_recevable", "incomplet"].includes(p.statut))
    steps.push(["en_verification", p.statut, coordination, addDays(depot, 4), MOTIFS[p.statut] ?? null]);
  for (const [ancien, nouveau, acteur, quand, motif] of steps)
    await c.query(
      "INSERT INTO historique_statut(candidature_id,acteur_id,ancien,nouveau,date_action,motif) VALUES($1,$2,$3,$4,$5,$6)",
      [d.id, acteur, ancien, nouveau, quand, motif],
    );
  if (p.statut === "incomplet")
    await c.query(
      "INSERT INTO complement(candidature_id,auteur_id,demande,cree_le,echeance) VALUES($1,$2,$3,$4,$5)",
      [d.id, coordination, MOTIFS.incomplet, addDays(depot, 4), addDays(new Date(), 10)],
    );
  await c.query("UPDATE candidature SET statut=$2,revision=$3,depose_le=$4 WHERE id=$1", [d.id, p.statut, steps.length + 1, depot]);
  await c.query(
    "INSERT INTO audit(acteur_id,action,cible_type,cible_id) VALUES($1,'fixture_demo_creee','candidature',$2)",
    [coordination, d.id],
  );
  return true;
}

/* ------------------------------------ Point d’entrée ------------------------------------ */
export async function seedDemo(c, { ids, passwordHash, campaign, oralGridId }) {
  const coordination = ids["coordination@example.test"];
  const current = await ensureCampaign(c, "2026/2027", true, campaign.code);
  const formId = (
    await c.query("SELECT id FROM formulaire_version WHERE campagne_id=$1 AND etat='publie'", [current.id])
  ).rows[0].id;
  const previous = await ensureCampaign(c, "2025/2026", false);
  await c.query("UPDATE campagne SET ouverte=false WHERE id=$1", [previous.id]);
  const previousForm = await ensureForm(c, previous.id, formId, coordination);
  for (const cp of [current, previous]) {
    await c.query(
      `INSERT INTO perimetre_coord(compte_id,campagne_id)
       SELECT DISTINCT r.compte_id,$1::uuid FROM compte_role r JOIN compte k ON k.id=r.compte_id WHERE r.role='coordination' AND k.actif
       ON CONFLICT DO NOTHING`,
      [cp.id],
    );
    await ensureConcours(c, cp, ids["fonctionnel@example.test"], oralGridId);
  }

  const reserved = new Set(["Salma El Amrani", "Amal Fictive"]);
  const statuts2027 = [
    ...Array(25).fill("recevable"),
    ...Array(3).fill("soumis"),
    ...Array(3).fill("en_verification"),
    ...Array(2).fill("incomplet"),
    ...Array(2).fill("non_recevable"),
  ];
  // 34 profils générés + Amal (recevable) = 35 dossiers déposés en 2026/2027.
  const current34 = people(34, 2027, statuts2027.slice(1), reserved, "2026/2027");
  const amal = people(1, 11, ["recevable"], new Set(), "2026/2027")[0];
  Object.assign(amal, { prenom: "Amal", nom: "Fictive", name: "Amal Fictive", email: "concours@example.test", sexe: "Femme" });
  Object.assign(amal.answers, { prenom: "Amal", nom: "Fictive", sexe: "Femme" });
  const salma = people(1, 7, ["brouillon"], new Set(), "2026/2027")[0];
  Object.assign(salma, { prenom: "Salma", nom: "El Amrani", name: "Salma El Amrani", email: "salma@example.test", sexe: "Femme" });
  Object.assign(salma.answers, { prenom: "Salma", nom: "El Amrani", sexe: "Femme", nationalite: "Marocaine" });
  const statuts2026 = [...Array(16).fill("recevable"), ...Array(4).fill("non_recevable")];
  const previous20 = people(20, 2026, statuts2026, reserved, "2025/2026");

  let created = 0;
  const run = async (list, cp, form, from, days) => {
    for (const [rank, p] of list.entries()) {
      const depot = addDays(from, Math.round((rank * days) / list.length));
      depot.setUTCHours(8 + (rank % 10), (rank * 17) % 60);
      if (await application(c, { p, campaign: cp, formId: form, coordination, passwordHash, depot, rank })) created++;
    }
  };
  await run([amal, ...current34], current, formId, new Date("2026-10-01T09:00:00Z"), 70);
  await run([salma], current, formId, new Date("2026-12-01T09:00:00Z"), 1);
  await run(previous20, previous, previousForm, new Date("2025-03-10T09:00:00Z"), 110);
  return { created, sessions: [current.annee, previous.annee] };
}
