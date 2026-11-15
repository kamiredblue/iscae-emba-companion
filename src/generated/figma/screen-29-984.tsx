// Generated from Figma node 29:984. Do not edit; adapt shared prototype components.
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
type ChampProps = {
    className?: string;
    aide?: string;
    etat?: "Normal";
    libelle?: string;
    valeur?: string;
};
function Champ({ className, aide = "Champ renseigné", etat = "Normal", libelle = "Adresse e-mail *", valeur = "salma.elamrani@example.ma" }: ChampProps) {
    return (<div style={figmaStyle(className || "[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] w-[300px]")} data-node-id="18:17">
      <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:18">
        {libelle}
      </p>
      <PrototypeField style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:19" label={libelle} initialValue={valeur}/>
      <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="18:20">
        {aide}
      </p>
    </div>);
}
export default function E01AConnexionPourCandidaterAvecLassistant() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:984" data-name="E01-A — Connexion pour candidater avec l’assistant">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[80px] overflow-clip top-[144px] w-[1280px]")} data-node-id="29:985" data-name="Assistant • connexion-assistant" data-prototype-main="" data-main-left="80" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="29:2069"><PrototypeText text={"\n          EXECUTIVE MBA / ESPACE CANDIDAT\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="29:2070"><PrototypeText text={"\n          Se connecter pour candidater avec l\u2019assistant\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[32px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="29:2071" data-name="Connexion avant collecte" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[24px] items-start not-italic overflow-clip p-[32px] relative rounded-[8px] shrink-0 w-[600px]")} data-node-id="29:2072" data-name="Continuité de candidature">
            <div style={figmaStyle("font-['Inter:Bold'] font-bold leading-[0] relative shrink-0 text-[32px] text-white w-full")} data-node-id="29:2073">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Un seul dossier,"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"deux fa\u00E7ons de candidater."}/></p>
            </div>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#dde4ed] text-[17px] w-full")} data-node-id="29:2074"><PrototypeText text={"\n              L\u2019assistant et le formulaire classique ouvrent le m\u00EAme dossier EMBA-014. Aucun second dossier ne sera cr\u00E9\u00E9.\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#d4ad4e] text-[14px] w-full")} data-node-id="29:2075"><PrototypeText text={"\n              Vos r\u00E9ponses ne seront enregistr\u00E9es qu\u2019apr\u00E8s votre confirmation.\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[32px] relative rounded-[8px] shrink-0 w-[648px]")} data-node-id="29:2076" data-name="Formulaire de connexion existant">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[584px]"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[584px]" libelle="Mot de passe *" valeur="••••••••••••"/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[584px]" libelle="Se connecter et continuer"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[584px]" libelle="Poser une question sans connexion" style="Secondaire"/>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2089"><PrototypeText text={"\n              Donn\u00E9es de d\u00E9monstration \u00B7 Connexion simul\u00E9e. Aucun mot de passe r\u00E9el n\u2019est demand\u00E9.\n            "}/></p>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:1015" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:1016" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:1018" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:1019">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:1020"><PrototypeText text={"\n          Connexion s\u00E9curis\u00E9e\n        "}/></p>
      </div>
    </div>);
}
