export type DemoState = {
  answers: Record<string, string>;
  proposal: Record<string, string>;
  status: "brouillon" | "soumis" | "incomplet" | "en_verification" | "recevable" | "non_recevable";
  diploma: string;
  evaluationLocked: boolean;
  assistantEnabled: boolean;
  notes: Record<string, string>;
  proposalKind: "academic" | "experience";
  assistantStep: "academic" | "school" | "year" | "experience" | "pieces";
  academicConfirmed: boolean;
  experienceConfirmed: boolean;
  settings: { role: string; scope: string; viewName: string; incident: string };
};

export function initialDemoState(): DemoState {
  return {
    answers: {
      firstName: "Salma", lastName: "El Amrani", email: "salma.elamrani@example.ma",
      birthday: "08/04/1989", nationality: "Marocaine", phone: "+212 661 24 78 90",
      city: "Casablanca", address: "24, boulevard Zerktouni", degree: "Master en management",
      school: "Université Hassan II", year: "2012", specialty: "Management et stratégie",
      position: "Directrice des opérations", company: "Atlas Conseil", experience: "12 ans",
      sector: "Conseil et services", startDate: "01/09/2021",
      responsibilities: "Pilotage d’une équipe de 18 personnes et projets de transformation.",
      funding: "Employeur", discovery: "Réseau professionnel",
      motivation: "Développer mon leadership et ma vision stratégique de l’entreprise.",
      availability: "Compatible avec le rythme du programme", accommodation: "Aucun",
    },
    proposal: { degree: "Master en finance", school: "Université Atlas", year: "2024" },
    status: "brouillon", diploma: "", evaluationLocked: false, assistantEnabled: true, notes: {},
    proposalKind: "academic", assistantStep: "academic", academicConfirmed: false, experienceConfirmed: false,
    settings: { role: "Évaluateur", scope: "Session 2027 · Commission A · Oral", viewName: "Encadrement — Session 2028", incident: "Retard de 10 minutes signalé à la commission." },
  };
}

export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ").replace(/\s+/g, " ").trim();
}

export function answerKey(label: string): string | undefined {
  const value = normalize(label).replace(/\*/g, "").trim();
  const rules: [RegExp, string][] = [
    [/^prenom$/, "firstName"], [/^nom$/, "lastName"], [/^(adresse )?e-?mail$/, "email"],
    [/naissance/, "birthday"], [/nationalite/, "nationality"], [/telephone/, "phone"],
    [/adresse postale/, "address"], [/^ville/, "city"], [/^diplome( le plus eleve| propose)?$/, "degree"],
    [/etablissement/, "school"], [/annee d obtention|annee proposee/, "year"], [/specialite/, "specialty"],
    [/^poste|fonction actuelle/, "position"], [/^organisation|employeur/, "company"],
    [/experience totale|annees d experience/, "experience"], [/secteur/, "sector"],
    [/prise de poste/, "startDate"], [/responsabilites/, "responsibilities"],
    [/financement/, "funding"], [/decouverte/, "discovery"], [/motivation/, "motivation"],
    [/disponibilite/, "availability"], [/amenagement/, "accommodation"],
  ];
  return rules.find(([regex]) => regex.test(value))?.[1];
}

export function confirmProposal(state: DemoState, replace: boolean): DemoState {
  if (!replace || state.status !== "brouillon") return state;
  const keys = state.proposalKind === "experience" ? ["position", "company", "experience"] : ["degree", "school", "year"];
  if (keys.some(key => !state.proposal[key]?.trim())) return state;
  const confirmed = Object.fromEntries(keys.map(key => [key, state.proposal[key]]));
  return {
    ...state, answers: { ...state.answers, ...confirmed },
    academicConfirmed: state.proposalKind === "academic" || state.academicConfirmed,
    experienceConfirmed: state.proposalKind === "experience" || state.experienceConfirmed,
    assistantStep: state.proposalKind === "academic" ? "experience" : "pieces",
  };
}

export function submitAssistedDemo(state: DemoState): { state: DemoState; error?: string } {
  if (state.status !== "brouillon") return { state };
  if (!state.academicConfirmed || !state.experienceConfirmed) return { state, error: "Confirmez le parcours académique et l’expérience avant le dépôt." };
  return submitDemo(state);
}

export function assistantReviewScreen(state: DemoState): string {
  if (state.status !== "brouillon") return "29:2963";
  return submitAssistedDemo(state).error ? "29:1634" : "29:1734";
}

export function resumeAssistantScreen(state: DemoState): string {
  if (state.status !== "brouillon") return "29:2963";
  return ({ academic: "29:1034", school: "29:1834", year: "29:1884", experience: "29:1434", pieces: state.diploma ? assistantReviewScreen(state) : "29:1534" })[state.assistantStep];
}

export function submitDemo(state: DemoState): { state: DemoState; error?: string } {
  if (state.status !== "brouillon") return { state };
  if (!state.diploma) return { state, error: "Ajoutez le diplôme de démonstration avant de confirmer le dépôt." };
  if (!/^\S+@\S+\.\S+$/.test(state.answers.email)) return { state, error: "Saisissez une adresse e-mail valide." };
  if (!["firstName", "lastName", "degree", "school", "year", "position", "company"].every(key => state.answers[key]?.trim())) return { state, error: "Complétez les informations obligatoires avant le dépôt." };
  return { state: { ...state, status: "soumis" } };
}

export function nextFormScreen(id: string, previous = false): string | undefined {
  const desktop = ["18:114", "18:118", "18:120", "18:122", "18:124", "18:130"];
  const mobile = ["18:204", "18:3711", "18:3719", "18:3727", "18:206", "18:3735"];
  const fixed: Record<string, string> = { "18:116": "18:114", "18:126": "18:124", "18:128": "18:124" };
  const current = fixed[id] || id;
  const sequence = mobile.includes(current) ? mobile : desktop;
  const index = sequence.indexOf(current);
  return index < 0 ? undefined : sequence[index + (previous ? -1 : 1)];
}

export function screenHref(id: string): string {
  return id === "18:90" ? "/" : id === "18:88" ? "/demo" : `/demo/${id.replace(":", "-")}`;
}

export function validateDemoNotes(notes: string[]): boolean {
  return notes.length === 4 && notes.every(value => value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 5);
}
