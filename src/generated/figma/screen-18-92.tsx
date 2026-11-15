// Generated from Figma node 18:92. Do not edit; adapt shared prototype components.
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
export default function E01SeConnecter() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:92" data-name="E01 — Se connecter">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[80px] overflow-clip top-[144px] w-[1280px]")} data-node-id="18:93" data-name="Zone principale • Connexion" data-prototype-main="" data-main-left="80" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:224">{`EXECUTIVE MBA  /  ACCÈS AU PORTAIL`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:225"><PrototypeText text={"\n          Se connecter\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[64px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="18:1560" data-name="Accès Executive MBA" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[24px] items-start not-italic overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[600px]")} data-node-id="18:1561" data-name="Présentation institutionnelle">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] min-w-full relative shrink-0 text-[#d4ad4e] text-[12px] w-[min-content]")} data-node-id="18:1562"><PrototypeText text={"\n              FORMATION CONTINUE DIPL\u00D4MANTE\n            "}/></p>
            <div style={figmaStyle("font-['Inter:Bold'] font-bold leading-[0] min-w-full relative shrink-0 text-[44px] text-white w-[min-content]")} data-node-id="18:1563">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Candidature"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Executive MBA"}/></p>
            </div>
            <div style={figmaStyle("font-['Inter:Medium'] font-medium leading-[0] min-w-full relative shrink-0 text-[22px] text-white w-[min-content]")} data-node-id="18:1564">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Donnez une nouvelle dimension"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"\u00E0 votre parcours professionnel."}/></p>
            </div>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] min-w-full relative shrink-0 text-[#dde4ed] text-[16px] w-[min-content]")} data-node-id="18:1565"><PrototypeText text={"\n              Un programme dipl\u00F4mant de haut niveau destin\u00E9 aux cadres seniors qui souhaitent franchir un cap d\u00E9cisif dans leur carri\u00E8re.\n            "}/></p>
            <div style={figmaStyle("content-stretch flex flex-col font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] overflow-clip relative rounded-[8px] shrink-0 text-[15px] text-white w-[520px] whitespace-pre-wrap")} data-node-id="18:1566" data-name="Étapes de candidature">
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1567">{`01  Créez votre espace personnel`}</p>
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1568">{`02  Complétez et déposez votre dossier`}</p>
              <p style={figmaStyle("relative shrink-0 w-full")} data-node-id="18:1569">{`03  Suivez votre concours écrit et oral`}</p>
            </div>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] min-w-full relative shrink-0 text-[#d4ad4e] text-[12px] w-[min-content]")} data-node-id="18:1570">{`Groupe ISCAE · Excellence & engagement`}</p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[616px]")} data-node-id="18:1571" data-name="Formulaire d’accès">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1572"><PrototypeText text={"\n              Bienvenue dans votre espace\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:1573"><PrototypeText text={"\n              Acc\u00E9dez au suivi de votre dossier EMBA-014.\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[484px]"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[484px]" libelle="Mot de passe *" valeur="••••••••••••"/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[185px]" libelle="Se connecter"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[200px]" libelle="Mot de passe oublié ?" style="Secondaire"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[185px]" libelle="Créer un compte" style="Secondaire"/>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:218" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:219" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:221" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:222">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:223"><PrototypeText text={"\n          Portail de candidature\n        "}/></p>
      </div>
    </div>);
}
