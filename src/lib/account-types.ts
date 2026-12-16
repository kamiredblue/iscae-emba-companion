export const roleLabels = {
  candidat: "Candidat",
  coordination: "Coordination Concours",
  evaluateur: "Jury Oral",
  correcteur_ecrit: "Évaluateur épreuve écrite",
  admin_fonctionnel: "Responsable pédagogique Executive MBA",
  admin_technique: "Administrateur",
} as const;
export type Role = keyof typeof roleLabels;
export type ManagedAccount = {
  id: string;
  name: string;
  email: string;
  actif: boolean;
  revision: number;
  roles: Role[];
  campagneIds: string[];
};
export type ManagedCampaign = { id: string; code: string; libelle: string };
