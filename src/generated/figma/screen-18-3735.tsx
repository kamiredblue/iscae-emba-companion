// Generated from Figma node 18:3735. Do not edit; adapt shared prototype components.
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
export default function E03MobileRecapitulatif() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:3735" data-name="E03 — Mobile • Récapitulatif">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[20px] overflow-clip top-[112px] w-[350px]")} data-node-id="18:3736" data-name="Zone principale • Mobile récap" data-prototype-main="" data-main-left="20" data-main-top="112">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:3742"><PrototypeText text={"\n          R\u00E9capitulatif\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] w-[350px]")} data-node-id="18:3921" data-name="Étape en cours">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[13px] w-full")} data-node-id="18:3922"><PrototypeText text={"\n            EMBA-014 \u00B7 \u00C9tape 6 / 6\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[17px] w-full")} data-node-id="18:3923"><PrototypeText text={"\n            R\u00E9capitulatif\n          "}/></p>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#16634b] text-[12px] w-[min-content]")} data-node-id="18:3924"><PrototypeText text={"\n          \u2713 Sauvegarde automatique \u00B7 Formulaire v1.2\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[20px] items-start not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[350px]")} data-node-id="18:3925" data-name="Formulaire mobile">
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[20px] w-full")} data-node-id="18:3926"><PrototypeText text={"\n            V\u00E9rifiez votre dossier\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3927">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2713 Salma El Amrani"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"salma.elamrani@example.ma"}/></p>
          </div>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3928"><PrototypeText text={"\n            \u2713 Master en management \u00B7 2012\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3929"><PrototypeText text={"\n            \u2713 Atlas Conseil \u00B7 12 ans d\u2019exp\u00E9rience\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3930"><PrototypeText text={"\n            \u2713 Financement employeur\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3931"><PrototypeText text={"\n            \u2713 4 pi\u00E8ces justificatives jointes\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#0c1a3a] text-[13px] w-full")} data-node-id="18:3932">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2611 Je certifie l\u2019exactitude des informations."}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Apr\u00E8s confirmation, mon dossier sera transmis \u00E0 la coordination."}/></p>
          </div>
        </div>
        <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[350px]" libelle="Confirmer et déposer"/>
        <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[350px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
        <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[350px]" libelle="← Étape précédente" style="Secondaire"/>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:3939"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[390px]")} data-node-id="18:3738" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:3739" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[16px] text-white")} data-node-id="18:3741" data-prototype-row=""><PrototypeText text={"\n          EMBA Companion\n        "}/></p>
      </div>
    </div>);
}
