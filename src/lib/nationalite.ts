/**
 * Nationalité écrite librement → forme enregistrée dans le dossier.
 * « marocain », « je suis marocain », « Maroc », « moroccan » → « Marocaine ».
 * Une double nationalité (« marocaine et française », « marocain / français »)
 * donne « Marocaine et Française ». Un texte non reconnu est gardé tel quel.
 */

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/** Forme enregistrée, puis les autres écritures acceptées (sans accents, en minuscules). */
const KNOWN: [string, string][] = [
  ["Marocaine", "marocain|maroc|moroccan|morocco|marocaines|marocains"],
  ["Française", "francais|france|french"],
  ["Algérienne", "algerien|algerie|algerian|algeria"],
  ["Tunisienne", "tunisien|tunisie|tunisian|tunisia"],
  ["Mauritanienne", "mauritanien|mauritanie|mauritanian|mauritania"],
  ["Libyenne", "libyen|libye|libyan|libya"],
  ["Égyptienne", "egyptien|egypte|egyptian|egypt"],
  ["Sénégalaise", "senegalais|senegal|senegalese"],
  ["Ivoirienne", "ivoirien|cote d'ivoire|cote d ivoire|ivorian"],
  ["Malienne", "malien|mali|malian"],
  ["Guinéenne", "guineen|guinee|guinean|guinea"],
  ["Camerounaise", "camerounais|cameroun|cameroonian|cameroon"],
  ["Gabonaise", "gabonais|gabon|gabonese"],
  ["Congolaise", "congolais|congo|congolese"],
  ["Béninoise", "beninois|benin|beninese"],
  ["Togolaise", "togolais|togo|togolese"],
  ["Burkinabè", "burkinabe|burkina|burkina faso"],
  ["Nigérienne", "nigerien|niger"],
  ["Nigériane", "nigerian|nigeriane|nigeria"],
  ["Tchadienne", "tchadien|tchad|chadian|chad"],
  ["Malgache", "madagascar|malagasy"],
  ["Comorienne", "comorien|comores|comorian"],
  ["Djiboutienne", "djiboutien|djibouti"],
  ["Soudanaise", "soudanais|soudan|sudanese|sudan"],
  ["Rwandaise", "rwandais|rwanda|rwandan"],
  ["Ghanéenne", "ghaneen|ghana|ghanaian"],
  ["Sud-Africaine", "sud-africain|sud africain|afrique du sud|south african"],
  ["Libanaise", "libanais|liban|lebanese|lebanon"],
  ["Syrienne", "syrien|syrie|syrian|syria"],
  ["Jordanienne", "jordanien|jordanie|jordanian|jordan"],
  ["Palestinienne", "palestinien|palestine|palestinian"],
  ["Irakienne", "irakien|irak|iraqi|iraq"],
  ["Saoudienne", "saoudien|arabie saoudite|saudi|saudi arabia"],
  ["Émirienne", "emirien|emirati|emirats|emirats arabes unis|uae"],
  ["Qatarienne", "qatarien|qatari|qatar"],
  ["Koweïtienne", "koweitien|koweit|kuwaiti|kuwait"],
  ["Turque", "turc|turquie|turkish|turkey"],
  ["Espagnole", "espagnol|espagne|spanish|spain"],
  ["Portugaise", "portugais|portugal|portuguese"],
  ["Italienne", "italien|italie|italian|italy"],
  ["Allemande", "allemand|allemagne|german|germany"],
  ["Belge", "belgique|belgian|belgium"],
  ["Suisse", "suisse|swiss|switzerland"],
  ["Néerlandaise", "neerlandais|hollandais|pays-bas|pays bas|dutch|netherlands"],
  ["Luxembourgeoise", "luxembourgeois|luxembourg"],
  ["Britannique", "britannique|royaume-uni|royaume uni|anglais|british|english|uk"],
  ["Irlandaise", "irlandais|irlande|irish|ireland"],
  ["Russe", "russie|russian|russia"],
  ["Américaine", "americain|etats-unis|etats unis|usa|american"],
  ["Canadienne", "canadien|canada|canadian"],
  ["Mexicaine", "mexicain|mexique|mexican|mexico"],
  ["Brésilienne", "bresilien|bresil|brazilian|brazil"],
  ["Chinoise", "chinois|chine|chinese|china"],
  ["Japonaise", "japonais|japon|japanese|japan"],
  ["Indienne", "indien|inde|indian|india"],
  ["Pakistanaise", "pakistanais|pakistan|pakistani"],
];
const BY_WORD = new Map<string, string>();
for (const [label, others] of KNOWN) {
  BY_WORD.set(plain(label), label);
  for (const w of others.split("|")) BY_WORD.set(w, label);
}

/** Formules retirées avant la lecture : « je suis », « ma nationalité est », « de nationalité »… */
const LEAD =
  /^(?:(?:je suis|j'ai(?: la| une)?|ma|mes|c'est|i am|i'm|my)\s+)?(?:(?:double|la|une)\s+)?(?:(?:nationalites?|nationality|citoyennete)\b)?\s*(?:(?:est|sont|is)\b|:)?\s*(?:de nationalites?\b\s*)?(?:je suis\s+)?/;
/** Adjectif d’un seul mot non listé, mis au féminin : « kenyan » → « kenyane », « italien » → « italienne ». */
const ADJECTIVE = /^[a-z-]{4,30}$/;
const ENDING = /(?:ain|ais|ois|ien|and|ol|in|an|e)$/;
function feminine(word: string) {
  if (word.endsWith("e")) return word;
  if (word.endsWith("ien")) return word + "ne";
  return word + "e";
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Nationalité reconnue dans le texte, ou null. Chaque partie d’une double
 * nationalité doit être reconnue (liste ci-dessus, ou un adjectif d’un seul mot).
 */
export function nationalityOf(text: string): string | null {
  const t = plain(text)
    .replace(/[.!…]+$/u, "")
    .replace(LEAD, "")
    .trim();
  if (!t || t.length > 80) return null;
  const parts = t
    .split(/\s*(?:\bet\b|\band\b|&|\/|\+|,|;)\s*/)
    .map((p) => p.replace(/^(?:(?:la|le|du|de|des)\s+|l'|d')/, "").trim())
    .filter(Boolean);
  if (!parts.length || parts.length > 3) return null;
  const labels: string[] = [];
  for (const part of parts) {
    const known = BY_WORD.get(part) ?? BY_WORD.get(part.replace(/e$|es$|s$|ne$/, ""));
    if (known) labels.push(known);
    else if (ADJECTIVE.test(part) && ENDING.test(part)) {
      // Le mot tel qu’il est écrit, accents compris : « géorgien » → « Géorgienne ».
      const written = text.split(/[\s/,;+&]+/).find((w) => plain(w) === part);
      labels.push(capital(feminine((written ?? part).toLowerCase())));
    }
    else return null;
  }
  return [...new Set(labels)].join(" et ");
}

/** Forme enregistrée : nationalité reconnue, sinon le texte saisi, avec une majuscule. */
export function normalizeNationality(text: string) {
  const known = nationalityOf(text);
  if (known) return known;
  const cleaned = text.trim().replace(/\s+/g, " ");
  return capital(cleaned);
}
