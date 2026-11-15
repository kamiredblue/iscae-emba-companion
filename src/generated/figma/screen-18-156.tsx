// Generated from Figma node 18:156. Do not edit; adapt shared prototype components.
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
export default function E07PrevisualisationDeConvocation() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:156" data-name="E07 — Prévisualisation de convocation">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:157" data-name="Zone principale • Convocation" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:929">{`EXECUTIVE MBA  /  COORDINATION EMBA`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:930"><PrototypeText text={"\n          Pr\u00E9visualisation de convocation\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[24px] items-start not-italic overflow-clip p-[40px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2840" data-name="Document de convocation">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full relative shrink-0 text-[#5a687d] text-[12px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:2841">{`GROUPE ISCAE  /  EXECUTIVE MBA`}</p>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] min-w-full relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:2842"><PrototypeText text={"\n            Convocation au concours\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[0] min-w-full relative shrink-0 text-[#0c1a3a] text-[18px] w-[min-content]")} data-node-id="18:2843">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Salma El Amrani"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Dossier EMBA-014 \u00B7 Session 2027"}/></p>
          </div>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] min-w-full relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="18:2844">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Madame,"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Vous \u00EAtes convoqu\u00E9e aux \u00E9preuves du concours Executive MBA aux dates et lieux ci-dessous."}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col items-start leading-[1.45] overflow-clip relative rounded-[8px] shrink-0 w-[1016px]")} data-node-id="18:2845" data-name="Tableau • Épreuve">
            <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1016px]")} data-node-id="18:2846" data-name="En-têtes" data-prototype-row="">
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2847" data-prototype-row=""><PrototypeText text={"\n                \u00C9preuve\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2848" data-prototype-row=""><PrototypeText text={"\n                Date\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2849" data-prototype-row=""><PrototypeText text={"\n                Horaire\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2850" data-prototype-row=""><PrototypeText text={"\n                Lieu\n              "}/></p>
            </div>
            <div style={figmaStyle("bg-[#fcf8ed] border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1016px]")} data-node-id="18:2851" data-name="Ligne 1" data-prototype-row="">
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2852" data-prototype-row=""><PrototypeText text={"\n                \u00C9crit\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2853" data-prototype-row=""><PrototypeText text={"\n                30 janvier 2027\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2854" data-prototype-row=""><PrototypeText text={"\n                09:00\u201312:00\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2855" data-prototype-row=""><PrototypeText text={"\n                Salle A12\n              "}/></p>
            </div>
            <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1016px]")} data-node-id="18:2856" data-name="Ligne 2" data-prototype-row="">
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2857" data-prototype-row=""><PrototypeText text={"\n                Oral \u00B7 Commission A\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2858" data-prototype-row=""><PrototypeText text={"\n                2 f\u00E9vrier 2027\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2859" data-prototype-row=""><PrototypeText text={"\n                10:00\u201310:30\n              "}/></p>
              <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2860" data-prototype-row=""><PrototypeText text={"\n                Salle B04\n              "}/></p>
            </div>
          </div>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] min-w-full relative shrink-0 text-[#5a687d] text-[14px] w-[min-content]")} data-node-id="18:2861">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Campus de Casablanca \u00B7 Pr\u00E9sentez-vous 30 minutes avant l\u2019\u00E9preuve avec votre pi\u00E8ce d\u2019identit\u00E9 et cette convocation."}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Pour toute question : coordination EMBA."}/></p>
          </div>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] min-w-full relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:2862">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Mod\u00E8le v1.0 \u00B7 Destinataire : salma.elamrani@example.ma"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Donn\u00E9es de d\u00E9monstration \u00B7 Aucun message r\u00E9el ne sera envoy\u00E9."}/></p>
          </div>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2863" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[178px]" libelle="Confirmer et envoyer"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[193px]" libelle="Modifier l’affectation" style="Secondaire"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:902" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:903" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:905" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:906">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:907"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[912px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:908" data-name="Navigation • Coordination EMBA">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:909"><PrototypeText text={"\n          COORDINATION EMBA\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:910" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:911" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:912" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:913" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:914" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:915" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:916" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:917" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:918" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:919" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:920" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:921" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:922" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:923" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:924" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:925" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:926">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:927" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:928"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
