// Generated from Figma node 18:202. Do not edit; adapt shared prototype components.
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
    style?: "Principal";
};
function Bouton({ className, libelle = "Continuer →", style = "Principal" }: BoutonProps) {
    return (<button style={figmaStyle(className || "bg-[#0c1a3a] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] w-[109px]")} data-node-id="18:6" type="button" data-demo-action="" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[14px] text-white whitespace-nowrap")} data-node-id="18:7">
        {libelle}
      </p>
    </button>);
}
type BadgeProps = {
    className?: string;
    libelle?: string;
    statut?: "Brouillon";
};
function Badge({ className, libelle = "○ Brouillon", statut = "Brouillon" }: BadgeProps) {
    return (<div style={figmaStyle(className || "bg-[#edf1f6] content-stretch flex items-start p-[8px] relative rounded-[6px] w-[81px]")} data-node-id="18:30" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#0c1a3a] text-[12px]")} data-node-id="18:31" data-prototype-row="">
        {libelle}
      </p>
    </div>);
}
export default function E02MobileTableauDeBord() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:202" data-name="E02 — Mobile • Tableau de bord">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[20px] overflow-clip top-[112px] w-[350px]")} data-node-id="18:203" data-name="Zone principale • Mobile tableau" data-prototype-main="" data-main-left="20" data-main-top="112">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1489"><PrototypeText text={"\n          Tableau de bord\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[24px] w-[min-content]")} data-node-id="18:3762"><PrototypeText text={"\n          Bonjour Salma,\n        "}/></p>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[350px]")} data-node-id="18:3763" data-name="Mon dossier">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="18:3764"><PrototypeText text={"\n            EMBA-014 \u00B7 Session 2027\n          "}/></p>
          <div style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[0] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[23px] w-[min-content]")} data-node-id="18:3765">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Executive MBA"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Casablanca"}/></p>
          </div>
          <Badge className="bg-[#edf1f6] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[160px]"/>
          <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="18:3768">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Formulaire v1.2"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"\u2713 Brouillon sauvegard\u00E9 \u00E0 10:24"}/></p>
          </div>
        </div>
        <div style={figmaStyle("bg-[#fcf5e4] content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[350px]")} data-node-id="18:3769" data-name="Prochaine action">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[18px] w-[min-content]")} data-node-id="18:3770"><PrototypeText text={"\n            Compl\u00E9tez votre candidature\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:3771"><PrototypeText text={"\n            Votre brouillon est conserv\u00E9. Reprenez votre dossier pour ajouter les informations et pi\u00E8ces manquantes.\n          "}/></p>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[310px]" libelle="Reprendre mon dossier"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[12px] items-start not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[350px]")} data-node-id="18:3774" data-name="Messages et convocations">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[18px] w-full")} data-node-id="18:3775">{`Messages & convocations`}</p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3776">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Aucune demande de compl\u00E9ment."}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Aucune convocation pour le moment."}/></p>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:3777"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[390px]")} data-node-id="18:1485" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1486" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[16px] text-white")} data-node-id="18:1488" data-prototype-row=""><PrototypeText text={"\n          EMBA Companion\n        "}/></p>
      </div>
    </div>);
}
