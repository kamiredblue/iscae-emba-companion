// Generated from Figma node 18:198. Do not edit; adapt shared prototype components.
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
export default function E13OperationsEtJournauxAutorises() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:198" data-name="E13 — Opérations et journaux autorisés">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:199" data-name="Zone principale • Journaux" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:1478">{`EXECUTIVE MBA  /  ADMINISTRATION`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:1479"><PrototypeText text={"\n          Op\u00E9rations et journaux autoris\u00E9s\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3671" data-name="Onglets techniques" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Comptes et rôles" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[193px]" libelle="Opérations et journaux"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3676" data-name="Accès technique restreint">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:3677"><PrototypeText text={"\n            Acc\u00E8s technique restreint\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3678"><PrototypeText text={"\n            Les journaux autoris\u00E9s ne contiennent ni mots de passe, ni contenu des pi\u00E8ces justificatives, ni notes d\u00E9taill\u00E9es.\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3679" data-name="Tableau de configuration">
          <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:3680" data-name="En-têtes" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3681" data-prototype-row=""><PrototypeText text={"\n              Horodatage\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3682" data-prototype-row=""><PrototypeText text={"\n              Op\u00E9ration\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3683" data-prototype-row=""><PrototypeText text={"\n              Auteur / service\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3684" data-prototype-row=""><PrototypeText text={"\n              \u00C9tat\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3685" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3686" data-prototype-row=""><PrototypeText text={"\n              02/02/2027 \u00B7 11:20\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3687" data-prototype-row=""><PrototypeText text={"\n              Export des r\u00E9sultats EMBA-014\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3688" data-prototype-row=""><PrototypeText text={"\n              Coordination EMBA\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3689" data-prototype-row=""><PrototypeText text={"\n              \u2713 Termin\u00E9\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3690" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3691" data-prototype-row=""><PrototypeText text={"\n              02/02/2027 \u00B7 10:25\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3692" data-prototype-row=""><PrototypeText text={"\n              Verrouillage de grille\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3693" data-prototype-row=""><PrototypeText text={"\n              \u00C9valuateur habilit\u00E9\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3694" data-prototype-row=""><PrototypeText text={"\n              \u2713 Termin\u00E9\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3695" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3696" data-prototype-row=""><PrototypeText text={"\n              22/01/2027 \u00B7 14:30\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3697" data-prototype-row=""><PrototypeText text={"\n              G\u00E9n\u00E9ration de convocation\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3698" data-prototype-row=""><PrototypeText text={"\n              Service de notification\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3699" data-prototype-row=""><PrototypeText text={"\n              \u2713 Termin\u00E9\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3700" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3701" data-prototype-row=""><PrototypeText text={"\n              22/01/2027 \u00B7 02:00\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3702" data-prototype-row=""><PrototypeText text={"\n              Sauvegarde planifi\u00E9e\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3703" data-prototype-row=""><PrototypeText text={"\n              Service technique\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3704" data-prototype-row=""><PrototypeText text={"\n              \u2713 R\u00E9ussie\n            "}/></p>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="18:3705"><PrototypeText text={"\n          Journaux consultables selon habilitation \u00B7 Conservation : politique de l\u2019\u00E9tablissement \u00E0 configurer.\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3706" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[215.5px]" libelle="Actualiser les opérations" style="Secondaire"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Retour aux comptes" style="Secondaire"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:1451" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1452" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:1454" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:1455">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:1456"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[912px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:1457" data-name="Navigation • Administration">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:1458"><PrototypeText text={"\n          ADMINISTRATION\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1459" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1460" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1461" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1462" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1463" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1464" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1465" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1466" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1467" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1468" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1469" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1470" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1471" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1472" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1473" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:1474" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:1475">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1476" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:1477"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
