import type { ConditionPage } from "./types";
import { CUH_OLECRANON, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoAlkunkaulioAtaugosLuzioOperacijos: ConditionPage = {
  slug: "reabilitacija-po-alkunkaulio-ataugos-luzio-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Alkūnkaulio ataugos lūžio operacija",
  meta: {
    title: "Alkūnkaulio ataugos lūžio operacija ir reabilitacija",
    description: "Kaip po alkūnkaulio ataugos fiksacijos atkurti alkūnės judesius, kada galima remtis ranka ir kodėl svarbu saugoti alkūnės galą.",
  },
  conditionName: "Operuotas alkūnkaulio ataugos lūžis",
  hero: {
    h1: "Po alkūnės lūžio operacijos",
    lead: "Sunku pavalgyti ar susišukuoti, nes alkūnė dar nesilenkia iki galo? Per vizitą parodysime, kaip ją mankštinti pagal chirurgo nurodymus.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kada galima remtis ranka?",
    paragraphs: [
      "Po alkūnkaulio ataugos lūžio operacijos chirurgas gali leisti judinti alkūnę, bet dar kurį laiką neleisti remtis ta ranka, pavyzdžiui, stojantis nuo kėdės.",
      "Alkūnkaulio atauga yra kietas, po oda apčiuopiamas alkūnės galas. Čia tvirtinasi trigalvis žasto raumuo, kuris tiesia alkūnę. Lūžus ataugai gali būti pažeistas ir sąnarinis paviršius.",
      "Operacijos metu kaulo dalys sutvirtinamos. Alkūnė linkusi greitai stingti, todėl gydytojas gali leisti atsargius judesius dar prieš kaului visiškai suaugant.",
    ],
  },
  when: {
    items: [
      "Tiesiant ranką norisi padėti sau visu petimi.",
      "Nežinote, kaip saugiai persėsti nesiremiant ta ranka.",
    ],
  },
  assess: [
    {
      lead: "Jūsų išrašas.",
      text: "Kartu peržiūrime ir patikriname, ar ribojamas lenkimas, kada galite tiesti ranką savo jėga, kada su pasipriešinimu ir kada remtis delnu.",
    },
    {
      lead: "Kasdienės užduotys.",
      text: "Įvertiname alkūnės judesius, dilbio pasukimą, plaštakos tinimą ir pirštų jutimus.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Pradžia.",
        text: "Parenkame padėtį, kurioje ranka prilaikoma, o alkūnės galas nespaudžiamas. Mokomės judėti leidžiamomis kryptimis.",
      },
      {
        title: "Savarankiškas judesys.",
        text: "Didiname pasiekiamą atstumą valgant, rengiantis ir šukuojantis. Stebime, ar judesys vyksta per alkūnę.",
      },
      {
        title: "Atrama ir jėga.",
        text: "Chirurgui patvirtinus, kad fiksacija atlaikys krūvį, laipsniškai grąžiname stūmimą ir daiktų kėlimą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Nesiremkite operuota alkūne į kietą stalą. Jei naudojate ramentus dėl kitos traumos, prieš remdamiesi šia ranka aptarkite alternatyvą su gydytoju.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei po naujos traumos staiga nebegalite ištiesti alkūnės, plaštaka pabąla, šąla ar tirpsta, nedelsdami vykite į skubiosios pagalbos skyrių.",
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Kodėl jaučiu metalą po oda?",
      a: "Alkūnės galą dengia plonas audinių sluoksnis. Jei metalas dirgina odą ar vietą vis labiau skauda, kreipkitės į chirurgą.",
    },
    {
      q: "Ar galiu tiesinti ranką su svarmeniu?",
      a: "Tik gavę aiškų leidimą. Svarmuo padidina trigalvio raumens trauką ties gyjančia atauga.",
    },
    {
      q: "Ar vėl galėsiu visiškai ištiesti alkūnę?",
      a: "Tai priklauso nuo sąnario pažeidimo ir gijimo. Nedidelis tiesimo trūkumas gali likti, tad vertiname ir tai, kaip sekasi naudotis ranka kasdien.",
    },
  ],
  sources: [
    {
      authors: "Kloen P, Ring D.",
      title: "AO Surgery Reference. Bridge plate for Ulna, articular, olecranon. Postoperative treatment following ORIF",
      url: "https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/proximal-forearm/ulna-articular-olecranon/bridge-plate",
    },
    {
      authors: "American Academy of Orthopaedic Surgeons.",
      title: "Elbow (Olecranon) Fractures",
      url: "https://www.orthoinfo.org/bodypart/elbow/elbow-olecranon-fractures",
    },
    CUH_OLECRANON,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/alkunes-sustingimas-po-traumos", label: "Alkūnės sustingimas po traumos" },
    { href: "/ka-gydome/alkunes-ir-rieso-skausmas", label: "Alkūnės ir riešo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
