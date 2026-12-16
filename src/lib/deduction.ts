/**
 * Réponses que la conversation ne demande pas (règle proposée, à valider par
 * l’ISCAE) :
 * - le sexe, d’après le prénom (liste de prénoms courants) ou un intitulé de poste
 *   au féminin (« directrice », « chargée ») ;
 * - le secteur d’activité, d’après les mots de l’employeur et du poste.
 * Sans résultat sûr, le serveur interroge le modèle local, puis laisse la rubrique
 * vide : le candidat la complète au récapitulatif. Toute valeur déduite apparaît
 * dans le reçu de la conversation et reste modifiable.
 */

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const FEMMES = new Set(
  `aicha amal amina amira asmae asma asmaa assia aya basma batoul bouchra btissam chaimae chaima chaymae chama dalal doha douae dounia fadoua fadwa farah fatiha fatima fatimazahra fatim fatou ghita ghizlane habiba hafsa hajar hanae hanane hasna hasnae hayat hiba hind houda ibtissam ichrak ikram ilham imane iman jamila jihane kaltoum kaoutar kawtar karima kenza khadija khaoula khawla laila leila latifa lamia lina loubna maha majda malak malika manal mariam maryam meriem meryem meryam mona mouna mounia myriam nada nadia naima najat najwa narjiss nawal nezha nisrine nora noura ouiam oumaima oumayma oumnia rabia rachida rajae rania ranya rihab rim rime saadia safae safaa sahar saida salma samira sana sanae sanaa sara sarah selma siham sihame sihem sofia sophia soraya souad soukaina soumaya touria wafae wafaa widad wiam yamna yasmina yasmine yousra zahra zainab zakia zaynab zineb zohra zoubida aissatou aminata awa binta coumba fatoumata kadiatou mariama ndeye ramatoulaye alice anne aurelie caroline catherine celine charlotte chloe christine claire elodie emma helene ines isabelle julie juliette laura lea louise lucie manon marie mathilde nathalie pauline sandrine sophie valerie emily jessica jennifer mary elizabeth`.split(
    /\s+/,
  ),
);
const HOMMES = new Set(
  `abdelali abdelaziz abdelfattah abdelghani abdelhak abdelilah abdelkader abdelkarim abdellah abdellatif abdelmajid abdeslam abdessamad abderrahim abderrahmane abdou achraf adam adil adnane ahmed akram ali amine amir anas anouar anwar aymane ayman ayoub aziz azzedine badr badreddine bilal bouchaib brahim chafik chakib chouaib driss fahd faycal fouad ghali ghassane hakim hamid hamza hassan hassane hatim hicham hichame houcine houssam hussein ibrahim idriss ilias ilyas ilyass ilyes imad ismail issam jalal jamal jaouad jawad kacem kamal karim khalid lahcen larbi lotfi mahmoud malik marouane marwan marwane mehdi mohamed mohammed mohcine mohsine mostafa mouad mounir mourad moussa mustapha nabil najib nassim nizar noureddine nourdine omar othmane oussama rachid rayan rayane reda redouane rida ridouane saad saber said salah salim sami samir seddik simo sofiane soufiane taha taoufik tarik tariq tayeb toufik wadie walid wassim yahya yassine yassir yasser yazid younes youness youssef yousef zaid zakaria zakariae zouhair abdoulaye amadou boubacar cheikh ibrahima lamine mamadou modou ousmane seydou souleymane antoine alexandre christophe daniel david eric francois frederic guillaume hugo jean julien laurent louis lucas mathieu maxime michel nicolas olivier patrick paul philippe pierre sebastien thomas vincent james john michael robert william`.split(
    /\s+/,
  ),
);
/** Intitulés de poste au féminin, sans ambiguïté. */
const FEMININ =
  /\b(directrice|codirectrice|ingenieure|consultante|chargee|cheffe|assistante|auditrice|controleuse|administratrice|coordinatrice|coordonnatrice|conseillere|deleguee|avocate|pharmacienne|technicienne|presidente|fondatrice|cofondatrice|gerante|adjointe|inspectrice|acheteuse|redactrice|formatrice|enseignante|professeure|banquiere)\b/;

/** « Femme », « Homme » ou null si le prénom n’est pas reconnu. */
export function guessSexe(prenom: string, poste = ""): "Femme" | "Homme" | null {
  const words = plain(prenom).split(" ").filter(Boolean);
  // Prénom composé : le premier prénom décide (« Fatima Zahra », « Mohamed Amine »).
  for (const w of [words.join(""), ...words]) {
    if (FEMMES.has(w)) return "Femme";
    if (HOMMES.has(w)) return "Homme";
  }
  if (FEMININ.test(plain(poste))) return "Femme";
  return null;
}

/** Mots-clés de l’employeur et du poste, par secteur (libellés du formulaire v5). */
const SECTEURS: [string, string[]][] = [
  [
    "Banque, finance, assurance",
    ["banque", "bank", "bancaire", "assurance", "assurances", "insurance", "reassurance", "attijariwafa", "attijari", "wafabank", "bmce", "bank of africa", "cih", "bmci", "credit agricole", "credit du maroc", "societe generale", "cdg", "cdg capital", "saham", "axa", "allianz", "wafa assurance", "rma", "sanlam", "atlantasanad", "mutuelle", "leasing", "bourse", "microfinance", "fintech", "asset management", "gestion d actifs", "bank al maghrib", "cfg", "actuaire", "trader", "salle des marches", "risques de credit", "charge de clientele", "services financiers"],
  ],
  [
    "Industrie, énergie",
    ["industrie", "industriel", "industrielle", "usine", "ocp", "managem", "lafargeholcim", "lafarge", "holcim", "ciment", "cimenterie", "cimentos", "renault", "stellantis", "psa", "automobile", "aeronautique", "safran", "boeing", "siderurgie", "sonasid", "maghreb steel", "energie", "energies", "electricite", "onee", "masen", "taqa", "totalenergies", "total", "shell", "afriquia", "petrole", "gaz", "mines", "minier", "miniere", "chimie", "chimique", "textile", "plasturgie", "yazaki", "lear", "nexans", "production", "maintenance industrielle", "raffinerie", "samir", "eau", "assainissement", "ciments", "materiaux de construction", "phosphates"],
  ],
  [
    "BTP, immobilier",
    ["btp", "batiment", "construction", "travaux publics", "genie civil", "immobilier", "immobiliere", "promoteur", "promotion immobiliere", "addoha", "alliances", "tgcc", "sgtm", "jet contractors", "chantier", "chantiers", "architecte", "architecture", "urbanisme", "al omrane", "conducteur de travaux"],
  ],
  [
    "Commerce, distribution",
    ["distribution", "grande distribution", "retail", "magasin", "magasins", "supermarche", "hypermarche", "marjane", "label vie", "carrefour", "bim", "acima", "import", "export", "negoce", "e commerce", "ecommerce", "jumia", "franchise", "grossiste", "commerce"],
  ],
  [
    "Télécoms, numérique",
    ["telecom", "telecoms", "telecommunications", "maroc telecom", "iam", "orange", "inwi", "numerique", "digital", "informatique", "logiciel", "logiciels", "software", "developpeur", "developpeuse", "data", "data scientist", "cloud", "cybersecurite", "esn", "ssii", "capgemini", "atos", "cgi", "ibm", "microsoft", "oracle", "sap", "dxc", "devops", "systemes d information"],
  ],
  [
    "Conseil, audit",
    ["conseil", "consulting", "audit", "auditeur", "auditrice", "expertise comptable", "expert comptable", "cabinet", "deloitte", "kpmg", "pwc", "ernst young", "mazars", "accenture", "mckinsey", "bcg", "bain", "roland berger", "grant thornton", "fidaroc", "advisory"],
  ],
  [
    "Santé, pharmacie",
    ["sante", "hopital", "clinique", "chu", "pharmacie", "pharmaceutique", "pharmaceutiques", "laboratoire", "laboratoires", "medical", "medicale", "sanofi", "pfizer", "cooper pharma", "sothema", "novartis", "galenica", "medecin", "infirmier", "infirmiere", "biotech", "dentaire", "pharmacien", "pharmacienne", "soins", "hospitalier", "hospitaliere", "cliniques"],
  ],
  [
    "Administration, secteur public",
    ["ministere", "administration", "prefecture", "province", "wilaya", "commune", "collectivite", "conseil regional", "agence nationale", "office national", "dgi", "direction generale des impots", "douane", "douanes", "tresorerie", "tgr", "cour des comptes", "fonction publique", "etablissement public", "cnss", "cnops", "ancfcc", "parlement", "ambassade", "consulat", "fonctionnaire", "gendarmerie", "police"],
  ],
  [
    "Transport, logistique",
    ["transport", "transports", "logistique", "logistics", "supply chain", "royal air maroc", "ram", "oncf", "marsa maroc", "port", "tanger med", "aeroport", "onda", "ctm", "dhl", "fedex", "ups", "maersk", "cma cgm", "transit", "fret", "entreposage", "entrepot", "compagnie aerienne", "airline", "messagerie", "aerienne", "aerien", "maritime", "portuaire", "portuaires", "ferroviaire", "aeroportuaire"],
  ],
  [
    "Agroalimentaire, agriculture",
    ["agroalimentaire", "agro", "agriculture", "agricole", "ferme", "elevage", "peche", "danone", "centrale danone", "cosumar", "lesieur", "copag", "dari", "nestle", "coca cola", "brasserie", "boissons", "laitier", "laiterie", "sucre", "huilerie", "minoterie", "conserverie", "agrumes", "agronome", "alimentaire", "alimentation", "boulangerie", "produits laitiers"],
  ],
  [
    "Tourisme, hôtellerie",
    ["tourisme", "touristique", "hotel", "hotels", "hotellerie", "resort", "riad", "voyage", "voyages", "agence de voyage", "restauration", "restaurant", "accor", "marriott", "hilton", "sofitel", "club med", "onmt", "evenementiel"],
  ],
  [
    "Éducation, formation",
    ["education", "enseignement", "ecole", "universite", "lycee", "college", "formation", "institut", "professeur", "professeure", "enseignant", "enseignante", "academie", "campus", "centre de formation", "ofppt", "edtech", "formateur", "formatrice"],
  ],
];

/**
 * Métiers propres à un secteur, utilisés seulement si l’employeur n’est pas reconnu
 * (un auditeur ou un responsable data travaille dans tous les secteurs).
 */
const METIERS: Record<string, string[]> = {
  "Banque, finance, assurance": ["actuaire", "trader", "banquier", "banquiere", "gestionnaire de portefeuille", "analyste credit", "risques de credit"],
  "BTP, immobilier": ["conducteur de travaux", "chef de chantier", "ingenieur genie civil", "architecte", "promoteur immobilier"],
  "Télécoms, numérique": ["developpeur", "developpeuse", "ingenieur logiciel", "data scientist", "devops", "administrateur systemes", "architecte logiciel"],
  "Santé, pharmacie": ["medecin", "infirmier", "infirmiere", "pharmacien", "pharmacienne", "chirurgien", "chirurgienne", "dentiste", "sage femme", "biologiste"],
  "Éducation, formation": ["professeur", "professeure", "enseignant", "enseignante", "formateur", "formatrice", "instituteur", "institutrice", "enseignant chercheur"],
  "Agroalimentaire, agriculture": ["agronome", "ingenieur agronome", "veterinaire"],
  "Transport, logistique": ["pilote", "commandant de bord", "logisticien", "logisticienne", "transitaire"],
  "Tourisme, hôtellerie": ["chef cuisinier", "receptionniste", "guide touristique"],
  "Administration, secteur public": ["fonctionnaire", "administrateur civil", "inspecteur des impots", "magistrat", "juge", "caid"],
  "Conseil, audit": ["consultant", "consultante", "expert comptable", "commissaire aux comptes"],
};

/**
 * Secteur d’après l’employeur, sinon d’après un métier propre à un secteur. Renvoie
 * null si rien n’est reconnu ou si deux secteurs sont à égalité : le modèle local
 * prend alors le relais.
 */
export function guessSecteur(
  employeur: string,
  poste: string,
  choix: string[],
): string | null {
  const pick = (text: string, table: [string, string[]][]) => {
    const t = " " + plain(text) + " ";
    const scores = table
      .filter(([label]) => choix.includes(label))
      .map(([label, words]) => [label, words.filter((w) => t.includes(" " + w + " ")).length] as const);
    const best = Math.max(0, ...scores.map(([, s]) => s));
    const winners = scores.filter(([, s]) => s === best);
    return best > 0 && winners.length === 1 ? winners[0][0] : null;
  };
  const company = pick(employeur, SECTEURS);
  if (company) return company;
  // Employeur reconnu dans plusieurs secteurs à la fois : le modèle tranche.
  if (SECTEURS.some(([, words]) => words.some((w) => (" " + plain(employeur) + " ").includes(" " + w + " "))))
    return null;
  return pick(poste, Object.entries(METIERS));
}
