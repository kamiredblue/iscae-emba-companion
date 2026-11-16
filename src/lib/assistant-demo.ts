import { assistantReviewScreen, normalize, resumeAssistantScreen, type DemoState } from "./demo-model.ts";

type Reply = { state: DemoState; screen: string };
const publicScreens = new Set(["29:894", "29:924", "29:954"]);

// A deterministic fixture adapter for the Figma demonstration. No provider,
// transcripts, applicant eligibility decisions or server writes are involved.
export function assistantDemoReply(state: DemoState, screen: string, message: string): Reply {
  const text = normalize(message);
  if (!state.assistantEnabled) return { state, screen: state.status === "brouillon" ? "18:118" : "18:4462" };
  if (publicScreens.has(screen)) {
    return { state, screen: /candidater|commencer|commence/.test(text) ? "29:984" : /piece|document|joindre|justificatif/.test(text) ? "29:924" : "29:954" };
  }
  if (state.status !== "brouillon") return { state, screen: "29:2963" };
  if (/piece|document|joindre|justificatif/.test(text) && /\?|quels|quelles|dois|faut/.test(text)) return { state, screen: "29:1384" };
  if (/tarif|prix|cout|frais|contact|^quel|^comment|^est-ce/.test(text) && !/diplome|poste/.test(text)) return { state, screen: "29:2894" };
  if (/depot|deposer|verifier|candidature soumise/.test(text)) return { state, screen: assistantReviewScreen(state) };
  if (/repren|reprendre/.test(text)) return { state, screen: resumeAssistantScreen(state) };
  if (/confirm/.test(text)) return { state, screen: screen === "29:1184" ? "29:1234" : ["29:1084", "29:1234", "29:1284"].includes(screen) ? "29:1284" : screen };
  const year = message.match(/\b(?:19|20)\d{2}\b/)?.[0];
  if (["29:1134", "29:1184"].includes(screen)) {
    return year ? { state: { ...state, proposal: { ...state.proposal, year } }, screen: "29:1184" } : { state, screen: "29:1134" };
  }
  if (state.assistantStep === "pieces") return { state, screen: state.diploma ? assistantReviewScreen(state) : "29:1534" };
  if (state.assistantStep === "experience" || ["29:1334", "29:1434", "29:1484"].includes(screen)) {
    const match = message.match(/(?:je suis\s+)?(.+?)\s+chez\s+(.+?)\s+et\s+.*?(\d+)\s+ans/i);
    if (!match) return { state, screen: "29:1434" };
    const proposal = { ...state.proposal, position: match[1].trim().replace(/^\w/, char => char.toUpperCase()), company: match[2].trim(), experience: match[3] + " ans" };
    return { state: { ...state, proposal, proposalKind: "experience", assistantStep: "experience" }, screen: "29:1484" };
  }
  const school = message.match(/universit[ée]\s+(.+?)(?=\s+en\s+(?:19|20)\d{2}|[.!?,]|$)/i)?.[1];
  const degree = message.match(/\b(master|licence|mba|doctorat|diplôme)\s*([^.,à]*?)(?=\s+à\s+|\s+en\s+(?:19|20)\d{2}|[.!?,]|$)/i);
  const continuing = ["29:1834", "29:1884"].includes(screen);
  const proposal = continuing ? { ...state.proposal } : { degree: "", school: "", year: "" };
  if (degree) proposal.degree = (degree[1] + " " + degree[2]).trim().replace(/^\w/, char => char.toUpperCase());
  if (school) proposal.school = "Université " + school.trim();
  if (year) proposal.year = year;
  const assistantStep = !proposal.school ? "school" : !proposal.year ? "year" : "academic";
  return { state: { ...state, proposal, proposalKind: "academic", assistantStep }, screen: assistantStep === "school" ? "29:1834" : assistantStep === "year" ? "29:1884" : "29:1084" };
}
