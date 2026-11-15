// Generated from Figma node 18:110. Do not edit; adapt shared prototype components.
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
    statut?: "Recevable";
};
function Badge({ className, libelle = "○ Brouillon", statut = "Recevable" }: BadgeProps) {
    return (<div style={figmaStyle(className || "bg-[#e6f4ed] content-stretch flex items-start p-[8px] relative rounded-[6px] w-[81px]")} data-node-id="18:38" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#16634b] text-[12px]")} data-node-id="18:39" data-prototype-row="">
        {libelle}
      </p>
    </div>);
}
export default function E02TableauDeBordRecevable() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:110" data-name="E02 — Tableau de bord • Recevable">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:111" data-name="Zone principale • Recevable" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:374">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:375"><PrototypeText text={"\n          Tableau de bord \u2022 Recevable\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[26px] w-[min-content]")} data-node-id="18:1778"><PrototypeText text={"\n          Bonjour Salma,\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="18:1779"><PrototypeText text={"\n          Retrouvez ici votre candidature et les prochaines \u00E9tapes du concours.\n        "}/></p>
        <div style={figmaStyle("bg-white content-stretch flex gap-[24px] items-start overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[950px]")} data-node-id="18:1780" data-name="Dossier de candidature" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[680px]")} data-node-id="18:1781" data-name="Identité du dossier">
            <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#5a687d] text-[12px] w-full whitespace-pre-wrap")} data-node-id="18:1782">{`EMBA-014  ·  SESSION 2027`}</p>
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[24px] w-full")} data-node-id="18:1783"><PrototypeText text={"\n              Executive MBA \u2014 Casablanca\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1784"><PrototypeText text={"\n              Salma El Amrani \u00B7 Formulaire v1.2 \u00B7 Cr\u00E9\u00E9 le 12 janvier 2027\n            "}/></p>
          </div>
          <Badge className="bg-[#e6f4ed] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[190px]" libelle="✓ Recevable"/>
        </div>
        <div style={figmaStyle("bg-[#e6f4ed] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1787" data-name="Information • ✓ Votre dossier est recevable">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[16px] w-[min-content]")} data-node-id="18:1788"><PrototypeText text={"\n            \u2713 Votre dossier est recevable\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:1789"><PrototypeText text={"\n            Votre candidature peut \u00EAtre affect\u00E9e aux \u00E9preuves. Retrouvez votre convocation ci-dessous.\n          "}/></p>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[185px]" libelle="Voir ma convocation"/>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1792" data-name="Suivi candidat" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[20px] items-start leading-[1.45] not-italic overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:1793" data-name="Étapes de suivi">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[20px] w-full")} data-node-id="18:1794"><PrototypeText text={"\n              Votre parcours\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1795"><PrototypeText text={"\n              \u2713 Compte cr\u00E9\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1796"><PrototypeText text={"\n              \u2713 Dossier EMBA-014 cr\u00E9\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1797"><PrototypeText text={"\n              \u2713 Dossier d\u00E9pos\u00E9\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1798"><PrototypeText text={"\n              \u2713 V\u00E9rification termin\u00E9e\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1799"><PrototypeText text={"\n              \u2713 Convocation disponible\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:1800" data-name="Échanges et convocations">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[20px] w-[min-content]")} data-node-id="18:1801">{`Messages & convocations`}</p>
            <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:1802">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"22 janvier \u00B7 Convocation disponible"}/></p>
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u00C9crit : 30/01/2027, 09:00 \u2014 Salle A12"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Oral : 02/02/2027, 10:00 \u2014 Commission A"}/></p>
            </div>
            <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[200px]" libelle="Ouvrir la convocation" style="Secondaire"/>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:1805"><PrototypeText text={"\n          Votre dossier reste associ\u00E9 \u00E0 la version 1.2 du formulaire, m\u00EAme apr\u00E8s publication d\u2019une nouvelle version.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:355" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:356" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:358" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:359">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:360"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[989px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:361" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:362"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:363" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:364" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:365" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:366" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:367" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:368" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <div style={figmaStyle("content-stretch flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:369" data-name="Lien • Recevable" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px]")} data-node-id="18:370" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:371">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:372" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:373"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
