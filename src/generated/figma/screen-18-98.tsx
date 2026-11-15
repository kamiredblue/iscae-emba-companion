// Generated from Figma node 18:98. Do not edit; adapt shared prototype components.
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
export default function E01LienDeReinitialisationEnvoye() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:98" data-name="E01 — Lien de réinitialisation envoyé">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[80px] overflow-clip top-[144px] w-[1280px]")} data-node-id="18:99" data-name="Zone principale • Lien envoyé" data-prototype-main="" data-main-left="80" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:248">{`EXECUTIVE MBA  /  ACCÈS AU PORTAIL`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:249"><PrototypeText text={"\n          Lien de r\u00E9initialisation envoy\u00E9\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[64px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="18:1645" data-name="Accès Executive MBA" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[24px] items-start not-italic overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[600px]")} data-node-id="18:1646" data-name="Présentation institutionnelle">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] min-w-full relative shrink-0 text-[#d4ad4e] text-[12px] w-[min-content]")} data-node-id="18:1647"><PrototypeText text={"\n              FORMATION CONTINUE DIPL\u00D4MANTE\n            "}/></p>
            <div style={figmaStyle("font-['Inter:Bold'] font-bold leading-[0] min-w-full relative shrink-0 text-[44px] text-white w-[min-content]")} data-node-id="18:1648">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Candidature"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Executive MBA"}/></p>
            </div>
            <div style={figmaStyle("font-['Inter:Medium'] font-medium leading-[0] min-w-full relative shrink-0 text-[22px] text-white w-[min-content]")} data-node-id="18:1649">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Donnez une nouvelle dimension"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"\u00E0 votre parcours professionnel."}/></p>
            </div>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] min-w-full relative shrink-0 text-[#dde4ed] text-[16px] w-[min-content]")} data-node-id="18:1650"><PrototypeText text={"\n              Un programme dipl\u00F4mant de haut niveau destin\u00E9 aux cadres seniors qui souhaitent franchir un cap d\u00E9cisif dans leur carri\u00E8re.\n            "}/></p>
            <div style={figmaStyle("content-stretch flex flex-col font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] overflow-clip relative rounded-[8px] shrink-0 text-[15px] text-white w-[520px] whitespace-pre-wrap")} data-node-id="18:1651" data-name="Étapes de candidature">
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1652">{`01  Créez votre espace personnel`}</p>
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1653">{`02  Complétez et déposez votre dossier`}</p>
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1654">{`03  Suivez votre concours écrit et oral`}</p>
            </div>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] min-w-full relative shrink-0 text-[#d4ad4e] text-[12px] w-[min-content]")} data-node-id="18:1655">{`Groupe ISCAE · Excellence & engagement`}</p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[616px]")} data-node-id="18:1656" data-name="Formulaire d’accès">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1657"><PrototypeText text={"\n              Consultez votre messagerie\n            "}/></p>
            <div style={figmaStyle("[word-break:break-word] bg-[#e6f4ed] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:1658" data-name="Information • ✓ Lien envoyé">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:1659"><PrototypeText text={"\n                \u2713 Lien envoy\u00E9\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1660"><PrototypeText text={"\n                Si un compte existe pour salma.elamrani@example.ma, un lien de r\u00E9initialisation lui sera envoy\u00E9.\n              "}/></p>
            </div>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:1661"><PrototypeText text={"\n              Le lien est valable 30 minutes. Pensez \u00E0 v\u00E9rifier vos courriers ind\u00E9sirables.\n            "}/></p>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[200px]" libelle="Retour à la connexion"/>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:242" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:243" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:245" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:246">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:247"><PrototypeText text={"\n          Portail de candidature\n        "}/></p>
      </div>
    </div>);
}
