// Generated from Figma node 18:104. Do not edit; adapt shared prototype components.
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
type BadgeProps = {
    className?: string;
    libelle?: string;
    statut?: "Soumis";
};
function Badge({ className, libelle = "○ Brouillon", statut = "Soumis" }: BadgeProps) {
    return (<div style={figmaStyle(className || "bg-[#eaf0fa] content-stretch flex items-start p-[8px] relative rounded-[6px] w-[81px]")} data-node-id="18:32" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#0c1a3a] text-[12px]")} data-node-id="18:33" data-prototype-row="">
        {libelle}
      </p>
    </div>);
}
export default function E02TableauDeBordSoumis() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:104" data-name="E02 — Tableau de bord • Soumis">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:105" data-name="Zone principale • Soumis" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:311">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:312"><PrototypeText text={"\n          Tableau de bord \u2022 Soumis\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1700"><PrototypeText text={"\n          Bonjour Salma,\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="18:1701"><PrototypeText text={"\n          Retrouvez ici votre candidature et les prochaines \u00E9tapes du concours.\n        "}/></p>
        <div style={figmaStyle("bg-white content-stretch flex gap-[24px] items-start overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[950px]")} data-node-id="18:1702" data-name="Dossier de candidature" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[680px]")} data-node-id="18:1703" data-name="Identité du dossier">
            <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[12px] w-full whitespace-pre-wrap")} data-node-id="18:1704">{`EMBA-014  ·  SESSION 2027`}</p>
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[24px] w-full")} data-node-id="18:1705"><PrototypeText text={"\n              Executive MBA \u2014 Casablanca\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1706"><PrototypeText text={"\n              Salma El Amrani \u00B7 Formulaire v1.2 \u00B7 Cr\u00E9\u00E9 le 12 janvier 2027\n            "}/></p>
          </div>
          <Badge className="bg-[#eaf0fa] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[190px]" libelle="↑ Soumis"/>
        </div>
        <div style={figmaStyle("bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1709" data-name="Information • ✓ Votre dossier a été déposé">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[16px] w-[min-content]")} data-node-id="18:1710"><PrototypeText text={"\n            \u2713 Votre dossier a \u00E9t\u00E9 d\u00E9pos\u00E9\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:1711"><PrototypeText text={"\n            Accus\u00E9 de r\u00E9ception du 14 janvier 2027 \u00E0 10:42. Vous serez inform\u00E9e apr\u00E8s v\u00E9rification.\n          "}/></p>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[208px]" libelle="Voir le dossier soumis"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex gap-[24px] items-start not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1714" data-name="Suivi candidat" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start leading-[1.45] overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:1715" data-name="Étapes de suivi">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[20px] w-full")} data-node-id="18:1716"><PrototypeText text={"\n              Votre parcours\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1717"><PrototypeText text={"\n              \u2713 Compte cr\u00E9\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1718"><PrototypeText text={"\n              \u2713 Dossier EMBA-014 cr\u00E9\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1719"><PrototypeText text={"\n              \u2713 Dossier d\u00E9pos\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1720"><PrototypeText text={"\n              \u25F7 V\u00E9rification par la coordination\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1721"><PrototypeText text={"\n              \u25CB Convocations \u00E0 venir\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:1722" data-name="Échanges et convocations">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[20px] w-full")} data-node-id="18:1723">{`Messages & convocations`}</p>
            <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1724">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Aucun nouveau message."}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Les demandes et convocations seront affich\u00E9es dans cet espace."}/></p>
            </div>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:1725"><PrototypeText text={"\n          Votre dossier reste associ\u00E9 \u00E0 la version 1.2 du formulaire, m\u00EAme apr\u00E8s publication d\u2019une nouvelle version.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:292" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:293" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:295" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:296">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:297"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[989px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:298" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:299"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:300" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:301" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:302" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:303" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:304" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:305" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:306" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:307" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:308">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:309" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:310"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
