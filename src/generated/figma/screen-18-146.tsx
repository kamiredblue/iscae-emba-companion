// Generated from Figma node 18:146. Do not edit; adapt shared prototype components.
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
    style?: "Principal" | "Secondaire" | "Danger";
};
function Bouton({ className, libelle = "Continuer →", style = "Principal" }: BoutonProps) {
    const isDanger = style === "Danger";
    const isSecondaire = style === "Secondaire";
    return (<button style={figmaStyle(className || `content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] ${isDanger ? "bg-[#fff0f1] w-[109px]" : isSecondaire ? "bg-white border border-[#dde4ed] border-solid w-[111px]" : "bg-[#0c1a3a] w-[109px]"}`)} type="button" data-demo-action="" data-prototype-row="">
      {style === "Principal" && (<p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[14px] text-white whitespace-nowrap")} data-node-id="18:7">
          {libelle}
        </p>)}
      {isSecondaire && (<p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] whitespace-nowrap")} data-node-id="18:9">
          {libelle}
        </p>)}
      {isDanger && (<p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[#ad3244] text-[14px] whitespace-nowrap")} data-node-id="18:13">
          {libelle}
        </p>)}
    </button>);
}
type BadgeProps = {
    className?: string;
    libelle?: string;
    statut?: "En vérification";
};
function Badge({ className, libelle = "○ Brouillon", statut = "En vérification" }: BadgeProps) {
    return (<div style={figmaStyle(className || "bg-[#eaf0fa] content-stretch flex items-start p-[8px] relative rounded-[6px] w-[81px]")} data-node-id="18:36" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#0c1a3a] text-[12px]")} data-node-id="18:37" data-prototype-row="">
        {libelle}
      </p>
    </div>);
}
export default function E05VerifierLeComplementRecu() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:146" data-name="E05 — Vérifier le complément reçu">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:147" data-name="Zone principale • Réponse" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:784">{`EXECUTIVE MBA  /  COORDINATION EMBA`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:785"><PrototypeText text={"\n          V\u00E9rifier le compl\u00E9ment re\u00E7u\n        "}/></p>
        <div style={figmaStyle("bg-white content-stretch flex gap-[20px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2616" data-name="Identité et statut" data-prototype-row="">
          <div style={figmaStyle("[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[790px]")} data-node-id="18:2617" data-name="Identité du dossier">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[24px] w-full")} data-node-id="18:2618"><PrototypeText text={"\n              EMBA-014 \u00B7 Salma El Amrani\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:2619"><PrototypeText text={"\n              Session 2027 \u00B7 Casablanca \u00B7 Formulaire v1.2 \u00B7 D\u00E9pos\u00E9 le 14/01/2027\n            "}/></p>
          </div>
          <Badge className="bg-[#eaf0fa] content-stretch flex items-start p-[8px] relative rounded-[6px] shrink-0 w-[190px]" libelle="◷ En vérification"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-[#fcf5e4] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2622" data-name="↑ Nouveau complément reçu">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:2623"><PrototypeText text={"\n            \u2191 Nouveau compl\u00E9ment re\u00E7u\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2624"><PrototypeText text={"\n            18/01/2027 \u00E0 09:14 \u00B7 Le dipl\u00F4me a \u00E9t\u00E9 remplac\u00E9 par Diplome_Salma_v2.pdf. Message : \u00AB Veuillez trouver une copie lisible du dipl\u00F4me. \u00BB\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex gap-[24px] items-start not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2625" data-name="Réponses du candidat" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:2626" data-name="Identité et coordonnées">
            <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[17px] w-full")} data-node-id="18:2627"><PrototypeText text={"\n              Identit\u00E9 et coordonn\u00E9es\n            "}/></p>
            <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2628">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Salma El Amrani \u00B7 N\u00E9e le 08/04/1989"}/></p>
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"salma.elamrani@example.ma \u00B7 +212 661 24 78 90"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Casablanca, Maroc"}/></p>
            </div>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[536px]")} data-node-id="18:2629" data-name="Parcours et expérience">
            <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[17px] w-full")} data-node-id="18:2630"><PrototypeText text={"\n              Parcours et exp\u00E9rience\n            "}/></p>
            <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:2631">
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Master en management \u00B7 Universit\u00E9 Hassan II \u00B7 2012"}/></p>
              <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Directrice des op\u00E9rations \u00B7 Atlas Conseil"}/></p>
              <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"12 ans d\u2019exp\u00E9rience \u00B7 Financement employeur"}/></p>
            </div>
          </div>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2632" data-name="Tableau • Pièce justificative">
          <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:2633" data-name="En-têtes" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2634" data-prototype-row=""><PrototypeText text={"\n              Pi\u00E8ce justificative\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2635" data-prototype-row=""><PrototypeText text={"\n              Fichier\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2636" data-prototype-row=""><PrototypeText text={"\n              \u00C9tat de v\u00E9rification\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-[#fcf8ed] border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:2637" data-name="Ligne 1" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2638" data-prototype-row=""><PrototypeText text={"\n              Pi\u00E8ce d\u2019identit\u00E9\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2639" data-prototype-row=""><PrototypeText text={"\n              CIN_Salma.pdf\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2640" data-prototype-row=""><PrototypeText text={"\n              \u2713 Conforme\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:2641" data-name="Ligne 2" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2642" data-prototype-row=""><PrototypeText text={"\n              Curriculum vit\u00E6\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2643" data-prototype-row=""><PrototypeText text={"\n              CV_Salma.pdf\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2644" data-prototype-row=""><PrototypeText text={"\n              \u2713 Conforme\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:2645" data-name="Ligne 3" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2646" data-prototype-row=""><PrototypeText text={"\n              Dipl\u00F4me\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2647" data-prototype-row=""><PrototypeText text={"\n              Diplome_Salma_v2.pdf\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2648" data-prototype-row=""><PrototypeText text={"\n              \u2713 Copie lisible \u00B7 Conforme\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:2649" data-name="Ligne 4" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2650" data-prototype-row=""><PrototypeText text={"\n              Attestation d\u2019emploi\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2651" data-prototype-row=""><PrototypeText text={"\n              Attestation_Salma.pdf\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:2652" data-prototype-row=""><PrototypeText text={"\n              \u2713 Conforme\n            "}/></p>
          </div>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[18px] w-[min-content]")} data-node-id="18:2653"><PrototypeText text={"\n          Historique des statuts et \u00E9changes\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="18:2654">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"15/01 09:10 \u00B7 Coordination \u00B7 Soumis \u2192 Incomplet \u00B7 Dipl\u00F4me illisible"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"18/01 09:14 \u00B7 Salma El Amrani \u00B7 Incomplet \u2192 En v\u00E9rification \u00B7 Pi\u00E8ce remplac\u00E9e"}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:2655" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[193px]" libelle="Demander un complément" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Déclarer recevable"/>
          <Bouton className="bg-[#fff0f1] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[193px]" libelle="Déclarer non recevable" style="Danger"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[200.5px]" libelle="Exporter le dossier PDF" style="Secondaire"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:757" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:758" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:760" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:761">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:762"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1085px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:763" data-name="Navigation • Coordination EMBA">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:764"><PrototypeText text={"\n          COORDINATION EMBA\n        "}/></p>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:765" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:766" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:767" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:768" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:769" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:770" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:771" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:772" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:773" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:774" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:775" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:776" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:777" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:778" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:779" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:780" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:781">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:782" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:783"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
