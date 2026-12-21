import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoKelioSanarioEndoprotezavimo: ConditionPage = {
  slug: "reabilitacija-po-kelio-sanario-endoprotezavimo",
  section: "atsistatymas-po-operaciju",
  navTitle: "Kelio sąnario keitimas",
  meta: {
    title: "Reabilitacija po kelio sąnario keitimo Vilniuje",
    description: "Po kelio sąnario endoprotezavimo svarbu atkurti tiesimą, saugiai vaikščioti ir lipti laiptais. Ką stebėti namuose ir kada kreiptis skubiai.",
  },
  conditionName: "Būklė po kelio sąnario endoprotezavimo",
  hero: {
    h1: "Po kelio sąnario keitimo",
    lead: "Treniruojame kelio tiesimą žengiant, atsistojimą nuo kėdės ir lipimą laiptais. Prieš registruodamiesi pasitikslinkite, ar šiame gijimo etape jums tinka ambulatorinė kineziterapija.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl po operacijos sunku atsistoti",
    paragraphs: [
      "Endoprotezu pakeičiami pažeisti sąnario paviršiai. Tinimas ir skausmas gali apsunkinti šlaunies raumenų darbą. Jei dar prieš operaciją ilgai saugojote koją, stojantis kūno svoris gali ir toliau krypti į kitą pusę.",
      "Vien iš lenkimo kampo sunku spręsti apie pažangą. Svarbu ir tai, kiek nueinate, ar galite atsikelti nuo kėdės ir kaip jaučiatės kitą rytą.",
    ],
  },
  when: {
    items: [
      "Grįžus iš ligoninės sunku judėti tarp kambarių ar įveikti laiptus.",
      "Einant kelis lieka sulenktas, žingsnis trumpas.",
      "Norite palaipsniui grįžti prie ilgesnių pasivaikščiojimų.",
    ],
  },
  assess: [
    {
      lead: "Dienos krūvis.",
      text: "Aptariame gydytojo rekomendacijas, vaikščiojimo trukmę, poilsį ir tinimo pokyčius.",
    },
    {
      lead: "Atrama.",
      text: "Tikriname, kaip tiesiate bei lenkiate kelį, stojatės ir naudojatės vaikštyne ar ramentais.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Pirmi žingsniai namuose.",
        text: "Deriname trumpus pasivaikščiojimus, poilsį ir ligoninėje parodytus judesius.",
      },
      {
        title: "Daugiau savarankiškumo.",
        text: "Stojamės nuo kėdės, žengdami tiesiame kelį, laiptais lipame laikydamiesi turėklo.",
      },
      {
        title: "Ilgesni atstumai.",
        text: "Jėgos bei ištvermės grįžimas gali užtrukti kelis mėnesius ar ilgiau. Ėjimo atstumą didiname stebėdami, kaip po krūvio keičiasi tinimas ir eisena.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Pasiruoškite tvirtą kėdę su porankiais ir pašalinkite iš praėjimo kliūtis. Į vizitą atsineškite naudojamą ėjimo priemonę ir išrašą.",
  ],
  urgent: {
    note: "",
    items: [
      "Jeigu kelis vis labiau kaista, rausta ir skauda ar staiga nebegalite remtis koja, nedelsdami kreipkitės į operavusį skyrių ar skubiosios pagalbos skyrių.",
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
      q: "Ar reikia per jėgą sulenkti kelį iki konkretaus kampo?",
      a: "Ne. Judesį lavinkite pagal gautus nurodymus. Jei judesių vis mažėja, susisiekite su gydymo komanda.",
    },
    {
      q: "Ar galiu vaikščioti be ramentų, jei nebeskauda?",
      a: "Atsisakyti atramos priemonės verta tuomet, kai tai leidžiama ir galite saugiai eiti, nesisverdami į šoną.",
    },
    {
      q: "Ar privatus vizitas pakeičia paskirtą reabilitaciją ligoninėje?",
      a: "Ne. Jei paskirta stacionarinė reabilitacija ar reikia pagalbos saugiai persėdant, tolesnę priežiūrą pirmiausia suderinkite su jus gydančia komanda.",
    },
  ],
  sources: [
    {
      authors: "NHS.",
      title: "Recovering from a knee replacement",
      url: "https://www.nhs.uk/tests-and-treatments/knee-replacement/recovery/",
    },
    {
      authors: "NHS.",
      title: "Complications of a knee replacement",
      url: "https://www.nhs.uk/tests-and-treatments/knee-replacement/complications/",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/kelio-artroze", label: "Kelio artrozė" },
    { href: "/ka-gydome/kelio-skausmas", label: "Kelio skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
