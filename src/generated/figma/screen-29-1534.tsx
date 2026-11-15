// Generated from Figma node 29:1534. Do not edit; adapt shared prototype components.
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
type TeleversementProps = {
    className?: string;
    detail?: string;
    etat?: "Vide";
    titre?: string;
};
function Televersement({ className, detail = "PDF, JPG ou PNG · 5 Mo maximum", etat = "Vide", titre = "↑ Ajouter un document" }: TeleversementProps) {
    return (<div style={figmaStyle(className || "[word-break:break-word] bg-[#f5f7fa] border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[20px] relative rounded-[6px] w-[380px]")} data-node-id="18:58">
      <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="18:59">
        {titre}
      </p>
      <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:60">
        {detail}
      </p>
    </div>);
}
export default function E03AAjouterLesPiecesJustificatives() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:1534" data-name="E03-A — Ajouter les pièces justificatives">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="29:1535" data-name="Assistant • televersement" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="29:2542"><PrototypeText text={"\n          EXECUTIVE MBA / ESPACE CANDIDAT\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="29:2543"><PrototypeText text={"\n          Candidature avec l\u2019assistant\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2544"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 EMBA-014 \u00B7 Un seul dossier partag\u00E9 avec le formulaire classique\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="29:2545" data-name="Conversation et dossier" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[712px]")} data-node-id="29:2546" data-name="Conversation avec l’assistant">
            <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 w-[664px]")} data-node-id="29:2547" data-name="Assistant ISCAE — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="29:2548"><PrototypeText text={"\n                Assistant ISCAE\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="29:2549"><PrototypeText text={"\n                Votre identit\u00E9, vos coordonn\u00E9es et vos autres renseignements sont conserv\u00E9s dans le m\u00EAme brouillon. Il reste \u00E0 v\u00E9rifier vos pi\u00E8ces justificatives.\n              "}/></p>
            </div>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="29:2550"><PrototypeText text={"\n              PI\u00C8CES D\u00C9J\u00C0 PR\u00C9SENTES\n            "}/></p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="29:2551">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2713 CIN_Salma.pdf \u00B7 0,8 Mo"}/></p>
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u2713 CV_Salma.pdf \u00B7 0,6 Mo"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"\u2713 Attestation_Salma.pdf \u00B7 1,1 Mo"}/></p>
            </div>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[16px] w-[min-content]")} data-node-id="29:2552"><PrototypeText text={"\n              Dipl\u00F4me de l\u2019enseignement sup\u00E9rieur *\n            "}/></p>
            <Televersement className="[word-break:break-word] bg-[#f5f7fa] border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[20px] relative rounded-[6px] shrink-0 w-[664px]" titre="↑ Ajouter le diplôme"/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Choisir un fichier"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[215.5px]" libelle="Revenir à la conversation" style="Secondaire"/>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2560"><PrototypeText text={"\n              Le t\u00E9l\u00E9versement est simul\u00E9 et r\u00E9utilise le composant du formulaire classique.\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[360px]")} data-node-id="29:2561" data-name="Mon dossier — Valeurs enregistrées">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[21px] w-[min-content]")} data-node-id="29:2562"><PrototypeText text={"\n              Mon dossier\n            "}/></p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2563">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"EMBA-014 \u00B7 Salma El Amrani"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Session 2027 \u00B7 Formulaire v1.2"}/></p>
            </div>
            <Badge className="bg-[#edf1f6] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[160px]"/>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2566"><PrototypeText text={"\n              Dipl\u00F4me\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2567"><PrototypeText text={"\n              Master en management\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2568"><PrototypeText text={"\n              \u00C9tablissement\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2569"><PrototypeText text={"\n              Universit\u00E9 Hassan II\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2570"><PrototypeText text={"\n              Ann\u00E9e d\u2019obtention\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2571"><PrototypeText text={"\n              2012\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[13px] w-[min-content]")} data-node-id="29:2572"><PrototypeText text={"\n              Suivi des rubriques\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2573"><PrototypeText text={"\n              \u00C0 confirmer\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2574"><PrototypeText text={"\n              \u00C0 confirmer\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2575"><PrototypeText text={"\n              ! Dipl\u00F4me manquant\n            "}/></p>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Ouvrir le formulaire" style="Secondaire"/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Vérifier ma candidature"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:1565" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:1566" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:1568" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:1569">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:1570"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[957px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="29:1571" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="29:1572"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1573" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1574" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1575" data-name="Assistant lien • formulaire" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="29:1576" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1577" data-name="Assistant lien • televersement" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1578" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1579" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1580" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="29:1581">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1582" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="29:1583"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
