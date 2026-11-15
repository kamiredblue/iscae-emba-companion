// Generated from Figma node 18:132. Do not edit; adapt shared prototype components.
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
type ConfirmationProps = {
    className?: string;
    message?: string;
    titre?: string;
    type?: "Dépôt";
};
function Confirmation({ className, message = "Vos réponses et pièces seront transmises à la coordination.", titre = "Confirmer le dépôt ?", type = "Dépôt" }: ConfirmationProps) {
    return (<div style={figmaStyle(className || "[word-break:break-word] bg-white content-stretch flex flex-col gap-[16px] items-start leading-[1.45] not-italic p-[32px] relative rounded-[6px] w-[480px]")} data-node-id="18:81">
      <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[22px] w-full")} data-node-id="18:82">
        {titre}
      </p>
      <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:83">
        {message}
      </p>
    </div>);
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
export default function E03ConfirmerLeDepot() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:132" data-name="E03 — Confirmer le dépôt">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:133" data-name="Zone principale • Confirmer dépôt" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:605">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:606"><PrototypeText text={"\n          Confirmer le d\u00E9p\u00F4t\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2340" data-name="Informations de sauvegarde" data-prototype-row="">
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#5a687d] text-[13px]")} data-node-id="18:2341" data-prototype-row=""><PrototypeText text={"\n            EMBA-014 \u00B7 Salma El Amrani \u00B7 Session 2027 \u00B7 Formulaire v1.2\n          "}/></p>
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#16634b] text-[12px]")} data-node-id="18:2342" data-prototype-row=""><PrototypeText text={"\n            \u2713 Brouillon sauvegard\u00E9 \u00E0 10:24\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[8px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2343" data-name="Progression en six étapes" data-prototype-row="">
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Parcours académique" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Expérience" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Autres renseignements" numero="✓"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" etat="Terminée" libelle="Pièces justificatives" numero="✓"/>
          <Etape className="[word-break:break-word] bg-[#fcf5e4] content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-[#0c1a3a] text-left w-[176px]" libelle="Récapitulatif" numero="06"/>
        </div>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2362" data-name="Fenêtre de confirmation du dépôt">
          <Confirmation className="[word-break:break-word] bg-white content-stretch flex flex-col gap-[16px] items-start leading-[1.45] not-italic p-[32px] relative rounded-[6px] shrink-0 w-[800px]"/>
          <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="18:2366">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2611 Je certifie l\u2019exactitude des renseignements et l\u2019authenticit\u00E9 des pi\u00E8ces fournies."}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Apr\u00E8s le d\u00E9p\u00F4t, une modification ne sera possible que sur demande de la coordination."}/></p>
          </div>
          <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1016px]")} data-node-id="18:2367" data-name="Actions de confirmation" data-prototype-row="">
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Confirmer le dépôt"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[224px]" libelle="Revenir au récapitulatif" style="Secondaire"/>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:2372"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 Les documents et saisies sont simul\u00E9s pour illustrer le parcours.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:586" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:587" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:589" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:590">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:591"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[912px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:592" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:593"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:594" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:595" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:596" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:597" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:598" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:599" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:600" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:601" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:602">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:603" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:604"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
