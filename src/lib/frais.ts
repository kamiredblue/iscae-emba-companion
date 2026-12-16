/**
 * Frais de dossier et compte de l’ISCAE pour le paiement. Le RIB vient de
 * l’attestation de compte fournie par l’ISCAE (Trésorerie Générale du Royaume,
 * 11/07/2019), servie aux seuls comptes connectés par GET /api/v1/frais/rib.
 * Montant et compte à confirmer par l’ISCAE avant l’ouverture aux candidats.
 */
export const FRAIS_DOSSIER = "1 000 DH";

export const RIB_ISCAE = {
  /** 24 chiffres : banque (310), ville (780), compte (16 chiffres), clé (51). */
  numero: "310 780 1003124001256001 51",
  titulaire: "ISCAE",
  banque: "Trésorerie Générale du Royaume",
  agence: "Agence bancaire de Casa Bourgogne",
  attestation: "/api/v1/frais/rib",
};
