// Generated from Figma node 29:1034. Do not edit; adapt shared prototype components.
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
export default function E03ACandidatureAvecLassistant() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:1034" data-name="E03-A — Candidature avec l’assistant">
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:1065" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:1066" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:1068" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:1069">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:1070"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[992px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="29:1071" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="29:1072"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1073" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1074" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1075" data-name="Assistant lien • formulaire" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="29:1076" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1077" data-name="Assistant lien • televersement" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1078" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1079" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1080" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="29:1081">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1082" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="29:1083"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
      <div style={figmaStyle("absolute border border-[#dde4ed] border-solid content-stretch flex flex-col items-start left-[292px] overflow-clip rounded-[12px] top-[120px] w-[1096px]")} data-node-id="42:1165" data-name="Assistant • debut" data-prototype-main="" data-main-left="292" data-main-top="120">
        <div style={figmaStyle("bg-white content-stretch flex gap-[20px] items-center p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="42:1166" data-name="En-tête de la conversation" data-prototype-row="">
          <div style={figmaStyle("content-stretch flex flex-col gap-[12px] items-start relative rounded-[8px] shrink-0 w-[776px]")} data-node-id="42:1167" data-name="Titre du chat">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[24px] w-[min-content]")} data-node-id="42:1168"><PrototypeText text={"\n              Assistant IA \u2014 Executive MBA\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="42:1169"><PrototypeText text={"\n              Salma El Amrani \u00B7 Dossier EMBA-014 \u00B7 Brouillon partag\u00E9\n            "}/></p>
            <div style={figmaStyle("content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-[776px]")} data-node-id="42:2482" data-name="Navigation dans tout l’historique" data-prototype-row="">
              <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#5a687d] text-[11px]")} data-node-id="42:2483" data-prototype-row=""><PrototypeText text={"\n                Historique d\u00E9filant \u00B7 remontez pour relire\n              "}/></p>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[140px]" libelle="Début du fil" style="Secondaire"/>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Dernier échange" style="Secondaire"/>
            </div>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[24px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[12px] text-right w-[260px]")} data-node-id="42:1170"><PrototypeText text={"\n            Conversation de candidature\n          "}/></p>
        </div>
        <div style={figmaStyle("bg-white h-[620px] overflow-x-clip overflow-y-auto relative shrink-0 w-[1096px]")} data-node-id="42:1171" data-name="Historique défilant">
          <div style={figmaStyle("absolute content-stretch flex flex-col gap-[16px] items-start left-[24px] rounded-[8px] top-[24px] w-[1048px]")} data-node-id="42:1172" data-name="Fil de discussion">
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:1173" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:1174" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="42:1175"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#0c1a3a] text-[15px] w-full whitespace-pre-wrap")} data-node-id="42:1176">
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Bonjour Salma. Je vous accompagne pour compl\u00E9ter votre dossier EMBA-014, une question \u00E0 la fois."}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u200B"}/></p>
                  <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Quel est le dernier dipl\u00F4me que vous avez obtenu ?"}/></p>
                </div>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="42:1177" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:1178" data-name="Message de l’assistant">
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:1179"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="42:1180"><PrototypeText text={"\n                  \u00C9crivez librement : je vous proposerai les champs \u00E0 enregistrer avant toute modification de votre brouillon.\n                "}/></p>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[250.4px]" libelle="Essayer une réponse incomplète" style="Secondaire"/>
              </div>
            </div>
          </div>
        </div>
        <div style={figmaStyle("bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[10px] items-start p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="42:1181" data-name="Saisie fixe en bas du chat">
          <div style={figmaStyle("content-stretch flex gap-[16px] items-center relative rounded-[8px] shrink-0 w-[1056px]")} data-node-id="42:1182" data-name="Message et envoi" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[870px]" libelle="Écrivez votre message…" valeur="J’ai obtenu un master en finance à l’Université Atlas en 2024."/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Envoyer"/>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:1190"><PrototypeText text={"\n            Donn\u00E9es de d\u00E9monstration \u00B7 Messages pr\u00E9remplis et r\u00E9ponses IA simul\u00E9es. Rien n\u2019est enregistr\u00E9 sans confirmation.\n          "}/></p>
        </div>
      </div>
    </div>);
}
