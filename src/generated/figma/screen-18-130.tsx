// Generated from Figma node 18:130. Do not edit; adapt shared prototype components.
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
type EtapeProps = {
    className?: string;
    etat?: "Active" | "Terminée";
    libelle?: string;
    numero?: string;
};
function Etape({ className, etat = "Active", libelle = "Identité", numero = "01" }: EtapeProps) {
    const isActive = etat === "Active";
    const isTerminee = etat === "Terminée";
    return (<div style={figmaStyle(className || `content-stretch flex flex-col gap-[8px] items-start p-[12px] relative rounded-[6px] w-[165px] ${isTerminee ? "bg-white" : "bg-[#fcf5e4] text-[#0c1a3a]"}`)}>
      {isActive && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[12px] w-full")} data-node-id="18:52">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[13px] w-full")} data-node-id="18:53">
            {libelle}
          </p>
        </>)}
      {isTerminee && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:55">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[13px] w-full")} data-node-id="18:56">
            {libelle}
          </p>
        </>)}
    </div>);
}
export default function E036Recapitulatif() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:130" data-name="E03 — 6 Récapitulatif">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:131" data-name="Zone principale • Récapitulatif" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:584">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:585"><PrototypeText text={"\n          6 R\u00E9capitulatif\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2300" data-name="Informations de sauvegarde" data-prototype-row="">
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#5a687d] text-[13px]")} data-node-id="18:2301" data-prototype-row=""><PrototypeText text={"\n            EMBA-014 \u00B7 Salma El Amrani \u00B7 Session 2027 \u00B7 Formulaire v1.2\n          "}/></p>
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#16634b] text-[12px]")} data-node-id="18:2302" data-prototype-row=""><PrototypeText text={"\n            \u2713 Brouillon sauvegard\u00E9 \u00E0 10:24\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[8px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2303" data-name="Progression en six étapes" data-prototype-row="">
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Parcours académique" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Expérience" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Autres renseignements" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Pièces justificatives" numero="✓"/>
          <Etape className="[word-break:break-word] bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-[#0c1a3a] w-[176px]" libelle="Récapitulatif" numero="06"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[20px] items-start not-italic overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2322" data-name="Vérification avant dépôt">
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[22px] w-full")} data-node-id="18:2323"><PrototypeText text={"\n            Tout est pr\u00EAt pour votre d\u00E9p\u00F4t\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:2324"><PrototypeText text={"\n            \u2713 Identit\u00E9 et coordonn\u00E9es\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2325">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Salma El Amrani \u00B7 N\u00E9e le 08/04/1989 \u00B7 Casablanca"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"salma.elamrani@example.ma \u00B7 +212 661 24 78 90"}/></p>
          </div>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:2326"><PrototypeText text={"\n            \u2713 Parcours acad\u00E9mique\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2327"><PrototypeText text={"\n            Master en management \u00B7 Universit\u00E9 Hassan II\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="29:2893"><PrototypeText text={"\n            Ann\u00E9e d\u2019obtention\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="29:893"><PrototypeText text={"\n            2012\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:2328"><PrototypeText text={"\n            \u2713 Exp\u00E9rience professionnelle\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2329"><PrototypeText text={"\n            Directrice des op\u00E9rations \u00B7 Atlas Conseil \u00B7 12 ans d\u2019exp\u00E9rience\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:2330"><PrototypeText text={"\n            \u2713 Autres renseignements\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2331"><PrototypeText text={"\n            Financement : employeur \u00B7 Motivation : renforcer mon leadership strat\u00E9gique.\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:2332"><PrototypeText text={"\n            \u2713 Pi\u00E8ces justificatives\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2333"><PrototypeText text={"\n            CIN_Salma.pdf \u00B7 CV_Salma.pdf \u00B7 Diplome_Salma.pdf \u00B7 Attestation_Salma.pdf\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2334" data-name="Actions avant dépôt" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Modifier les pièces" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[200px]" libelle="Soumettre mon dossier"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:2339"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 Les documents et saisies sont simul\u00E9s pour illustrer le parcours.\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-[1096px]")} data-node-id="29:2888" data-name="Vérification du parcours assistant" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[280px]" libelle="Reprendre avec l’assistant" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[250px]" libelle="Vérifier ma candidature"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:565" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:566" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:568" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:569">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:570"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1130px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:571" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:572"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:573" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:574" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:575" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:576" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:577" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:578" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:579" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:580" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:581">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:582" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:583"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
