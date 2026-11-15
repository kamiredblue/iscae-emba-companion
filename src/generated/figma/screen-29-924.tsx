// Generated from Figma node 29:924. Do not edit; adapt shared prototype components.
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
export default function E01APiecesEtSourceDeLaCampagne() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:924" data-name="E01-A — Pièces et source de la campagne">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[80px] overflow-clip top-[144px] w-[1280px]")} data-node-id="29:925" data-name="Assistant • public-reponse" data-prototype-main="" data-main-left="80" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="29:2007"><PrototypeText text={"\n          EXECUTIVE MBA / QUESTIONS AVANT CONNEXION\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="29:2008"><PrototypeText text={"\n          L\u2019assistant r\u00E9pond \u00E0 vos questions\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1280px]")} data-node-id="29:2009" data-name="Questions générales" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[800px]")} data-node-id="29:2010" data-name="Conversation publique">
            <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] w-[744px]")} data-node-id="29:2011" data-name="Assistant ISCAE — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[11px] w-full")} data-node-id="29:2012"><PrototypeText text={"\n                Assistant ISCAE\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[15px] w-full")} data-node-id="29:2013"><PrototypeText text={"\n                Bonjour ! Je peux r\u00E9pondre aux questions g\u00E9n\u00E9rales sur la campagne de d\u00E9monstration. La collecte de vos informations personnelles commence uniquement apr\u00E8s connexion.\n              "}/></p>
            </div>
            <div style={figmaStyle("[word-break:break-word] bg-[#eef2f8] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 w-[744px]")} data-node-id="29:2014" data-name="Vous — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="29:2015"><PrototypeText text={"\n                Vous\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="29:2016"><PrototypeText text={"\n                Quelles pi\u00E8ces dois-je joindre ?\n              "}/></p>
            </div>
            <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] w-[744px]")} data-node-id="29:2017" data-name="Assistant ISCAE — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[11px] w-full")} data-node-id="29:2018"><PrototypeText text={"\n                Assistant ISCAE\n              "}/></p>
              <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[15px] w-full whitespace-pre-wrap")} data-node-id="29:2019">
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Pour la campagne de d\u00E9monstration, pr\u00E9parez :"}/></p>
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Une pi\u00E8ce d\u2019identit\u00E9"}/></p>
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Votre curriculum vit\u00E6"}/></p>
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Votre dipl\u00F4me de l\u2019enseignement sup\u00E9rieur"}/></p>
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2022 Une attestation d\u2019emploi"}/></p>
                <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u200B"}/></p>
                <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Formats autoris\u00E9s : PDF, JPG ou PNG. Taille maximale : 5 Mo par document."}/></p>
              </div>
            </div>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2020"><PrototypeText text={"\n              Source : configuration de la campagne de d\u00E9monstration 2027 \u00B7 Formulaire v1.2 \u00B7 Rubrique \u00AB Pi\u00E8ces justificatives \u00BB.\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[744px]" libelle="Votre question" valeur="Quelles pièces dois-je joindre ?"/>
            <Bouton className="bg-[#0c1a3a] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[170px]" libelle="Envoyer"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[242.8px]" libelle="Autre question : tarif futur" style="Secondaire"/>
          </div>
          <div style={figmaStyle("bg-[#fcf5e4] content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[456px]")} data-node-id="29:2029" data-name="Passer à la candidature">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[23px] w-[min-content]")} data-node-id="29:2030"><PrototypeText text={"\n              Pr\u00EAt \u00E0 candidater ?\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="29:2031"><PrototypeText text={"\n              Connectez-vous pour retrouver votre dossier et enregistrer des informations avec l\u2019assistant.\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="29:2032"><PrototypeText text={"\n              Aucune information de candidature n\u2019est extraite ni enregistr\u00E9e dans cet espace public.\n            "}/></p>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[408px]" libelle="Se connecter et continuer"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[408px]" libelle="Retour à l’accueil" style="Secondaire"/>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:948" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:949" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:951" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:952">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:953"><PrototypeText text={"\n          Portail de candidature\n        "}/></p>
      </div>
    </div>);
}
