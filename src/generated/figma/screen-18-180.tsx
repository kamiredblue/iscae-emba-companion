// Generated from Figma node 18:180. Do not edit; adapt shared prototype components.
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
export default function E09HistoriqueHabiliteDesNotes() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:180" data-name="E09 — Historique habilité des notes">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:181" data-name="Zone principale • Historique" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:1217">{`EXECUTIVE MBA  /  COORDINATION EMBA`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:1218"><PrototypeText text={"\n          Historique habilit\u00E9 des notes\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3255" data-name="Accès habilité — historique des notes">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:3256"><PrototypeText text={"\n            Acc\u00E8s habilit\u00E9 \u2014 historique des notes\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3257"><PrototypeText text={"\n            Cette vue est r\u00E9serv\u00E9e \u00E0 la coordination et aux personnes autoris\u00E9es. Les grilles verrouill\u00E9es ne sont pas modifiables ici.\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col items-start not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3258" data-name="Tableau de suivi">
          <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start leading-[1.45] overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:3259" data-name="En-têtes" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3260" data-prototype-row=""><PrototypeText text={"\n              Auteur / date\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3261" data-prototype-row=""><PrototypeText text={"\n              Crit\u00E8re\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3262" data-prototype-row=""><PrototypeText text={"\n              Ancienne note\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3263" data-prototype-row=""><PrototypeText text={"\n              Nouvelle note\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3264" data-prototype-row=""><PrototypeText text={"\n              Motif\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3265" data-name="Ligne de suivi" data-prototype-row="">
            <div style={figmaStyle("flex-[1_0_0] leading-[0] min-w-px relative")} data-node-id="18:3266" data-prototype-row="">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Pr. Nadia Bennani"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"02/02/2027 \u00B7 10:20"}/></p>
            </div>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3267" data-prototype-row=""><PrototypeText text={"\n              Analyse et argumentation\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3268" data-prototype-row=""><PrototypeText text={"\n              2 / 5\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3269" data-prototype-row=""><PrototypeText text={"\n              3 / 5\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3270" data-prototype-row=""><PrototypeText text={"\n              Correction avant validation\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3271" data-name="Ligne de suivi" data-prototype-row="">
            <div style={figmaStyle("flex-[1_0_0] leading-[0] min-w-px relative")} data-node-id="18:3272" data-prototype-row="">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Pr. Nadia Bennani"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"02/02/2027 \u00B7 10:25"}/></p>
            </div>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3273" data-prototype-row=""><PrototypeText text={"\n              Grille orale compl\u00E8te\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3274" data-prototype-row=""><PrototypeText text={"\n              Brouillon \u00B7 16 / 20\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3275" data-prototype-row=""><PrototypeText text={"\n              Verrouill\u00E9e \u00B7 16 / 20\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] leading-[1.45] min-w-px relative")} data-node-id="18:3276" data-prototype-row=""><PrototypeText text={"\n              Validation d\u00E9finitive\n            "}/></p>
          </div>
        </div>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:3277">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"EMBA-014 \u00B7 Salma El Amrani \u00B7 Session 2027"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Toutes les modifications autoris\u00E9es sont horodat\u00E9es et rattach\u00E9es \u00E0 leur auteur."}/></p>
        </div>
        <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Retour aux résultats"/>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:1190" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1191" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:1193" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:1194">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:1195"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[912px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:1196" data-name="Navigation • Coordination EMBA">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:1197"><PrototypeText text={"\n          COORDINATION EMBA\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1198" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1199" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1200" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1201" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1202" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1203" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1204" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1205" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1206" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1207" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1208" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1209" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1210" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1211" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1212" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1213" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:1214">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1215" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:1216"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
