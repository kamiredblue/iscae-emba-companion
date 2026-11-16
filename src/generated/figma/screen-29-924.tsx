// Generated from Figma node 29:924. Do not edit; adapt shared prototype components.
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
export default function E01APiecesEtSourceDeLaCampagne() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:924" data-name="E01-A — Pièces et source de la campagne">
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:948" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:949" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:951" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:952">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:953"><PrototypeText text={"\n          Portail de candidature\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute border border-[#dde4ed] border-solid content-stretch flex flex-col items-start left-[80px] overflow-clip rounded-[12px] top-[120px] w-[1280px]")} data-node-id="42:1093" data-name="Assistant • public-reponse" data-prototype-main="" data-main-left="80" data-main-top="120">
        <div style={figmaStyle("bg-white content-stretch flex gap-[20px] items-center p-[20px] relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="42:1094" data-name="En-tête de la conversation" data-prototype-row="">
          <div style={figmaStyle("content-stretch flex flex-col gap-[12px] items-start relative rounded-[8px] shrink-0 w-[960px]")} data-node-id="42:1095" data-name="Titre du chat">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[24px] w-[min-content]")} data-node-id="42:1096"><PrototypeText text={"\n              Assistant IA \u2014 Executive MBA\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="42:1097"><PrototypeText text={"\n              Questions g\u00E9n\u00E9rales \u00B7 La collecte commence apr\u00E8s connexion\n            "}/></p>
            <div style={figmaStyle("content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-[960px]")} data-node-id="42:2466" data-name="Navigation dans tout l’historique" data-prototype-row="">
              <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#5a687d] text-[11px]")} data-node-id="42:2467" data-prototype-row=""><PrototypeText text={"\n                Historique d\u00E9filant \u00B7 remontez pour relire\n              "}/></p>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[140px]" libelle="Début du fil" style="Secondaire"/>
              <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Dernier échange" style="Secondaire"/>
            </div>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[24px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[12px] text-right w-[260px]")} data-node-id="42:1098"><PrototypeText text={"\n            Acc\u00E8s public\n          "}/></p>
        </div>
        <div style={figmaStyle("bg-white h-[620px] overflow-x-clip overflow-y-auto relative shrink-0 w-[1280px]")} data-node-id="42:1099" data-name="Historique défilant">
          <div style={figmaStyle("absolute content-stretch flex flex-col gap-[16px] items-start left-[24px] rounded-[8px] top-[24px] w-[1232px]")} data-node-id="42:1100" data-name="Fil de discussion">
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1232px]")} data-node-id="42:1101" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:1102" data-name="Message de l’assistant">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="42:1103"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="42:1104"><PrototypeText text={"\n                  Bonjour ! Je peux r\u00E9pondre \u00E0 vos questions sur la candidature. Pour recueillir vos informations et compl\u00E9ter votre dossier, je vous demanderai de vous connecter.\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start justify-end relative rounded-[8px] shrink-0 w-[1232px]")} data-node-id="42:1105" data-name="Candidat à droite" data-prototype-row="">
              <div style={figmaStyle("[word-break:break-word] bg-[#0c1a3a] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[3px] shrink-0 w-[650px]")} data-node-id="42:1106" data-name="Message du candidat">
                <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#d4ad4e] text-[11px] w-full")} data-node-id="42:1107"><PrototypeText text={"\n                  Vous\n                "}/></p>
                <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[15px] text-white w-full")} data-node-id="42:1108"><PrototypeText text={"\n                  Quelles pi\u00E8ces dois-je joindre ?\n                "}/></p>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1232px]")} data-node-id="42:1109" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:1110" data-name="Message de l’assistant">
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:1111"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content] whitespace-pre-wrap")} data-node-id="42:1112">
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Pour la campagne de d\u00E9monstration, pr\u00E9parez :"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Une pi\u00E8ce d\u2019identit\u00E9"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Votre curriculum vit\u00E6"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Votre dipl\u00F4me de l\u2019enseignement sup\u00E9rieur"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Une attestation d\u2019emploi"}/></p>
                  <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u200B"}/></p>
                  <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Formats autoris\u00E9s : PDF, JPG ou PNG \u00B7 5 Mo par document."}/></p>
                </div>
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="42:1113"><PrototypeText text={"\n                  Source : campagne de d\u00E9monstration 2027 \u00B7 Formulaire v1.2 \u00B7 Configuration des pi\u00E8ces justificatives.\n                "}/></p>
                <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[408px]" libelle="Se connecter pour candidater"/>
              </div>
            </div>
            <div style={figmaStyle("content-stretch flex items-start relative rounded-[8px] shrink-0 w-[1232px]")} data-node-id="42:1114" data-name="Assistant à gauche" data-prototype-row="">
              <div style={figmaStyle("bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start p-[18px] relative rounded-bl-[12px] rounded-br-[12px] rounded-tl-[3px] rounded-tr-[12px] shrink-0 w-[760px]")} data-node-id="42:1115" data-name="Message de l’assistant">
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:1116"><PrototypeText text={"\n                  Assistant ISCAE\n                "}/></p>
                <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="42:1117"><PrototypeText text={"\n                  Une autre question ?\n                "}/></p>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[339px]" libelle="Demander le tarif de la prochaine campagne" style="Secondaire"/>
                <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[408px]" libelle="Retour à l’accueil" style="Secondaire"/>
              </div>
            </div>
          </div>
        </div>
        <div style={figmaStyle("bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[10px] items-start p-[20px] relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="42:1118" data-name="Saisie fixe en bas du chat">
          <div style={figmaStyle("content-stretch flex gap-[16px] items-center relative rounded-[8px] shrink-0 w-[1240px]")} data-node-id="42:1119" data-name="Message et envoi" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[1054px]" libelle="Écrivez votre message…" valeur="Je souhaite commencer ma candidature."/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Envoyer"/>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="42:1127"><PrototypeText text={"\n            Donn\u00E9es de d\u00E9monstration \u00B7 Messages pr\u00E9remplis et r\u00E9ponses IA simul\u00E9es. Rien n\u2019est enregistr\u00E9 sans confirmation.\n          "}/></p>
        </div>
      </div>
    </div>);
}
