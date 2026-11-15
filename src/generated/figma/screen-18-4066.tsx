// Generated from Figma node 18:4066. Do not edit; adapt shared prototype components.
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
    style?: "Secondaire";
};
function Bouton({ className, libelle = "Continuer →", style = "Secondaire" }: BoutonProps) {
    return (<button style={figmaStyle(className || "bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] w-[111px]")} data-node-id="18:8" type="button" data-demo-action="" data-prototype-row="">
      <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] not-italic relative shrink-0 text-[#0c1a3a] text-[14px] whitespace-nowrap")} data-node-id="18:9">
        {libelle}
      </p>
    </button>);
}
type LigneDeTableauProps = {
    className?: string;
    action?: string;
    candidat?: string;
    dossier?: string;
    etat?: string;
    etat1?: "Normale" | "Sélectionnée";
    session?: string;
};
function LigneDeTableau({ className, action = "Ouvrir le dossier →", candidat = "Salma El Amrani", dossier = "EMBA-014", etat = "En vérification", etat1 = "Normale", session = "2027 · Casablanca" }: LigneDeTableauProps) {
    const isSelectionnee = etat1 === "Sélectionnée";
    return (<div style={figmaStyle(className || `content-stretch flex gap-[20px] items-start p-[16px] relative rounded-[6px] w-[598px] ${isSelectionnee ? "bg-[#fcf5e4]" : "bg-white"}`)} data-prototype-row="">
      <p style={figmaStyle("flex-[1_0_0] font-['Inter:Regular'] font-normal min-w-px relative text-[#5a687d]")} data-node-id="18:69" data-prototype-row="">
        {dossier}
      </p>
      <p style={figmaStyle("flex-[1_0_0] font-['Inter:Regular'] font-normal min-w-px relative text-[#5a687d]")} data-node-id="18:70" data-prototype-row="">
        {candidat}
      </p>
      <p style={figmaStyle("flex-[1_0_0] font-['Inter:Regular'] font-normal min-w-px relative text-[#5a687d]")} data-node-id="18:71" data-prototype-row="">
        {session}
      </p>
      <p style={figmaStyle("flex-[1_0_0] font-['Inter:Regular'] font-normal min-w-px relative text-[#5a687d]")} data-node-id="18:72" data-prototype-row="">
        {etat}
      </p>
      <p style={figmaStyle("flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold min-w-px relative text-[#0c1a3a]")} data-node-id="18:73" data-prototype-row="">
        {action}
      </p>
    </div>);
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
export default function E04ListeDesCandidaturesPage2() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:4066" data-name="E04 — Liste des candidatures • Page 2">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:4067" data-name="Zone principale • Liste page 2" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:4068">{`EXECUTIVE MBA  /  COORDINATION EMBA`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:4069"><PrototypeText text={"\n          Liste des candidatures\n        "}/></p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[15px] w-[min-content]")} data-node-id="18:4070"><PrototypeText text={"\n          Pilotez l\u2019instruction des candidatures, du d\u00E9p\u00F4t \u00E0 la recevabilit\u00E9.\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] content-stretch flex gap-[20px] items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:4071" data-name="Indicateurs de session" data-prototype-row="">
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[259px]")} data-node-id="18:4072" data-name="Dossiers déposés">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[30px] w-full")} data-node-id="18:4073"><PrototypeText text={"\n              48\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:4074"><PrototypeText text={"\n              Dossiers d\u00E9pos\u00E9s\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[259px]")} data-node-id="18:4075" data-name="À vérifier">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[30px] w-full")} data-node-id="18:4076"><PrototypeText text={"\n              12\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:4077"><PrototypeText text={"\n              \u00C0 v\u00E9rifier\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[259px]")} data-node-id="18:4078" data-name="Compléments attendus">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[30px] w-full")} data-node-id="18:4079"><PrototypeText text={"\n              5\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:4080"><PrototypeText text={"\n              Compl\u00E9ments attendus\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[259px]")} data-node-id="18:4081" data-name="Recevables">
            <p style={figmaStyle("font-['Inter:Bold'] font-bold relative shrink-0 text-[#0c1a3a] text-[30px] w-full")} data-node-id="18:4082"><PrototypeText text={"\n              31\n            "}/></p>
            <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[13px] w-full")} data-node-id="18:4083"><PrototypeText text={"\n              Recevables\n            "}/></p>
          </div>
        </div>
        <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[1096px]" libelle="Rechercher par nom, e-mail ou numéro de dossier" valeur="Nom, e-mail ou numéro de dossier…"/>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:4085" data-name="Filtres combinables" data-prototype-row="">
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Session 2027  ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Statut : tous  ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="Pièces : toutes  ▾"/>
          <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[265px]" libelle="+ Ajouter un filtre"/>
        </div>
        <div style={figmaStyle("content-stretch flex flex-col items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:4090" data-name="Candidatures retrouvées">
          <div style={figmaStyle("[word-break:break-word] bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start leading-[1.45] not-italic overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:4091" data-name="En-têtes candidatures" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:4092" data-prototype-row=""><PrototypeText text={"\n              Dossier\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:4093" data-prototype-row=""><PrototypeText text={"\n              Candidat\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:4094" data-prototype-row=""><PrototypeText text={"\n              Session\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:4095" data-prototype-row=""><PrototypeText text={"\n              Statut\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:4096" data-prototype-row=""><PrototypeText text={"\n              Action\n            "}/></p>
          </div>
          <LigneDeTableau candidat="Sara Fassi" className="[word-break:break-word] bg-[#fcf5e4] content-stretch cursor-pointer flex gap-[20px] items-start leading-[1.45] not-italic p-[16px] relative rounded-[6px] shrink-0 text-[13px] text-left w-[1096px]" dossier="EMBA-007" etat="Soumis" etat1="Sélectionnée"/>
          <LigneDeTableau candidat="Mehdi Lahlou" className="[word-break:break-word] bg-white content-stretch cursor-pointer flex gap-[20px] items-start leading-[1.45] not-italic p-[16px] relative rounded-[6px] shrink-0 text-[13px] text-left w-[1096px]" dossier="EMBA-006"/>
          <LigneDeTableau candidat="Kenza Amrani" className="[word-break:break-word] bg-white content-stretch cursor-pointer flex gap-[20px] items-start leading-[1.45] not-italic p-[16px] relative rounded-[6px] shrink-0 text-[13px] text-left w-[1096px]" dossier="EMBA-005" etat="Recevable"/>
          <LigneDeTableau candidat="Rachid Bennani" className="[word-break:break-word] bg-white content-stretch cursor-pointer flex gap-[20px] items-start leading-[1.45] not-italic p-[16px] relative rounded-[6px] shrink-0 text-[13px] text-left w-[1096px]" dossier="EMBA-004" etat="Incomplet"/>
          <LigneDeTableau candidat="Imane Tazi" className="[word-break:break-word] bg-white content-stretch cursor-pointer flex gap-[20px] items-start leading-[1.45] not-italic p-[16px] relative rounded-[6px] shrink-0 text-[13px] text-left w-[1096px]" dossier="EMBA-003" etat="Recevable"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:4102"><PrototypeText text={"\n          6\u201310 sur 48 candidatures \u00B7 Page 2 / 10\n        "}/></p>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:4103" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Exporter CSV"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Exporter Excel"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch cursor-pointer flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="← Page précédente"/>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:4107" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:4108" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:4110" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:4111">{`Données de démonstration  ·  Session 2027`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:4112"><PrototypeText text={"\n          Coordination EMBA\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1004px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:4113" data-name="Navigation • Coordination EMBA">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:4114"><PrototypeText text={"\n          COORDINATION EMBA\n        "}/></p>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4115" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:4116" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4117" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4118" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4119" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4120" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4121" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4122" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4123" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4124" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4125" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4126" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4127" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4128" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4129" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:4130" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:4131">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:4132" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:4133"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
