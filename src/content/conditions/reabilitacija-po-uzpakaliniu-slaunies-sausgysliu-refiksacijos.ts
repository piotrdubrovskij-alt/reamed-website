import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoUzpakaliniuSlauniesSausgysliuRefiksacijos: ConditionPage = {
  slug: "reabilitacija-po-uzpakaliniu-slaunies-sausgysliu-refiksacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Užpakalinių šlaunies sausgyslių refiksacija",
  meta: {
    title: "Šlaunies sausgyslių refiksacija ir reabilitacija",
    description: "Kaip saugoti prie sėdynkaulio pritvirtintas sausgysles sėdint, einant ir lenkiantis? Kada galima grįžti prie stiprinimo ir bėgimo.",
  },
  conditionName: "Būklė po proksimalinių užpakalinių šlaunies sausgyslių refiksacijos",
  hero: {
    h1: "Po užpakalinių šlaunies sausgyslių refiksacijos",
    lead: "Prie sėdynkaulio pritvirtintas sausgysles pernelyg įtempti gali net pasilenkimas prie tiesios kojos maunantis kojinę. Parodome, kaip atsisėsti ir apsiauti batus neviršijant leistino klubo lenkimo.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kuo ši trauma skiriasi nuo raumens patempimo",
    paragraphs: [
      "Užpakalinės šlaunies raumenys padeda lenkti kelį ir tiesti klubą. Kai sausgyslė atplyšta nuo kaulo ties sėdmeniu, ją kartais reikia pritvirtinti chirurgiškai. Gyjant svarbus ir klubo, ir kelio kampas.",
      "Po [šlaunies raumens patempimo](/ka-gydome/slaunies-dvigalvio-raumens-patempimas) taikyta tempimo programa iš karto po refiksacijos netinka.",
    ],
  },
  when: {
    items: [
      "Neaišku, kaip atsisėsti neviršijant leistino klubo lenkimo.",
      "Mokotės eiti su ramentais ar įtvaru.",
      "Chirurgas leido stiprinti raumenis, tačiau nedrąsu ilginti žingsnį.",
    ],
  },
  assess: [
    {
      lead: "Operacijos apimtis.",
      text: "Aptariame, kurios sausgyslės pritvirtintos, kiek leidžiama lenkti klubą, remtis koja ir aktyviai lenkti kelį.",
    },
    {
      lead: "Judėjimo įpročiai.",
      text: "Stebime žingsnio ilgį, persėdimą ir dubens padėtį. Klausiame, ar nėra naujo tirpimo žemyn koja.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Apsauga.",
        text: "Parenkame tinkamą sėdynės aukštį ir būdą apsiauti batus. Vengiame ankstyvo stipraus tempimo.",
      },
      {
        title: "Stiprinimas.",
        text: "Gavę leidimą, pamažu įtraukiame užpakalinius šlaunies raumenis. Krūvį ir judesio amplitudę didiname atskirai.",
      },
      {
        title: "Bėgimas.",
        text: "Pirmiausia reikia patogiai eiti ir valdyti koją atliekant jėgos pratimus. Greitas bėgimas ir staigus įsibėgėjimas yra vėlesni, atskirai vertinami tikslai.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Pasitikrinkite, ar išraše yra sėdėjimo trukmės ar klubo kampo apribojimų. Nebandykite pasiekti pėdos tiesia koja, kad patikrintumėte lankstumą.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei po slystelėjimo pajutote naują trakštelėjimą ties sėdmeniu ir staigų silpnumą, skubiai susisiekite su chirurgu. Staiga nusilpus pėdai ar praradus jutimą, vykite į skubiosios pagalbos skyrių.",
      BLOOD_WARNING,
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Kodėl sunku sėdėti net nejudant?",
      a: "Sėdint spaudžiama operuota vieta ties sėdynkauliu, o klubo sulenkimas keičia sausgyslių įtampą.",
    },
    {
      q: "Jei jaučiu tempimą, ar verta tempti šlaunies raumenis?",
      a: "Ne. Ankstyvuoju laikotarpiu net įprastas pasilenkimas gali pernelyg įtempti refiksuotą sausgyslę.",
    },
    {
      q: "Kada galima vėl sprintuoti?",
      a: "Tai paprastai užtrunka mėnesius. Sprendžiame pagal gijimą, kojų jėgą ir tai, kaip toleruojate palaipsniui greitėjančias bėgimo atkarpas.",
    },
  ],
  sources: [
    {
      authors: "The Ohio State University Wexner Medical Center.",
      title: "Proximal Hamstring Avulsion Repair Clinical Practice Guideline",
      url: "https://medicine.osu.edu/-/media/files/medicine/departments/sports-medicine/medical-professionals/hip/proximal-hamstring-repair-2019.pdf",
    },
    {
      authors: "The Ohio State University Wexner Medical Center.",
      title: "Proximal Hamstring Injuries",
      url: "https://wexnermedical.osu.edu/orthopedics/hip/proximal-hamstring-injuries",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/slaunies-dvigalvio-raumens-patempimas",
      label: "Šlaunies dvigalvio raumens patempimas",
    },
    { href: "/ka-gydome/klubo-ir-kirksnies-skausmas", label: "Klubo ir kirkšnies skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
