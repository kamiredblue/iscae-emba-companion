/**
 * Contenu complémentaire figé dans chaque convocation au moment de sa création.
 *
 * RÈGLES PROVISOIRES À VALIDER PAR L’ISCAE (L1 §12, L2 §15) : délai d’accueil,
 * pièces à présenter et consignes d’épreuve. Elles sont copiées dans le contenu
 * figé : une convocation déjà émise ne change pas si ces textes évoluent.
 */
export const ACCUEIL_MINUTES = 30;

export const documentsAPresenter = [
  "Cette convocation, imprimée ou affichée sur votre téléphone.",
  "Votre carte d’identité nationale (CIN) ou votre passeport, en cours de validité.",
];

export function consignes(type: string) {
  const communes = [
    "Présentez-vous à l’accueil au moins " +
      ACCUEIL_MINUTES +
      " minutes avant le début de l’épreuve.",
    "En cas de retard ou d’empêchement, prévenez la coordination Executive MBA le plus tôt possible.",
  ];
  return type === "oral"
    ? [
        ...communes,
        "Préparez une courte présentation de votre parcours et de votre projet professionnel.",
        "Apportez un exemplaire de votre CV.",
        "Votre téléphone doit rester éteint pendant l’entretien.",
      ]
    : [
        ...communes,
        "Munissez-vous de stylos à encre bleue ou noire.",
        "Téléphones et objets connectés doivent être éteints et rangés pendant toute l’épreuve.",
        "Aucun document n’est autorisé, sauf indication contraire de la coordination.",
      ];
}

/** Référence lisible, par exemple « CONV-2029-E40DD8AC-01 ». */
export function convocationReference(
  candidateCode: string,
  start: string | Date,
  numero: number,
) {
  const year = new Date(start).toLocaleString("en-US", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
  });
  return (
    "CONV-" +
    year +
    "-" +
    candidateCode.replace(/^EMBA-/, "") +
    "-" +
    String(numero).padStart(2, "0")
  );
}
