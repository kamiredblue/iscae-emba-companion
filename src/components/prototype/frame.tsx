"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { screenComponents } from "@/generated/figma";
import manifest from "@/data/figma-manifest.json";
import report from "@/data/figma-import.json";
import { confirmProposal, normalize, screenHref, submitDemo, validateDemoNotes } from "@/lib/demo-model";
import { destinationFor } from "@/lib/prototype-navigation";
import { ScreenContext, usePrototype } from "./provider";

const mobileScreens: Record<string, string> = { "18:92": "18:200", "18:102": "18:202", "18:114": "18:204", "18:118": "18:3711", "18:120": "18:3719", "18:122": "18:3727", "18:124": "18:206", "18:128": "18:206", "18:130": "18:3735", "18:134": "18:208" };
const componentFor = (id: string) => screenComponents[id as keyof typeof screenComponents];

export function PrototypeFrame({ screenId }: { screenId: string }) {
  const router = useRouter();
  const { state, setState, reset } = usePrototype();
  const screen = manifest.find(item => item.id === screenId);
  const [notice, setNotice] = useState("");
  const [chooseFile, setChooseFile] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const fileDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (chooseFile) fileDialog.current?.showModal();
    else fileDialog.current?.close();
  }, [chooseFile]);
  const Current = componentFor(screenId);
  const mobileId = mobileScreens[screenId];
  const Mobile = mobileId ? componentFor(mobileId) : undefined;
  const go = (id: string) => { setNotice(""); router.push(screenHref(id)); };
  const attach = (name: string) => {
    if (!["brouillon", "incomplet"].includes(state.status)) { setChooseFile(false); setNotice("Ce dossier est en lecture seule."); return; }
    setState(current => ({ ...current, diploma: name }));
    setChooseFile(false);
    go(screenId.startsWith("29:") ? "29:1584" : ["18:136", "18:138"].includes(screenId) ? "18:138" : "18:128");
  };
  const selectedFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !["application/pdf", "image/png", "image/jpeg"].includes(file.type)) {
      setChooseFile(false); go("18:126");
    } else attach(file.name);
    event.target.value = "";
  };
  const click = (event: MouseEvent<HTMLDivElement>) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-demo-action]");
    if (!target) return;
    event.preventDefault();
    const label = normalize(target.textContent || "");
    const has = (value: string) => label.includes(value);
    if (has("hors bareme")) setState(current => ({ ...current, notes: { ...current.notes, [normalize("Critère • Analyse et argumentation")]: "6" } }));
    if (has("corriger la note")) setState(current => ({ ...current, notes: { ...current.notes, [normalize("Critère • Analyse et argumentation")]: "3" } }));
    if (has("valider mes notes")) {
      const fields = Array.from(target.closest(".figma-screen")?.querySelectorAll<HTMLInputElement>('input[aria-label^="Note /"]') || []);
      if (!validateDemoNotes(fields.map(input => input.value))) { setNotice("Renseignez les quatre notes entre 0 et 5 avant de les valider (barème fictif)."); return; }
      const notes = Object.fromEntries(fields.map(input => [normalize(input.closest('[data-name^="Critère"]')?.getAttribute("data-name") || ""), input.value]));
      setState(current => ({ ...current, notes })); go("18:176"); return;
    }
    if (has("contacter")) { setNotice("Contact de démonstration : coordination EMBA. Aucun message n’est envoyé depuis ce prototype."); return; }
    if (has("tester une reponse incomplete")) { setNotice("Précisez l’établissement et l’année d’obtention avant de confirmer les informations."); return; }
    if (has("choisir un fichier") || has("choisir la nouvelle piece") || has("copie lisible") || has("remplacer la piece") || has("remplacer le fichier") || has("remplacer a nouveau")) { setChooseFile(true); return; }
    if (has("confirmer le depot") || has("confirmer et deposer")) {
      const result = submitDemo(state);
      if (result.error) { setNotice(result.error); return; }
      setState(result.state);
      go(screenId.startsWith("29:") ? "29:1784" : screenId === "18:3735" ? "18:208" : "18:134"); return;
    }
    if (has("confirmer le remplacement")) setState(current => confirmProposal(current, true));
    if (has("remplacer par 2023")) setState(current => ({ ...current, proposal: { ...current.proposal, year: "2023" } }));
    if (has("confirmer et verrouiller")) setState(current => ({ ...current, evaluationLocked: true }));
    if (has("transmettre ma reponse")) setState(current => ({ ...current, status: "en_verification" }));
    if (has("envoyer la demande")) setState(current => ({ ...current, status: "incomplet" }));
    if (has("declarer recevable") || has("confirmer la recevabilite")) setState(current => ({ ...current, status: "recevable" }));
    if (has("non recevable")) setState(current => ({ ...current, status: "non_recevable" }));
    if (has("enregistrer") || has("sauvegarder") || has("marquer presente")) {
      if (!has("enregistrer la session") && !has("enregistrer l epreuve") && !has("enregistrer la vue") && !has("enregistrer un incident")) { setNotice("Enregistrement simulé pour cette visite. Aucune donnée n’est transmise à un service externe."); return; }
    }
    const destination = destinationFor(screenId, label, target.parentElement?.textContent || "", state);
    if (destination) go(destination);
    else setNotice("Action de démonstration : aucun message ni aucune donnée ne sont transmis à un service externe.");
  };

  if (!screen) return <main className="import-status"><h1>Écran introuvable</h1><Link href="/demo/ecrans">Voir les écrans</Link></main>;
  if (!Current) return <main className="import-status"><h1>{screen.name}</h1><p>Le quota du plugin Figma a interrompu l’import de cet écran. Sa reproduction attend le code ou l’export de la maquette.</p><Link className="demo-link" href="/demo/ecrans">Voir les écrans disponibles</Link><Link href="/demo">Retour aux parcours</Link></main>;
  return <ScreenContext value={screenId}>
    <main className={`prototype-page ${screenId === "18:88" ? "cover-page" : ""}`}>
      <h1 className="visually-hidden">{screen.name}</h1>
      <div onClick={click} className={`figma-screen ${screen.width < 600 ? "mobile-frame" : "desktop-frame"} ${mobileId ? "has-mobile-version" : ""}`} style={{ minHeight: screen.height }}><Current /></div>
      {Mobile && <div onClick={click} className="figma-screen mobile-version" style={{ minHeight: manifest.find(item => item.id === mobileId)?.height }}><Mobile /></div>}
    </main>
    <nav className="demo-controls" aria-label="Contrôles de la démonstration"><Link href="/demo">Parcours</Link><Link href="/demo/ecrans">Écrans ({report.imported.length}/{manifest.length})</Link><button type="button" onClick={() => { reset(); go("18:88"); }}>Réinitialiser</button><button type="button" onClick={() => { setState(current => ({ ...current, assistantEnabled: !current.assistantEnabled })); setNotice(state.assistantEnabled ? "Assistant désactivé. Le formulaire reste accessible." : "Assistant de démonstration activé."); }}>Assistant : {state.assistantEnabled ? "activé" : "désactivé"}</button></nav>
    {notice && <div className="demo-notice" role="status"><p>{notice}</p><button type="button" onClick={() => setNotice("")} aria-label="Fermer le message">×</button></div>}
    <dialog ref={fileDialog} className="demo-dialog" onCancel={() => setChooseFile(false)} aria-labelledby="file-title"><h2 id="file-title">Ajouter un document de démonstration</h2><p>Le document reste sur votre appareil. Seul son nom apparaît dans le prototype.</p><button type="button" onClick={() => attach("Diplome_Salma.pdf")}>Utiliser le diplôme fictif</button><button type="button" onClick={() => fileInput.current?.click()}>Choisir un fichier local</button><button type="button" onClick={() => setChooseFile(false)}>Annuler</button><input ref={fileInput} type="file" accept="application/pdf,image/png,image/jpeg" onChange={selectedFile} hidden /></dialog>
  </ScreenContext>;
}
