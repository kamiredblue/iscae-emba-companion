export type Question = {
  id: string;
  code: string;
  libelle: string;
  rubrique: string;
  type: string;
  obligatoire: boolean;
  options: { min?: number; max?: number; maxLength?: number; choix?: string[] };
  ordre: number;
};
export type Category = {
  id: string;
  code: string;
  libelle: string;
  obligatoire: boolean;
  formats: string[];
  max_octets: number;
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
};
export const statusLabels: Record<string, string> = {
  brouillon: "Brouillon",
  soumis: "Soumis",
  en_verification: "En vérification",
  incomplet: "Complément demandé",
  recevable: "Recevable",
  non_recevable: "Non recevable",
};
