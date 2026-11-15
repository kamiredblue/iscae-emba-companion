// Generated from Figma node 18:208. Do not edit; adapt shared prototype components.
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
export default function E03MobileDepotConfirme() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:208" data-name="E03 — Mobile • Dépôt confirmé">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[20px] overflow-clip top-[112px] w-[350px]")} data-node-id="18:209" data-name="Zone principale • Mobile dépôt" data-prototype-main="" data-main-left="20" data-main-top="112">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1504"><PrototypeText text={"\n          D\u00E9p\u00F4t confirm\u00E9\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-[#e6f4ed] content-stretch flex flex-col gap-[20px] items-start not-italic overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[350px]")} data-node-id="18:3831" data-name="Confirmation">
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[25px] w-full")} data-node-id="18:3832"><PrototypeText text={"\n            \u2713 Dossier d\u00E9pos\u00E9\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Medium'] font-medium leading-[0] relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:3833">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"EMBA-014 \u00B7 Salma El Amrani"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"14 janvier 2027 \u00E0 10:42"}/></p>
          </div>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] relative shrink-0 text-[#5a687d] text-[15px] w-full")} data-node-id="18:3834"><PrototypeText text={"\n            Votre candidature a \u00E9t\u00E9 transmise \u00E0 la coordination. Vos r\u00E9ponses et pi\u00E8ces sont d\u00E9sormais en lecture seule.\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:3835">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Statut : Soumis"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Formulaire v1.2 \u00B7 4 pi\u00E8ces re\u00E7ues"}/></p>
          </div>
        </div>
        <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[350px]" libelle="Voir le suivi du dossier"/>
        <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[350px]" libelle="Retour aux parcours" style="Secondaire"/>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:3840"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[390px]")} data-node-id="18:1500" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1501" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[16px] text-white")} data-node-id="18:1503" data-prototype-row=""><PrototypeText text={"\n          EMBA Companion\n        "}/></p>
      </div>
    </div>);
}
