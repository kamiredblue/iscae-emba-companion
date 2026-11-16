import { assistantReviewScreen, nextFormScreen, normalize, resumeAssistantScreen, type DemoState } from "./demo-model.ts";

// Prototype destinations retain the source Figma node IDs for traceability.
const globalRoutes: [string, string][] = [
  ["parcours de demonstration", "18:88"], ["retour aux parcours", "18:88"],
  ["administration", "18:182"], ["version mobile", "18:200"], ["retour a l accueil", "18:90"],
  ["mes pieces", "18:124"], ["mes convocations", "18:110"], ["voir ma convocation", "18:156"],
  ["ouvrir la convocation", "18:156"], ["candidatures", "18:140"], ["sessions et epreuves", "18:150"],
  ["affectations", "18:154"], ["gerer les affectations", "18:154"], ["presences et incidents", "18:160"],
  ["voir les presences", "18:160"], ["vues et exports", "18:192"], ["configuration", "18:182"],
  ["retour a la configuration", "18:182"], ["comptes et roles", "18:196"],
  ["operations et journaux", "18:198"], ["consulter les journaux", "18:198"],
  ["retour aux comptes", "18:196"], ["enregistrer les habilitations", "18:4376"],
  ["enregistrer le constat", "18:4307"],
  ["candidater avec l assistant", "29:894"], ["poser une question sans connexion", "29:894"],
  ["poser une question sur les pieces", "29:1384"], ["poser une question", "29:894"],
  ["retour a la connexion", "18:92"], ["remplir le formulaire", "18:92"],
  ["creer mon compte", "18:100"], ["creer un compte", "18:94"], ["mot de passe oublie", "18:96"],
  ["envoyer le lien", "18:98"], ["creer mon dossier", "18:114"], ["reprendre mon dossier", "18:114"],
  ["voir le dossier soumis", "18:4462"], ["consulter le dossier", "18:4462"],
  ["tester la validation", "18:116"], ["corriger les champs", "18:114"],
  ["fichier trop lourd", "18:126"], ["modifier les pieces", "18:124"],
  ["revenir au recapitulatif", "18:130"], ["consulter le recapitulatif", "18:4462"],
  ["repondre au complement", "18:136"], ["transmettre ma reponse", "18:108"],
  ["consulter ma reponse", "18:138"], ["verifier la reponse", "18:146"],
  ["retour a la liste", "18:140"], ["page suivante", "18:4066"], ["page precedente", "18:140"],
  ["demander un complement", "18:144"], ["envoyer la demande", "18:106"],
  ["non recevable", "18:112"], ["declarer recevable", "18:148"], ["confirmer la recevabilite", "18:148"],
  ["affecter aux epreuves", "18:154"], ["creer une session", "18:152"], ["ajouter une epreuve", "18:152"],
  ["enregistrer la session", "18:150"], ["enregistrer l epreuve", "18:150"],
  ["previsualiser", "18:156"], ["generer", "18:156"], ["confirmer et envoyer", "18:158"],
  ["modifier l affectation", "18:154"], ["vue candidat", "18:110"], ["evaluer", "18:170"],
  ["marquer absente", "18:4250"], ["enregistrer un incident", "18:162"], ["mes affectations", "18:170"],
  ["gerer les presences", "18:160"], ["retour aux dossiers", "18:140"],
  ["voir les notes validees", "18:166"], ["retour aux resultats", "18:166"],
  ["configurer les regles", "18:188"], ["revenir aux parcours", "18:88"],
  ["revenir a la saisie", "18:172"], ["demonstration : resultats", "18:166"],
  ["renseigner les notes", "18:172"], ["corriger la note", "18:172"], ["hors bareme", "18:174"],
  ["confirmer et verrouiller", "18:178"], ["revenir a la grille", "18:172"], ["historique des notes", "18:180"],
  ["formulaires", "18:182"], ["pieces justificatives", "18:186"], ["grilles", "18:188"],
  ["historique des versions", "18:190"], ["publier la version", "18:190"], ["ajouter une question", "18:184"],
  ["question dans les vues", "18:192"], ["enregistrer la vue", "18:194"],
  ["autre question", "29:954"], ["tarif futur", "29:954"], ["question non couverte", "29:954"],
  ["repondre a la question sur mon poste", "29:1434"], ["valider la correction", "29:1234"],
  ["remplacer par 2023", "29:1184"], ["annuler la correction", "29:1084"],
  ["confirmer le remplacement", "29:1334"], ["conserver les valeurs", "29:1034"],
  ["revenir a la conversation", "29:1334"], ["reprendre la conversation", "29:1434"],
  ["corriger ma reponse", "29:1434"], ["corriger", "29:1134"],
];

export function destinationFor(screen: string, text: string, surrounding: string, state: DemoState): string | undefined {
  const label = normalize(text);
  const context = normalize(surrounding);
  const assisted = screen.startsWith("29:");
  if (label.includes("se connecter pour candidater")) return "29:984";
  if (label.includes("demander le tarif") || label.includes("question sur le tarif futur")) return ["29:894", "29:924", "29:954"].includes(screen) ? "29:954" : "29:2894";
  if (label.includes("essayer une reponse incomplete")) return "29:1834";
  if (label.includes("reprendre la question en attente") || label.includes("reprendre la conversation")) return resumeAssistantScreen(state);
  if (label.includes("consulter ma candidature soumise")) return "29:2963";
  if (label.includes("confirmer la correction")) return "29:1234";
  if (label.includes("conserver les valeurs actuelles")) return "29:1334";
  if (label.includes("completer les pieces")) return assisted ? "29:1534" : "18:124";
  if (label.includes("modifier mon brouillon") || label.includes("ouvrir le brouillon")) return state.status === "brouillon" ? "18:118" : "18:4462";
  if (label.includes("enregistrer le brouillon") && assisted) return "29:1934";
  if (!state.assistantEnabled && label.includes("assistant")) return state.status === "soumis" ? "18:4462" : "18:118";
  if (label.includes("demarrer le parcours")) return context.includes("instruire") ? "18:140" : context.includes("evaluer") ? "18:170" : "18:90";
  if (["tableau de bord", "suivre mon dossier", "voir le suivi du dossier", "retour au suivi"].some(value => label.includes(value))) return ({ brouillon: "18:102", soumis: "18:104", incomplet: "18:106", en_verification: "18:108", recevable: "18:110", non_recevable: "18:112" })[state.status];
  if (label === "mes pieces" && assisted) return state.status === "brouillon" ? "29:1534" : "29:2963";
  if (label === "mon dossier" || label.includes("ouvrir le formulaire")) return state.status === "soumis" ? "18:4462" : label === "mon dossier" && !assisted ? "18:114" : "18:118";
  if (label.includes("reprendre avec l assistant")) return state.assistantEnabled ? resumeAssistantScreen(state) : "18:114";
  if (label.includes("se connecter et continuer")) return screen === "29:984" ? "29:1034" : "29:984";
  if (label === "se connecter") return ["18:92", "18:200"].includes(screen) ? "18:102" : "18:92";
  if (label.includes("soumettre mon dossier")) return state.diploma ? "18:132" : "18:124";
  if (label.includes("verifier ma candidature")) return assistantReviewScreen(state);
  if (label.includes("suivi et resultats") || label.includes("voir les resultats")) return state.evaluationLocked ? "18:166" : "18:164";
  if (label.includes("ouvrir la grille")) return state.evaluationLocked ? "18:178" : "18:4169";
  if (label.includes("valider mes notes")) return screen === "18:174" ? "18:174" : "18:176";
  if (label.includes("ouvrir") && ["18:140", "18:4066"].includes(screen)) {
    const dossiers: Record<string, string> = { "014": "18:142", "012": "18:5231", "011": "18:5309", "009": "18:5387", "008": "18:5465", "007": "18:5543", "006": "18:5621", "005": "18:5699", "004": "18:5777", "003": "18:5855" };
    return Object.entries(dossiers).find(([code]) => context.includes(`emba-${code}`))?.[1];
  }
  if (label.includes("retour a la vue d origine")) return screen === "18:4004" ? "18:140" : "18:142";
  if (label.includes("coordination") && !label.includes("contacter")) return "18:140";
  if (label === "envoyer") return ["29:894", "29:924", "29:954"].includes(screen) ? "29:924" : screen === "29:1034" ? "29:1084" : screen === "29:1434" ? "29:1484" : "29:1384";
  if (label === "confirmer" || label.includes("confirmer les informations")) return screen === "29:1484" ? "29:1534" : "29:1284";
  if (label === "corriger" && screen === "29:1484") return "29:1434";
  if (["csv", "excel", "pdf", "telecharger"].some(value => label.includes(value))) return ["18:192", "18:194"].includes(screen) ? "18:194" : ["18:142", "18:146", "18:148"].includes(screen) ? "18:3942" : ["18:140", "18:4066"].includes(screen) ? "18:4004" : "18:168";
  if (label.includes("continuer") || label.includes("suivante")) { const next = nextFormScreen(screen); if (next) return next; }
  if (label.includes("precedente")) { const previous = nextFormScreen(screen, true); if (previous) return previous; }
  if (label.includes("annuler")) return "18:160";
  return globalRoutes.find(([needle]) => label.includes(needle))?.[1];
}
