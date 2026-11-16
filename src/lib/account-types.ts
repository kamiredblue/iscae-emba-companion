export const roleLabels = {
  candidat: "Candidat",
  coordination: "Coordination EMBA",
  evaluateur: "Évaluateur",
  admin_fonctionnel: "Administration fonctionnelle",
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
