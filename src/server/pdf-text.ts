/** Texte d’un PDF (CV, lettre) lu sur le serveur ; vide pour une image ou un scan. */
export async function cvText(bytes: Buffer | Uint8Array, mime: string) {
  if (mime !== "application/pdf") return "";
  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const out = await extractText(pdf, { mergePages: true });
    return String(out.text).slice(0, 60000);
  } catch {
    return ""; // PDF illisible : le candidat continue par questions.
  }
}
