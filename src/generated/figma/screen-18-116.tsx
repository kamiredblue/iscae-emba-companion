// Generated from Figma node 18:116. Do not edit; adapt shared prototype components.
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
    etat?: "Normal" | "Erreur";
    libelle?: string;
    valeur?: string;
};
function Champ({ className, aide = "Champ renseigné", etat = "Normal", libelle = "Adresse e-mail *", valeur = "salma.elamrani@example.ma" }: ChampProps) {
    const isErreur = etat === "Erreur";
    return (<div style={figmaStyle(className || `bg-white border border-solid content-stretch flex flex-col gap-[4px] items-start p-[12px] relative rounded-[6px] w-[300px] ${isErreur ? "border-[#ad3244]" : "border-[#dde4ed]"}`)}>
      <p style={figmaStyle("font-['Inter:Medium'] font-medium relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:18">
        {libelle}
      </p>
      <PrototypeField style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#0c1a3a] text-[14px] w-full")} data-node-id="18:19" label={libelle} initialValue={valeur}/>
      {etat === "Normal" && (<p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[11px] w-full")} data-node-id="18:20">
          {aide}
        </p>)}
      {isErreur && (<p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#ad3244] text-[11px] w-full")} data-node-id="18:24">
          {aide}
        </p>)}
    </div>);
}
type EtapeProps = {
    className?: string;
    etat?: "À venir" | "Active";
    libelle?: string;
    numero?: string;
};
function Etape({ className, etat = "À venir", libelle = "Identité", numero = "01" }: EtapeProps) {
    const isActive = etat === "Active";
    const isAVenir = etat === "À venir";
    return (<div style={figmaStyle(className || `content-stretch flex flex-col gap-[8px] items-start p-[12px] relative rounded-[6px] w-[165px] ${isActive ? "bg-[#fcf5e4] text-[#0c1a3a]" : "bg-white"}`)}>
      {isAVenir && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#5a687d] text-[12px] w-full")} data-node-id="18:49">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[13px] w-full")} data-node-id="18:50">
            {libelle}
          </p>
        </>)}
      {isActive && (<>
          <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[12px] w-full")} data-node-id="18:52">
            {numero}
          </p>
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[13px] w-full")} data-node-id="18:53">
            {libelle}
          </p>
        </>)}
    </div>);
}
export default function E03ValidationDesChamps() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:116" data-name="E03 — Validation des champs">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:117" data-name="Zone principale • Identité erreur" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:437">{`EXECUTIVE MBA  /  ESPACE CANDIDAT`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:438"><PrototypeText text={"\n          Validation des champs\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex font-['Inter:Medium'] font-medium gap-[16px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1901" data-name="Informations de sauvegarde" data-prototype-row="">
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#5a687d] text-[13px]")} data-node-id="18:1902" data-prototype-row=""><PrototypeText text={"\n            EMBA-014 \u00B7 Salma El Amrani \u00B7 Session 2027 \u00B7 Formulaire v1.2\n          "}/></p>
          <p style={figmaStyle("flex-[1_0_0] min-w-px relative text-[#16634b] text-[12px]")} data-node-id="18:1903" data-prototype-row=""><PrototypeText text={"\n            \u2713 Brouillon sauvegard\u00E9 \u00E0 10:24\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[8px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1904" data-name="Progression en six étapes" data-prototype-row="">
          <Etape className="[word-break:break-word] bg-[#fcf5e4] content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-[#0c1a3a] text-left w-[176px]" etat="Active"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Parcours académique" numero="02"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Expérience" numero="03"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Autres renseignements" numero="04"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Pièces justificatives" numero="05"/>
          <Etape className="[word-break:break-word] bg-white content-stretch cursor-pointer flex flex-col gap-[8px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[176px]" libelle="Récapitulatif" numero="06"/>
        </div>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[28px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1923" data-name="Section du formulaire">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[22px] w-[min-content]")} data-node-id="18:1924"><PrototypeText text={"\n            Identit\u00E9\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[13px] w-[min-content]")} data-node-id="18:1925"><PrototypeText text={"\n            Les champs marqu\u00E9s d\u2019un ast\u00E9risque sont obligatoires.\n          "}/></p>
          <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:1926" data-name="Champs • Prénom *" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Prénom *" valeur="Salma"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Nom *" valeur="El Amrani"/>
          </div>
          <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:1935" data-name="Champs • Date de naissance *" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Date de naissance *" valeur="08/04/1989"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Nationalité *" valeur="Marocaine"/>
          </div>
          <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:1944" data-name="Champs • Adresse e-mail *" data-prototype-row="">
            <Champ aide="! Saisissez une adresse e-mail valide." className="[word-break:break-word] bg-white border border-[#ad3244] border-solid content-stretch cursor-pointer flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 text-left w-[508px]" etat="Erreur" valeur="salma.elamrani@"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Téléphone *" valeur="+212 661 24 78 90"/>
          </div>
          <div style={figmaStyle("content-stretch flex gap-[24px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1040px]")} data-node-id="18:1953" data-name="Champs • Ville *" data-prototype-row="">
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Ville *" valeur="Casablanca"/>
            <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[508px]" libelle="Adresse postale *" valeur="24, boulevard Zerktouni"/>
          </div>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-[#fff0f1] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1962" data-name="! Une correction est nécessaire">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:1963"><PrototypeText text={"\n            ! Une correction est n\u00E9cessaire\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:1964"><PrototypeText text={"\n            L\u2019adresse e-mail est incompl\u00E8te. Cliquez sur le champ pour afficher la saisie corrig\u00E9e.\n          "}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[16px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:1965" data-name="Actions du formulaire" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[224px]" libelle="Enregistrer le brouillon" style="Secondaire"/>
          <Bouton className="bg-[#0c1a3a] content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[190px]"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[192px]" libelle="Tester la validation" style="Secondaire"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content]")} data-node-id="18:1972"><PrototypeText text={"\n          Donn\u00E9es de d\u00E9monstration \u00B7 Les documents et saisies sont simul\u00E9s pour illustrer le parcours.\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:418" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:419" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:421" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:422">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:423"><PrototypeText text={"\n          Salma El Amrani\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1155px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:424" data-name="Navigation • Espace candidat">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:425"><PrototypeText text={"\n          ESPACE CANDIDAT\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:426" data-name="Lien • Brouillon" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:427" data-prototype-row=""><PrototypeText text={"\n            Tableau de bord\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:428" data-name="Lien • Identité" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:429" data-prototype-row=""><PrototypeText text={"\n            Mon dossier\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:430" data-name="Lien • Pièces" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:431" data-prototype-row=""><PrototypeText text={"\n            Mes pi\u00E8ces\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:432" data-name="Lien • Recevable" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:433" data-prototype-row=""><PrototypeText text={"\n            Mes convocations\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:434">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:435" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:436"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
