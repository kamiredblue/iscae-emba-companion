// Generated from Figma node 18:166. Do not edit; adapt shared prototype components.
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
type FiltreProps = {
    className?: string;
    etat?: "Actif";
    libelle?: string;
};
function Filtre({ className, etat = "Actif", libelle = "Session 2027   ▾" }: FiltreProps) {
    return (<button style={figmaStyle(className || "bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] w-[126px]")} data-node-id="18:45" type="button" data-demo-action="" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Medium'] font-medium leading-[1.45] min-w-px not-italic relative text-[#0c1a3a] text-[13px] whitespace-pre-wrap")} data-node-id="18:46" data-prototype-row="">
        {libelle}
      </p>
    </button>);
}
export default function E10ResultatsEcritEtOral() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:166" data-name="E10 — Résultats écrit et oral">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:167" data-name="Zone principale • Résultats" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:1074">{`EXECUTIVE MBA  /  COORDINATION EMBA`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:1075"><PrototypeText text={"\n          R\u00E9sultats \u00E9crit et oral\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2977" data-name="Filtres combinables" data-prototype-row="">
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Session 2027 ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Épreuve : toutes ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Candidat : EMBA-014 ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Commission A ▾"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2986" data-name="✓ Notes verrouillées — résultats des épreuves">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:2987"><PrototypeText text={"\n            \u2713 Notes verrouill\u00E9es \u2014 r\u00E9sultats des \u00E9preuves\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2988"><PrototypeText text={"\n            Les notes d\u2019\u00E9crit et d\u2019oral sont disponibles. Aucun classement ni d\u00E9cision d\u2019admission n\u2019est produit.\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col items-start not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2989" data-name="Tableau • Dossier / candidat">
          <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start leading-[1.45] overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:2990" data-name="En-têtes" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2991" data-prototype-row=""><PrototypeText text={"\n              Dossier / candidat\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2992" data-prototype-row=""><PrototypeText text={"\n              \u00C9crit / 20\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2993" data-prototype-row=""><PrototypeText text={"\n              Oral / 20\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2994" data-prototype-row=""><PrototypeText text={"\n              \u00C9tat de calcul\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-[#fcf8ed] border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:2995" data-name="Ligne 1" data-prototype-row="">
            <div style={figmaStyle("flex-[1_0_0] leading-[0] min-w-px relative")} data-node-id="18:2996" data-prototype-row="">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"EMBA-014"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Salma El Amrani"}/></p>
            </div>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:2997" data-prototype-row=""><PrototypeText text={"\n              14,0 \u00B7 Verrouill\u00E9\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:2998" data-prototype-row=""><PrototypeText text={"\n              16,0 \u00B7 Verrouill\u00E9\n            "}/></p>
            <div style={figmaStyle("flex-[1_0_0] leading-[0] min-w-px relative")} data-node-id="18:2999" data-prototype-row="">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Notes disponibles"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Pas de calcul global"}/></p>
            </div>
          </div>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[16px] items-start not-italic overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3000" data-name="Détail des épreuves">
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[20px] w-full")} data-node-id="18:3001"><PrototypeText text={"\n            Tra\u00E7abilit\u00E9 des r\u00E9sultats\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3002">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"\u00C9crit \u00B7 30/01/2027 \u00B7 Surveillance A \u00B7 Pr\u00E9sente \u00B7 Note 14,0 / 20"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Oral \u00B7 02/02/2027 \u00B7 Commission A \u00B7 Pr\u00E9sente \u00B7 Note 16,0 / 20 \u00B7 Pr. Nadia Bennani"}/></p>
          </div>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3003" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Exporter CSV" style="Secondaire"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Exporter Excel" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Exporter PDF"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[178px]" libelle="Historique des notes" style="Secondaire"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:3012"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 Les bar\u00E8mes et coefficients affich\u00E9s ne constituent pas des r\u00E8gles officielles ISCAE.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:1047" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1048" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:1050" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:1051">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:1052"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[912px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:1053" data-name="Navigation • Coordination EMBA">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:1054"><PrototypeText text={"\n          COORDINATION EMBA\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1055" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1056" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1057" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1058" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1059" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1060" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1061" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1062" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1063" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:1064" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1065" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1066" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1067" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1068" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1069" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1070" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:1071">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1072" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:1073"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
