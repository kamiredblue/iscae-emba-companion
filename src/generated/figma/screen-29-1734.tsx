// Generated from Figma node 29:1734. Do not edit; adapt shared prototype components.
"use client";
import { figmaStyle } from "@/lib/figma-style";
import { PrototypeField, PrototypeFieldScope, PrototypeText } from "@/components/prototype/fields";

const imgMarqueLogoOfficielIscae = "/figma/iscae-logo.png";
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
function MarqueLogoOfficielIscae({ className }: {
    className?: string;
}) {
    return (<div style={figmaStyle(className || "h-[72.8px] relative w-[112px]")} data-node-id="18:2" data-name="Marque / Logo officiel ISCAE">
      <img alt="" style={figmaStyle("absolute inset-0 max-w-none object-contain pointer-events-none size-full")} src={imgMarqueLogoOfficielIscae}/>
    </div>);
}
export default function E03BVerifierMaCandidature() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:1734" data-name="E03-B — Vérifier ma candidature">
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:1765" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:1766" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:1768" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:1769">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:1770"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[992px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="29:1771" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="29:1772"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1773" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1774" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1775" data-name="Assistant lien • formulaire" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="29:1776" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1777" data-name="Assistant lien • televersement" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1778" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1779" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1780" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="29:1781">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1782" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="29:1783"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
      <div style={figmaStyle("absolute border border-[#dde4ed] border-solid content-stretch flex flex-col items-start left-[292px] overflow-clip rounded-[12px] top-[120px] w-[1096px]")} data-node-id="42:2147" data-name="Assistant • verifier-pret" data-prototype-main="" data-main-left="292" data-main-top="120">
        <div style={figmaStyle("bg-white content-stretch flex gap-[20px] items-start p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="42:2148" data-name="En-tête de la conversation" data-prototype-row="">
          <div style={figmaStyle("content-stretch flex flex-col gap-[12px] items-start relative rounded-[8px] shrink-0 w-[776px]")} data-node-id="42:2149" data-name="Titre du chat">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[24px] w-[min-content]")} data-node-id="42:2150"><PrototypeText text={"\n              Assistant IA \u2014 Executive MBA\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="42:2151"><PrototypeText text={"\n              Salma El Amrani \u00B7 Dossier EMBA-014 \u00B7 Brouillon partag\u00E9\n            "}/></p>
            <div style={figmaStyle("content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-[776px]")} data-node-id="42:2594" data-name="Navigation dans tout l’historique" data-prototype-row="">
              <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#5a687d] text-[11px]")} data-node-id="42:2595" data-prototype-row=""><PrototypeText text={"\n                Historique d\u00E9filant \u00B7 remontez pour relire\n              "}/></p>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[140px]" libelle="Début du fil" style="Secondaire"/>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Dernier échange" style="Secondaire"/>
            </div>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[24px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[12px] text-right w-[260px]")} data-node-id="42:2152"><PrototypeText text={"\n            Conversation de candidature\n          "}/></p>
        </div>
        <div style={figmaStyle("bg-white h-[620px] overflow-x-clip overflow-y-auto relative shrink-0 w-[1096px]")} data-node-id="42:2153" data-name="Historique défilant">
          <div style={figmaStyle("absolute content-stretch flex flex-col gap-[16px] items-start left-[24px] rounded-[8px] top-[24px] w-[1048px]")} data-node-id="42:2154" data-name="Fil de discussion">
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2155" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2156" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="42:2157"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="42:2158"><PrototypeText text={"\n                  Quel est le dernier dipl\u00F4me que vous avez obtenu ?\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start justify-end relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2159" data-name="Candidat à droite" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[3px] shrink-0 w-[650px]")} data-node-id="42:2160" data-name="Message du candidat">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#d4ad4e] text-[11px] w-full")} data-node-id="42:2161"><PrototypeText text={"\n                  Vous\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[15px] text-white w-full")} data-node-id="42:2162"><PrototypeText text={"\n                  J\u2019ai obtenu un master en finance \u00E0 l\u2019Universit\u00E9 Atlas en 2024.\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2168" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2169" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold min-w-full relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:2170"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal min-w-full relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="42:2171"><PrototypeText text={"\n                  \u2713 Les informations confirm\u00E9es sont enregistr\u00E9es dans votre brouillon EMBA-014.\n                "}/></p>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2172" data-name="Diplôme" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2173"><PrototypeText text={"\n                    Dipl\u00F4me\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2174" data-prototype-row=""><PrototypeText text={"\n                    Master en management\n                  "} binding="degree"/></p>
                </div>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2175" data-name="Établissement" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2176"><PrototypeText text={"\n                    \u00C9tablissement\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2177" data-prototype-row=""><PrototypeText text={"\n                    Universit\u00E9 Hassan II\n                  "} binding="school"/></p>
                </div>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2178" data-name="Année d’obtention" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2179"><PrototypeText text={"\n                    Ann\u00E9e d\u2019obtention\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2180" data-prototype-row=""><PrototypeText text={"\n                    2012\n                  "} binding="year"/></p>
                </div>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2181" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2182" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="42:2183"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="42:2184"><PrototypeText text={"\n                  Quel poste occupez-vous actuellement ?\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start justify-end relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2194" data-name="Candidat à droite" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[3px] shrink-0 w-[650px]")} data-node-id="42:2195" data-name="Message du candidat">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#d4ad4e] text-[11px] w-full")} data-node-id="42:2196"><PrototypeText text={"\n                  Vous\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[15px] text-white w-full")} data-node-id="42:2197"><PrototypeText text={"\n                  Je suis directrice des op\u00E9rations chez Atlas Conseil et j\u2019ai 12 ans d\u2019exp\u00E9rience.\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start justify-end relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2198" data-name="Candidat à droite" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[3px] shrink-0 w-[650px]")} data-node-id="42:2199" data-name="Message du candidat">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#d4ad4e] text-[11px] w-full")} data-node-id="42:2200"><PrototypeText text={"\n                  Vous\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[15px] text-white w-full")} data-node-id="42:2201"><PrototypeText text={"\n                  Je souhaite v\u00E9rifier ma candidature.\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2202" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2203" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:2204"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal leading-[1.45] min-w-full relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="42:2205"><PrototypeText text={"\n                  Voici les informations enregistr\u00E9es dans votre candidature.\n                "}/></p>
                <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] min-w-full relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="42:2206">
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Salma El Amrani \u00B7 N\u00E9e le 08/04/1989 \u00B7 Casablanca"}/></p>
                  <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"salma.elamrani@example.ma \u00B7 +212 661 24 78 90"}/></p>
                </div>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start leading-[1.45] relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2207" data-name="Diplôme" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2208"><PrototypeText text={"\n                    Dipl\u00F4me\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2209" data-prototype-row=""><PrototypeText text={"\n                    Master en management\n                  "} binding="degree"/></p>
                </div>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start leading-[1.45] relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2210" data-name="Établissement" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2211"><PrototypeText text={"\n                    \u00C9tablissement\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2212" data-prototype-row=""><PrototypeText text={"\n                    Universit\u00E9 Hassan II\n                  "} binding="school"/></p>
                </div>
                <div style={figmaStyle("content-stretch flex gap-[16px] items-start leading-[1.45] relative rounded-[8px] shrink-0 w-[724px]")} data-node-id="42:2213" data-name="Année d’obtention" data-prototype-row="">
                  <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[13px] w-[180px]")} data-node-id="42:2214"><PrototypeText text={"\n                    Ann\u00E9e d\u2019obtention\n                  "}/></p>
                  <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a] text-[15px]")} data-node-id="42:2215" data-prototype-row=""><PrototypeText text={"\n                    2012\n                  "} binding="year"/></p>
                </div>
                <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] min-w-full relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="42:2216">
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Poste : Directrice des op\u00E9rations \u00B7 Atlas Conseil"}/></p>
                  <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Exp\u00E9rience : 12 ans \u00B7 Financement : employeur"}/></p>
                </div>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2217" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2218" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="42:2219"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="42:2220">
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Pi\u00E8ces rattach\u00E9es au m\u00EAme dossier :"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2713 CIN_Salma.pdf"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2713 CV_Salma.pdf"}/></p>
                  <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"\u2713 Attestation_Salma.pdf"}/></p>
                </div>
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="42:2221"><PrototypeText text={"\n                  Dipl\u00F4me sup\u00E9rieur\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Medium'] font-medium leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="42:2222"><PrototypeText text={"\n                  ! Dipl\u00F4me manquant\n                "} binding="diplomaStatus"/></p>
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="42:2223"><PrototypeText text={"\n                  Validation du parcours\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Medium'] font-medium leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="42:2224"><PrototypeText text={"\n                  \u00C0 confirmer\n                "} binding="academicStatus"/></p>
                <p style={figmaStyle("font-['Inter:Medium'] font-medium leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="42:2225"><PrototypeText text={"\n                  \u00C0 confirmer\n                "} binding="experienceStatus"/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:2226" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:2227" data-name="Message de l’assistant">
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:2228"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="42:2229"><PrototypeText text={"\n                  V\u00E9rifiez une derni\u00E8re fois vos champs et vos pi\u00E8ces. Le d\u00E9p\u00F4t n\u00E9cessite votre confirmation explicite.\n                "}/></p>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Compléter les pièces" style="Secondaire"/>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[193px]" libelle="Modifier mon brouillon" style="Secondaire"/>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[208px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
                <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Confirmer le dépôt"/>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[215.5px]" libelle="Reprendre la conversation" style="Secondaire"/>
              </div>
            </div>
          </div>
        </div>
        <div style={figmaStyle("bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[10px] items-start p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="42:2230" data-name="Saisie fixe en bas du chat">
          <div style={figmaStyle("content-stretch flex gap-[16px] items-center relative rounded-[8px] shrink-0 w-[1056px]")} data-node-id="42:2231" data-name="Message et envoi" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[870px]" libelle="Écrivez votre message…" valeur="Je confirme le dépôt de ma candidature."/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Envoyer"/>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:2239"><PrototypeText text={"\n            Donn\u00E9es de d\u00E9monstration \u00B7 Messages pr\u00E9remplis et r\u00E9ponses IA simul\u00E9es. Rien n\u2019est enregistr\u00E9 sans confirmation.\n          "}/></p>
        </div>
      </div>
    </div>);
}
