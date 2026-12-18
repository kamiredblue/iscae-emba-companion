/** Champ d’un élément de rubrique répétable (une expérience, une formation…). */
export type GroupField = {
  code: string;
  libelle: string;
  type: "texte" | "nombre" | "date";
  obligatoire?: boolean;
  min?: number;
  max?: number;
  aide?: string;
  /** Texte affiché au récapitulatif quand le champ est vide (ex. « en poste »). */
  siVide?: string;
  /** Année maximale relative à l’année en cours (0 = cette année). */
  anneeMax?: number;
  /** Code d’un autre champ de l’élément qui ne peut pas être après celui-ci (début → fin). */
  apres?: string;
  /** Écart minimal en années avec la date de naissance (voir Question.options). */
  coherenceNaissance?: CoherenceNaissance;
};
/**
 * Cohérence avec la date de naissance : `annee` → la valeur (une année) est au moins
 * l’année de naissance + `ecart` ; `duree` → la valeur (des années) est au plus l’âge − `ecart`.
 */
export type CoherenceNaissance = {
  question: string;
  ecart: number;
  sens: "annee" | "duree";
};
export type Question = {
  id: string;
  code: string;
  libelle: string;
  rubrique: string;
  type: string;
  obligatoire: boolean;
  options: {
    min?: number;
    max?: number;
    maxLength?: number;
    choix?: string[];
    /** Rubrique répétable : champs de chaque élément, libellés du bouton « + ». */
    champs?: GroupField[];
    element?: string;
    ajout?: string;
    maxElements?: number;
    /** Longueur minimale d’un texte, vérifiée au dépôt (le brouillon reste libre). */
    minLength?: number;
    /**
     * « identifiant » : majuscules, sans espaces ni tirets (numéro de pièce d’identité) ;
     * « telephone » : 8 à 15 chiffres ; « nom » : lettres, espaces, tirets et apostrophes.
     */
    format?: "identifiant" | "telephone" | "nom";
    /** Bornes d’une date : AAAA-MM-JJ ou relative (« aujourdhui », « aujourdhui-18a »). */
    dates?: { min?: string; max?: string; messageMin?: string; messageMax?: string };
    /** Année maximale relative à l’année en cours (0 = cette année). */
    anneeMax?: number;
    coherenceNaissance?: CoherenceNaissance;
    /** Clé unique par campagne : `type` est le code de la question qui donne le type de pièce. */
    cleUnique?: { type: string };
    /** Libellé qui dépend d’une autre réponse : « Numéro de passeport » si la pièce est un passeport. */
    libelleSelon?: { question: string; valeurs: Record<string, string> };
    /** Avertissement affiché quand la réponse (nombre) est inférieure à `valeur`. */
    alerteMin?: { valeur: number; message: string };
    /**
     * Réponse ou pièce : le dépôt exige soit cette réponse, soit une pièce de la
     * catégorie indiquée (par exemple la motivation écrite OU la lettre en PDF).
     */
    ouPiece?: string;
    /**
     * Rubrique « autres diplômes et formations » (version 7) : tous les autres
     * diplômes et formations, sans condition de date. Avant la version 7, seuls ceux
     * obtenus après le dernier diplôme y figuraient.
     */
    tousDiplomes?: boolean;
  };
  ordre: number;
};
export type Category = {
  id: string;
  code: string;
  libelle: string;
  obligatoire: boolean;
  formats: string[];
  max_octets: number;
  /** Plusieurs fichiers acceptés (attestations de travail…) au lieu d’un seul. */
  multiple?: boolean;
};
export type Piece = {
  id: string;
  categorie_version_id: string;
  nom_original: string;
  mime: string;
  octets: number;
  depose_le: string;
  etat_verification: string;
  commentaire: string | null;
};
export type Application = {
  id: string;
  candidat_id: string;
  campagne_id: string;
  formulaire_version_id: string;
  statut: string;
  revision: number;
  cree_le: string;
  depose_le: string | null;
  campagne: string;
  numero_version: number;
  candidate_name: string;
  candidate_email: string;
  code_candidat: string;
  /** Date de la photo de profil du candidat, ou null. */
  candidate_photo?: string | null;
  editable: boolean;
  questions: Question[];
  categories: Category[];
  answers: Record<string, unknown>;
  pieces: Piece[];
  history: {
    id: string;
    ancien: string | null;
    nouveau: string;
    motif: string | null;
    date_action: string;
  }[];
  complements: {
    id: string;
    demande: string;
    echeance: string | null;
    etat: string;
    reponse_texte: string | null;
  }[];
};
export type Proposal = {
  id: string;
  code: string;
  libelle: string;
  valeur: unknown;
  revision_base: number;
  etat: string;
  existing: unknown;
};
export type AssistantState = {
  id: string;
  revision: number;
  question: string | null;
  proposals: Proposal[];
  enabled: boolean;
  /** « simule » : réponses programmées ; « ollama » : modèle d’IA local. */
  provider?: "simule" | "ollama";
  /** Le candidat a accepté l’information sur la protection de ses données. */
  consent?: boolean;
  /** Le modèle tourne sur le serveur de l’application (aucune donnée ne sort). */
  local?: boolean;
};
export const statusLabels: Record<string, string> = {
  brouillon: "Brouillon",
  soumis: "Déposé",
  en_verification: "En vérification",
  incomplet: "Complément demandé",
  recevable: "Recevable",
  non_recevable: "Non recevable",
};
