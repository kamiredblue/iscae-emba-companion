// Generated from Figma node 18:88. Do not edit; adapt shared prototype components.
"use client";
import { figmaStyle } from "@/lib/figma-style";
import { PrototypeField, PrototypeFieldScope, PrototypeText } from "@/components/prototype/fields";

const imgMarqueLogoOfficielIscae = "/figma/iscae-logo.png";
type BoutonProps = {
    className?: string;
    libelle?: string;
    style?: "Doré";
};
function Bouton({ className, libelle = "Continuer →", style = "Doré" }: BoutonProps) {
    return (<button style={figmaStyle(className || "bg-[#d4ad4e] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] w-[109px]")} data-node-id="18:10" type="button" data-demo-action="" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] whitespace-nowrap")} data-node-id="18:11">
        {libelle}
      </p>
    </button>);
}
function MarqueLogoOfficielIscae({ className }: {
    className?: string;
}) {
    return (<div style={figmaStyle(className || "h-[72.8px] relative w-[112px]")} data-node-id="18:2" data-name="Marque / Logo officiel ISCAE">
      <img alt="" style={figmaStyle("absolute inset-0 max-w-none object-contain pointer-events-none size-full")} src={imgMarqueLogoOfficielIscae}/>
    </div>);
}
export default function Component00IscaeEmbaCompanion() {
    return (<div style={figmaStyle("bg-[#0c1a3a] relative size-full")} data-node-id="18:88" data-name="00 — ISCAE EMBA Companion">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[80px] overflow-clip top-[80px] w-[1280px]")} data-node-id="18:89" data-name="Zone principale • Couverture" data-prototype-main="" data-main-left="80" data-main-top="80">
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative shrink-0 w-[332px]")} data-node-id="18:1505" data-name="Signature ISCAE" data-prototype-row="">
          <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[16px] relative shrink-0 w-[160px]")} data-node-id="18:1506" data-name="Logo sur fond blanc">
            <MarqueLogoOfficielIscae className="h-[83.2px] relative shrink-0 w-[128px]"/>
          </div>
          <div style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[0] min-w-px not-italic relative text-[18px] text-white")} data-node-id="18:1508" data-prototype-row="">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"GROUPE ISCAE"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"EXECUTIVE MBA"}/></p>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[12px] w-[min-content]")} data-node-id="18:1509"><PrototypeText text={"\n          CANDIDATURE \u2022 CONCOURS \u00C9CRIT ET ORAL\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[0] min-w-full not-italic relative shrink-0 text-[72px] text-white w-[min-content]")} data-node-id="18:1510">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"ISCAE EMBA"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Companion"}/></p>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[26px] w-[min-content]")} data-node-id="18:1511"><PrototypeText text={"\n          Un dossier. Chaque \u00E9tape. Une continuit\u00E9.\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[16px] w-[min-content]")} data-node-id="18:1512">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Prototype haute fid\u00E9lit\u00E9 \u00B7 Fran\u00E7ais \u00B7 Ordinateur 1440 px et mobile 390 px"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Donn\u00E9es de d\u00E9monstration : Salma El Amrani \u00B7 EMBA-014 \u00B7 Session 2027"}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative shrink-0 w-[1278px]")} data-node-id="18:1513" data-name="Trois parcours cliquables" data-prototype-row="">
          <div style={figmaStyle("bg-[#172746] content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[410px]")} data-node-id="18:1514" data-name="Parcours 1">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[14px] w-[min-content]")} data-node-id="18:1515"><PrototypeText text={"\n              01\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[22px] text-white w-[min-content]")} data-node-id="18:1516"><PrototypeText text={"\n              Candidater\n            "}/></p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[14px] w-[min-content]")} data-node-id="18:1517">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Cr\u00E9er un brouillon, ajouter une pi\u00E8ce"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"et d\u00E9poser le dossier."}/></p>
            </div>
            <Bouton className="bg-[#d4ad4e] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[184px]" libelle="Démarrer le parcours →"/>
          </div>
          <div style={figmaStyle("bg-[#172746] content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[410px]")} data-node-id="18:1520" data-name="Parcours 2">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[14px] w-[min-content]")} data-node-id="18:1521"><PrototypeText text={"\n              02\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[22px] text-white w-[min-content]")} data-node-id="18:1522">{`Instruire & convoquer`}</p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[14px] w-[min-content]")} data-node-id="18:1523">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Demander un compl\u00E9ment, v\u00E9rifier,"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"affecter et envoyer la convocation."}/></p>
            </div>
            <Bouton className="bg-[#d4ad4e] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[184px]" libelle="Démarrer le parcours →"/>
          </div>
          <div style={figmaStyle("bg-[#172746] content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[410px]")} data-node-id="18:1526" data-name="Parcours 3">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[14px] w-[min-content]")} data-node-id="18:1527"><PrototypeText text={"\n              03\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[22px] text-white w-[min-content]")} data-node-id="18:1528">{`Évaluer & consulter`}</p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[14px] w-[min-content]")} data-node-id="18:1529">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Saisir et verrouiller les notes,"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"puis exporter les r\u00E9sultats."}/></p>
            </div>
            <Bouton className="bg-[#d4ad4e] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[184px]" libelle="Démarrer le parcours →"/>
          </div>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative shrink-0 w-[299px]")} data-node-id="18:1532" data-name="Autres espaces" data-prototype-row="">
          <Bouton className="bg-[#d4ad4e] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[141px]" libelle="Administration →"/>
          <Bouton className="bg-[#d4ad4e] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[142px]" libelle="Version mobile →"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[min-content]")} data-node-id="18:1537">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"P\u00E9rim\u00E8tre : candidatures et r\u00E9sultats des \u00E9preuves \u00E9crites et orales. Aucune d\u00E9cision d\u2019admission simul\u00E9e."}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Les r\u00E8gles de calcul officielles restent \u00E0 configurer ; les notes illustrent uniquement la d\u00E9monstration."}/></p>
        </div>
      </div>
    </div>);
}
