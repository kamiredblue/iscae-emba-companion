// Generated from Figma node 29:1434. Do not edit; adapt shared prototype components.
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
export default function E03AReprendreLaConversation() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="29:1434" data-name="E03-A — Reprendre la conversation">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[20px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="29:1435" data-name="Assistant • reprise" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="29:2454"><PrototypeText text={"\n          EXECUTIVE MBA / ESPACE CANDIDAT\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="29:2455"><PrototypeText text={"\n          Candidature avec l\u2019assistant\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2456"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 EMBA-014 \u00B7 Un seul dossier partag\u00E9 avec le formulaire classique\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="29:2457" data-name="Conversation et dossier" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[712px]")} data-node-id="29:2458" data-name="Conversation avec l’assistant">
            <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 w-[664px]")} data-node-id="29:2459" data-name="Assistant ISCAE — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="29:2460"><PrototypeText text={"\n                Assistant ISCAE\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="29:2461"><PrototypeText text={"\n                \u2713 Votre parcours acad\u00E9mique a \u00E9t\u00E9 enregistr\u00E9 dans EMBA-014 apr\u00E8s votre confirmation.\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="29:2462"><PrototypeText text={"\n                Ann\u00E9e d\u2019obtention confirm\u00E9e\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="29:2463"><PrototypeText text={"\n                2012\n              "}/></p>
            </div>
            <div style={figmaStyle("[word-break:break-word] bg-[#f5f7fa] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 w-[664px]")} data-node-id="29:2464" data-name="Assistant ISCAE — Message">
              <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="29:2465"><PrototypeText text={"\n                Assistant ISCAE\n              "}/></p>
              <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[15px] w-full")} data-node-id="29:2466"><PrototypeText text={"\n                Quel poste occupez-vous actuellement ?\n              "}/></p>
            </div>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[664px]" libelle="Votre message" valeur="Je suis directrice des opérations chez Atlas Conseil et j’ai 12 ans d’expérience."/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Envoyer"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[275.5px]" libelle="Poser une question sur les pièces" style="Secondaire"/>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2475"><PrototypeText text={"\n              Vous pouvez poser une question au milieu de la candidature, puis reprendre sans perdre vos champs confirm\u00E9s.\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[360px]")} data-node-id="29:2476" data-name="Mon dossier — Valeurs enregistrées">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[21px] w-[min-content]")} data-node-id="29:2477"><PrototypeText text={"\n              Mon dossier\n            "}/></p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2478">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"EMBA-014 \u00B7 Salma El Amrani"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Session 2027 \u00B7 Formulaire v1.2"}/></p>
            </div>
            <Badge className="bg-[#edf1f6] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[160px]"/>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2481"><PrototypeText text={"\n              Dipl\u00F4me\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2482"><PrototypeText text={"\n              Master en management\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2483"><PrototypeText text={"\n              \u00C9tablissement\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2484"><PrototypeText text={"\n              Universit\u00E9 Hassan II\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2485"><PrototypeText text={"\n              Ann\u00E9e d\u2019obtention\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[15px] w-[min-content]")} data-node-id="29:2486"><PrototypeText text={"\n              2012\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[13px] w-[min-content]")} data-node-id="29:2487"><PrototypeText text={"\n              Suivi des rubriques\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2488"><PrototypeText text={"\n              \u00C0 confirmer\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2489"><PrototypeText text={"\n              \u00C0 confirmer\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="29:2490"><PrototypeText text={"\n              ! Dipl\u00F4me manquant\n            "}/></p>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Ouvrir le formulaire" style="Secondaire"/>
            <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Vérifier ma candidature"/>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[312px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
          </div>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="29:1465" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="29:1466" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="29:1468" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="29:1469">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="29:1470"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[957px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="29:1471" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="29:1472"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1473" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1474" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1475" data-name="Assistant lien • formulaire" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="29:1476" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1477" data-name="Assistant lien • televersement" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1478" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1479" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="29:1480" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="29:1481">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="29:1482" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="29:1483"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
