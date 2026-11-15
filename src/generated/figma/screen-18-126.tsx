// Generated from Figma node 18:126. Do not edit; adapt shared prototype components.
"use client";
import { figmaStyle } from "@/lib/figma-style";
import { PrototypeField, PrototypeFieldScope, PrototypeText } from "@/components/prototype/fields";

const imgMarqueLogoOfficielIscae = "/figma/iscae-logo.png";
function MarqueLogoOfficielIscae({ className }: {
    className?: string;
}) {
    return (<div style={figmaStyle(className || "h-[72.8px] relative w-[112px]")} data-node-id="18:2" data-name="Marque / Logo officiel ISCAE">
      <img alt="" style={figmaStyle("absolute inset-0 max-w-none object-contain pointer-events-none size-full")} src={imgMarqueLogoOfficielIscae}/>
    </div>);
}
type BoutonProps = {
    className?: string;
    libelle?: string;
    style?: "Principal" | "Secondaire";
};
function Bouton({ className, libelle = "Continuer →", style = "Principal" }: BoutonProps) {
    const isSecondaire = style === "Secondaire";
    return (<button style={figmaStyle(className || `content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] ${isSecondaire ? "bg-white border border-[#dde4ed] border-solid w-[111px]" : "bg-[#0c1a3a] w-[109px]"}`)} type="button" data-demo-action="" data-prototype-row="">
      {style === "Principal" && (<p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[14px] text-white whitespace-nowrap")} data-node-id="18:7">
          {libelle}
        </p>)}
      {isSecondaire && (<p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] whitespace-nowrap")} data-node-id="18:9">
          {libelle}
        </p>)}
    </button>);
}
type TeleversementProps = {
    className?: string;
    detail?: string;
    etat?: "Erreur";
    titre?: string;
};
function Televersement({ className, detail = "PDF, JPG ou PNG · 5 Mo maximum", etat = "Erreur", titre = "↑ Ajouter un document" }: TeleversementProps) {
    return (<div style={figmaStyle(className || "[word-break:break-word] bg-[#fff0f1] border border-[#ad3244] border-solid content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[20px] relative rounded-[6px] w-[380px]")} data-node-id="18:61">
      <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#ad3244] text-[15px] w-full")} data-node-id="18:62">
        {titre}
      </p>
      <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:63">
        {detail}
      </p>
    </div>);
}
type EtapeProps = {
    className?: string;
    etat?: "À venir" | "Active" | "Terminée";
    libelle?: string;
    numero?: string;
};
function Etape({ className, etat = "À venir", libelle = "Identité", numero = "01" }: EtapeProps) {
    const isActive = etat === "Active";
    const isAVenirOrTerminee = ["À venir", "Terminée"].includes(etat);
    return (<div style={figmaStyle(className || `content-stretch flex flex-col gap-[8px] items-start p-[12px] relative rounded-[6px] w-[165px] ${isActive ? "bg-[#fcf5e4] text-[#0c1a3a]" : "bg-white"}`)}>
      {isAVenirOrTerminee && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:49">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[13px] w-full")} data-node-id="18:50">
            {libelle}
          </p>
        </>)}
      {isActive && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[12px] w-full")} data-node-id="18:52">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[13px] w-full")} data-node-id="18:53">
            {libelle}
          </p>
        </>)}
    </div>);
}
export default function E03ErreurDeTeleversement() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:126" data-name="E03 — Erreur de téléversement">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:127" data-name="Zone principale • Pièce erreur" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:542">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:543"><PrototypeText text={"\n          Erreur de t\u00E9l\u00E9versement\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2202" data-name="Informations de sauvegarde" data-prototype-row="">
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#5a687d] text-[13px]")} data-node-id="18:2203" data-prototype-row=""><PrototypeText text={"\n            EMBA-014 \u00B7 Salma El Amrani \u00B7 Session 2027 \u00B7 Formulaire v1.2\n          "}/></p>
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#16634b] text-[12px]")} data-node-id="18:2204" data-prototype-row=""><PrototypeText text={"\n            \u2713 Brouillon sauvegard\u00E9 \u00E0 10:24\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[8px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2205" data-name="Progression en six étapes" data-prototype-row="">
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Parcours académique" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Expérience" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Autres renseignements" numero="✓"/>
          <Etape className="[word-break:break-word] bg-[#fcf5e4] content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-[#0c1a3a] text-left w-[176px]" etat="Active" libelle="Pièces justificatives" numero="05"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Récapitulatif" numero="06"/>
        </div>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2224" data-name="Documents obligatoires">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[22px] w-[min-content]")} data-node-id="18:2225"><PrototypeText text={"\n            Vos pi\u00E8ces justificatives\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:2226"><PrototypeText text={"\n            4 pi\u00E8ces obligatoires \u00B7 PDF, JPG ou PNG \u00B7 5 Mo par document maximum\n          "}/></p>
          <div style={figmaStyle("[word-break:break-word] content-stretch flex gap-[20px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:2227" data-name="Documents déjà joints" data-prototype-row="">
            <div style={figmaStyle("bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[510px]")} data-node-id="18:2228" data-name="✓ Pièce d’identité · CIN_Salma.pdf">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:2229"><PrototypeText text={"\n                \u2713 Pi\u00E8ce d\u2019identit\u00E9 \u00B7 CIN_Salma.pdf\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:2230"><PrototypeText text={"\n                PDF \u00B7 V\u00E9rification apr\u00E8s d\u00E9p\u00F4t\n              "}/></p>
            </div>
            <div style={figmaStyle("bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[510px]")} data-node-id="18:2231" data-name="✓ CV · CV_Salma.pdf">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:2232"><PrototypeText text={"\n                \u2713 CV \u00B7 CV_Salma.pdf\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:2233"><PrototypeText text={"\n                PDF \u00B7 V\u00E9rification apr\u00E8s d\u00E9p\u00F4t\n              "}/></p>
            </div>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="18:2234"><PrototypeText text={"\n            Dipl\u00F4me de l\u2019enseignement sup\u00E9rieur *\n          "}/></p>
          <Televersement className="[word-break:break-word] bg-[#fff0f1] border border-[#ad3244] border-solid content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[20px] relative rounded-[6px] shrink-0 w-[1040px]" detail="Limite dépassée : compressez le fichier à 5 Mo maximum." titre="! Diplome_HD.pdf — 8,2 Mo"/>
          <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:2238" data-name="Actions de téléversement" data-prototype-row="">
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Choisir un fichier" style="Secondaire"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[256px]" libelle="Tester un fichier trop lourd" style="Secondaire"/>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:2243"><PrototypeText text={"\n            \u2713 Attestation d\u2019emploi \u00B7 Attestation_Salma.pdf \u00B7 1,1 Mo\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2244" data-name="Actions du formulaire" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Étape précédente" style="Secondaire"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[224px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:2251"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 Les documents et saisies sont simul\u00E9s pour illustrer le parcours.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:523" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:524" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:526" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:527">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:528"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[955px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:529" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:530"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:531" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:532" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:533" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:534" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:535" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:536" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:537" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:538" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:539">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:540" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:541"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
