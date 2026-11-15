// Generated from Figma node 18:172. Do not edit; adapt shared prototype components.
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
export default function E09GrilleDeNotation() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:172" data-name="E09 — Grille de notation">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:173" data-name="Zone principale • Notes" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:1137">{`EXECUTIVE MBA  /  ÉVALUATEUR`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:1138"><PrototypeText text={"\n          Grille de notation\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[12px] items-start not-italic overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3056" data-name="Candidat évalué">
          <p style={figmaStyle("font-['Inter:Bold'] font-bold leading-[1.45] relative shrink-0 text-[#0c1a3a] text-[24px] w-full")} data-node-id="18:3057"><PrototypeText text={"\n            EMBA-014 \u00B7 Salma El Amrani\n          "}/></p>
          <div style={figmaStyle("font-['Inter:Regular'] font-normal leading-[0] relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:3058">
            <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"Oral \u00B7 02/02/2027 \u00B7 10:00\u201310:30 \u00B7 Commission A"}/></p>
            <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Grille orale v1.0 \u00B7 Pr. Nadia Bennani \u00B7 Donn\u00E9es de d\u00E9monstration"}/></p>
          </div>
        </div>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3059" data-name="Grille de notation orale">
          <div style={figmaStyle("[word-break:break-word] bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start leading-[1.45] not-italic overflow-clip p-[12px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1048px]")} data-node-id="18:3060" data-name="En-têtes de la grille" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3061" data-prototype-row=""><PrototypeText text={"\n              Crit\u00E8re\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3062" data-prototype-row=""><PrototypeText text={"\n              Bar\u00E8me / coefficient\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3063" data-prototype-row=""><PrototypeText text={"\n              Note\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3064" data-prototype-row=""><PrototypeText text={"\n              Commentaire\n            "}/></p>
          </div>
          <PrototypeFieldScope scope="Critère • Analyse et argumentation"><div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="18:3065" data-name="Critère • Analyse et argumentation" data-prototype-row="">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] w-[250px]")} data-node-id="18:3066"><PrototypeText text={"\n              Analyse et argumentation\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[200px]")} data-node-id="18:3067"><PrototypeText text={"\n              5 points \u00B7 Coef. 1\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[180px]" libelle="Note / 5 *" valeur="3"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[370px]" libelle="Commentaire" valeur="Argumentation structurée."/>
          </div></PrototypeFieldScope>
          <PrototypeFieldScope scope="Critère • Leadership et recul"><div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="18:3076" data-name="Critère • Leadership et recul" data-prototype-row="">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] w-[250px]")} data-node-id="18:3077"><PrototypeText text={"\n              Leadership et recul\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[200px]")} data-node-id="18:3078"><PrototypeText text={"\n              5 points \u00B7 Coef. 1\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[180px]" libelle="Note / 5 *" valeur="4"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[370px]" libelle="Commentaire" valeur="Expérience managériale solide."/>
          </div></PrototypeFieldScope>
          <PrototypeFieldScope scope="Critère • Motivation et projet"><div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="18:3087" data-name="Critère • Motivation et projet" data-prototype-row="">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] w-[250px]")} data-node-id="18:3088"><PrototypeText text={"\n              Motivation et projet\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[200px]")} data-node-id="18:3089"><PrototypeText text={"\n              5 points \u00B7 Coef. 1\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[180px]" libelle="Note / 5 *" valeur="4"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[370px]" libelle="Commentaire" valeur="Projet professionnel cohérent."/>
          </div></PrototypeFieldScope>
          <PrototypeFieldScope scope="Critère • Communication"><div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="18:3098" data-name="Critère • Communication" data-prototype-row="">
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] w-[250px]")} data-node-id="18:3099"><PrototypeText text={"\n              Communication\n            "}/></p>
            <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[42px] leading-[1.45] not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[200px]")} data-node-id="18:3100"><PrototypeText text={"\n              5 points \u00B7 Coef. 1\n            "}/></p>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[180px]" libelle="Note / 5 *" valeur="5"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[370px]" libelle="Commentaire" valeur="Expression claire et précise."/>
          </div></PrototypeFieldScope>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[17px] w-[min-content]")} data-node-id="18:3109"><PrototypeText text={"\n            Total : 16 / 20 \u00B7 (3 + 4 + 4 + 5), coefficients 1\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:3110"><PrototypeText text={"\n            Bar\u00E8mes et coefficients de d\u00E9monstration, non assimilables aux r\u00E8gles officielles du concours.\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3111" data-name="Actions de notation" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[212px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]" libelle="Valider mes notes"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[234.5px]" libelle="Tester une note hors barème" style="Secondaire"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:1122" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1123" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:1125" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:1126">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:1127"><PrototypeText text={"\n          Pr. Nadia Bennani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1046px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:1128" data-name="Navigation • Évaluateur">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:1129"><PrototypeText text={"\n          \u00C9VALUATEUR\n        "}/></p>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1130" data-name="Lien • Évaluateur" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:1131" data-prototype-row=""><PrototypeText text={"\n            Mes affectations\n          "}/></p>
        </button>
        <div style={figmaStyle("content-stretch flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1132" data-name="Lien • Notes" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px]")} data-node-id="18:1133" data-prototype-row=""><PrototypeText text={"\n            Grille de notation\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:1134">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1135" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:1136"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
