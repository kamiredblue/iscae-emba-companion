// Generated from Figma node 18:194. Do not edit; adapt shared prototype components.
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
export default function E12VueEnregistreeEtExport() {
    return (<div style={figmaStyle("bg-[#f5f7fa] relative size-full")} data-node-id="18:194" data-name="E12 — Vue enregistrée et export">
      <div style={figmaStyle("absolute content-stretch flex flex-col gap-[24px] items-start left-[292px] overflow-clip top-[144px] w-[1096px]")} data-node-id="18:195" data-name="Zone principale • Vue enregistrée" data-prototype-main="" data-main-left="292" data-main-top="144">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[11px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:1420">{`EXECUTIVE MBA  /  ADMINISTRATION`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[30px] w-[min-content]")} data-node-id="18:1421"><PrototypeText text={"\n          Vue enregistr\u00E9e et export\n        "}/></p>
        <div style={figmaStyle("[word-break:break-word] bg-[#e6f4ed] content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3565" data-name="✓ Vue enregistrée : Encadrement — Session 2028">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:3566"><PrototypeText text={"\n            \u2713 Vue enregistr\u00E9e : Encadrement \u2014 Session 2028\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3567"><PrototypeText text={"\n            La vue est r\u00E9utilisable par la coordination habilit\u00E9e. Les filtres et colonnes sont conserv\u00E9s.\n          "}/></p>
        </div>
        <div style={figmaStyle("bg-white content-stretch flex flex-col gap-[20px] items-start overflow-clip p-[24px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3568" data-name="Constructeur de vue">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[20px] w-[min-content]")} data-node-id="18:3569"><PrototypeText text={"\n            Combinez vos filtres\n          "}/></p>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:3570">{`Session 2028  ET  Statut = Recevable  ET  Collaborateurs encadrés ≥ 10`}</p>
          <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1048px]")} data-node-id="18:3571" data-name="Conditions de filtrage" data-prototype-row="">
            <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[340px]" libelle="Session : 2028 ▾"/>
            <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[340px]" libelle="Recevable ▾"/>
            <Filtre className="bg-[#fcf5e4] border border-[#d4ad4e] border-solid content-stretch flex items-start p-[12px] relative rounded-[6px] shrink-0 w-[340px]" libelle="Collaborateurs ≥ 10 ▾"/>
          </div>
          <Champ aide=" " className="[word-break:break-word] bg-white border border-[#dde4ed] border-solid content-stretch flex flex-col gap-[4px] items-start leading-[1.45] not-italic p-[12px] relative rounded-[6px] shrink-0 w-[1048px]" libelle="Nom de la vue *" valeur="Encadrement — Session 2028"/>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#0c1a3a] text-[17px] w-[min-content]")} data-node-id="18:3582"><PrototypeText text={"\n            Colonnes autoris\u00E9es\n          "}/></p>
          <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[14px] w-[min-content] whitespace-pre-wrap")} data-node-id="18:3583">
            <p style={figmaStyle("leading-[1.45] mb-0")}>{`☑ Identifiant du dossier    ☑ Candidat    ☑ Statut    ☑ Session`}</p>
            <p style={figmaStyle("leading-[1.45]")}>{`☑ Nombre de collaborateurs encadrés    ☐ E-mail    ☐ Dernière mise à jour`}</p>
          </div>
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.45] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:3584"><PrototypeText text={"\n            \u21B3 \u00AB Nombre de collaborateurs encadr\u00E9s \u00BB provient de la question publi\u00E9e en v1.3.\n          "}/></p>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col items-start leading-[1.45] not-italic overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3585" data-name="Tableau de configuration">
          <div style={figmaStyle("bg-[#edf1f6] content-stretch flex font-['Inter:Semi_Bold'] font-semibold gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#5a687d] text-[12px] w-[1096px]")} data-node-id="18:3586" data-name="En-têtes" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3587" data-prototype-row=""><PrototypeText text={"\n              Dossier\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3588" data-prototype-row=""><PrototypeText text={"\n              Candidat\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3589" data-prototype-row=""><PrototypeText text={"\n              Session\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3590" data-prototype-row=""><PrototypeText text={"\n              Statut\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3591" data-prototype-row=""><PrototypeText text={"\n              Collaborateurs\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3592" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3593" data-prototype-row=""><PrototypeText text={"\n              EMBA-028\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3594" data-prototype-row=""><PrototypeText text={"\n              Nora Berrada\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3595" data-prototype-row=""><PrototypeText text={"\n              2028\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3596" data-prototype-row=""><PrototypeText text={"\n              Recevable\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3597" data-prototype-row=""><PrototypeText text={"\n              18\n            "}/></p>
          </div>
          <div style={figmaStyle("bg-white border-[#dde4ed] border-[0.5px] border-solid content-stretch flex font-['Inter:Regular'] font-normal gap-[16px] items-start overflow-clip p-[16px] relative rounded-[8px] shrink-0 text-[#0c1a3a] text-[13px] w-[1096px]")} data-node-id="18:3598" data-name="Ligne de configuration" data-prototype-row="">
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3599" data-prototype-row=""><PrototypeText text={"\n              EMBA-031\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3600" data-prototype-row=""><PrototypeText text={"\n              Omar Tahiri\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3601" data-prototype-row=""><PrototypeText text={"\n              2028\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3602" data-prototype-row=""><PrototypeText text={"\n              Recevable\n            "}/></p>
            <p style={figmaStyle("flex-[1_0_0] min-w-px relative")} data-node-id="18:3603" data-prototype-row=""><PrototypeText text={"\n              25\n            "}/></p>
          </div>
        </div>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#5a687d] text-[12px] w-[min-content]")} data-node-id="18:3604">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"2 r\u00E9sultats \u00B7 Donn\u00E9es de d\u00E9monstration"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"EMBA-014 n\u2019est pas inclus : sa session 2027 conserve la version 1.2, sans cette question."}/></p>
        </div>
        <div style={figmaStyle("content-stretch flex gap-[12px] items-start overflow-clip relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3605" data-name="Actions disponibles" data-prototype-row="">
          <Bouton className="bg-[#0c1a3a] content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Enregistrer la vue"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="CSV" style="Secondaire"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="Excel" style="Secondaire"/>
          <Bouton className="bg-white border border-[#dde4ed] border-solid content-stretch flex items-center justify-center p-[12px] relative rounded-[6px] shrink-0 w-[175px]" libelle="PDF" style="Secondaire"/>
        </div>
        <div style={figmaStyle("[word-break:break-word] bg-white content-stretch flex flex-col gap-[8px] items-start leading-[1.45] not-italic overflow-clip p-[20px] relative rounded-[8px] shrink-0 w-[1096px]")} data-node-id="18:3614" data-name="Export de la vue disponible">
          <p style={figmaStyle("font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[#0c1a3a] text-[16px] w-full")} data-node-id="18:3615"><PrototypeText text={"\n            Export de la vue disponible\n          "}/></p>
          <p style={figmaStyle("font-['Inter:Regular'] font-normal relative shrink-0 text-[#5a687d] text-[14px] w-full")} data-node-id="18:3616"><PrototypeText text={"\n            2 lignes \u00B7 5 colonnes autoris\u00E9es \u00B7 CSV, Excel ou PDF. T\u00E9l\u00E9chargement simul\u00E9 dans ce prototype.\n          "}/></p>
        </div>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex gap-[24px] h-[88px] items-center left-0 overflow-clip p-[16px] top-0 w-[1440px]")} data-node-id="18:1393" data-name="En-tête institutionnel" data-prototype-row="">
        <div style={figmaStyle("bg-[#0c1a3a] content-stretch flex flex-col items-start overflow-clip p-[3px] relative shrink-0 w-[88px]")} data-node-id="18:1394" data-name="Logo officiel">
          <MarqueLogoOfficielIscae className="h-[53.3px] relative shrink-0 w-[82px]"/>
        </div>
        <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[18px] text-white whitespace-pre-wrap")} data-node-id="18:1396" data-prototype-row="">{`ISCAE  /  EMBA Companion`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal h-[20px] leading-[1.45] not-italic relative shrink-0 text-[#dde4ed] text-[12px] w-[335px] whitespace-pre-wrap")} data-node-id="18:1397">{`Données de démonstration  ·  Session 2028`}</p>
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium h-[20px] leading-[1.45] not-italic relative shrink-0 text-[13px] text-white w-[170px]")} data-node-id="18:1398"><PrototypeText text={"\n          Administration\n        "}/></p>
      </div>
      <div style={figmaStyle("absolute bg-[#0c1a3a] content-stretch flex flex-col gap-[10px] h-[1186px] items-start left-0 overflow-clip p-[20px] top-[88px] w-[248px]")} data-node-id="18:1399" data-name="Navigation • Administration">
        <p style={figmaStyle("[word-break:break-word] font-['Inter:Bold'] font-bold leading-[1.45] min-w-full not-italic relative shrink-0 text-[#d4ad4e] text-[11px] w-[min-content]")} data-node-id="18:1400"><PrototypeText text={"\n          ADMINISTRATION\n        "}/></p>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1401" data-name="Lien • Liste" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1402" data-prototype-row=""><PrototypeText text={"\n            Candidatures\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1403" data-name="Lien • Sessions" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1404" data-prototype-row=""><PrototypeText text={"\n            Sessions et \u00E9preuves\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1405" data-name="Lien • Affectation" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1406" data-prototype-row=""><PrototypeText text={"\n            Affectations\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1407" data-name="Lien • Présences" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1408" data-prototype-row=""><PrototypeText text={"\n            Pr\u00E9sences et incidents\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1409" data-name="Lien • Résultats attente" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1410" data-prototype-row=""><PrototypeText text={"\n            Suivi et r\u00E9sultats\n          "}/></p>
        </button>
        <button style={figmaStyle("bg-[#243454] border border-[#d4ad4e] border-solid content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1411" data-name="Lien • Vues" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[1.45] min-w-px not-italic relative text-[#d4ad4e] text-[13px] text-left")} data-node-id="18:1412" data-prototype-row=""><PrototypeText text={"\n            Vues et exports\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1413" data-name="Lien • Config" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1414" data-prototype-row=""><PrototypeText text={"\n            Configuration\n          "}/></p>
        </button>
        <button style={figmaStyle("content-stretch cursor-pointer flex items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1415" data-name="Lien • Comptes" type="button" data-demo-action="" data-prototype-row="">
          <p style={figmaStyle("[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[1.45] min-w-px not-italic relative text-[#dde4ed] text-[13px] text-left")} data-node-id="18:1416" data-prototype-row=""><PrototypeText text={"\n            Comptes et r\u00F4les\n          "}/></p>
        </button>
        <div style={figmaStyle("[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#b7c4d9] text-[11px] w-[min-content]")} data-node-id="18:1417">
          <p style={figmaStyle("leading-[1.45] mb-0")}><PrototypeText text={"SESSION DE D\u00C9MONSTRATION"}/></p>
          <p style={figmaStyle("leading-[1.45]")}><PrototypeText text={"Concours \u00E9crit et oral uniquement"}/></p>
        </div>
        <button style={figmaStyle("content-stretch cursor-pointer flex flex-col items-start overflow-clip p-[12px] relative shrink-0 w-[208px]")} data-node-id="18:1418" data-name="Lien • Couverture" type="button" data-demo-action="">
          <p style={figmaStyle("[word-break:break-word] font-['Inter:Medium'] font-medium leading-[1.45] not-italic relative shrink-0 text-[#d4ad4e] text-[12px] text-left w-full")} data-node-id="18:1419"><PrototypeText text={"\n            \u2190 Parcours de d\u00E9monstration\n          "}/></p>
        </button>
      </div>
    </div>);
}
