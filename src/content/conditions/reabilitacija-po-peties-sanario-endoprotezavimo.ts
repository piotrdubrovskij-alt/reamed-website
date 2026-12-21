import type { ConditionPage } from "./types";
import { UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoPetiesSanarioEndoprotezavimo: ConditionPage = {
  slug: "reabilitacija-po-peties-sanario-endoprotezavimo",
  section: "atsistatymas-po-operaciju",
  navTitle: "Peties sąnario keitimas",
  meta: {
    title: "Peties sąnario keitimas ir reabilitacija Vilniuje",
    description: "Kaip po peties endoprotezavimo apsirengti, atsistoti ir vėl naudotis ranka? Kodėl svarbu žinoti protezo tipą ir chirurgo nustatytas judesių ribas.",
  },
  conditionName: "Būklė po peties sąnario endoprotezavimo",
  hero: {
    h1: "Po peties sąnario keitimo",
    lead: "Parodome, kaip atsikelti ir persėsti nesiremiant operuota ranka. Kokie judesiai saugūs, priklauso nuo protezo tipo ir operuotų sausgyslių. Prieš registruodamiesi pasitikslinkite, ar jau tinka ambulatorinis vizitas.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kuo skiriasi peties protezai",
    paragraphs: [
      "Anatominis protezas atkartoja įprastą sąnario formą. Atvirkštinio protezo rutulinė dalis tvirtinama prie mentės, o įdubusi dalis prie žastikaulio. Tuomet keliant ranką itin svarbus deltinis raumuo.",
      "Išraše ieškokite, ar galite ranką kelti patys, prilaikyti kita ranka, ar kol kas judinti tik su pagalba. Kai kurios padėtys, pavyzdžiui, siekimas už nugaros, gali būti laikinai ribojamos.",
    ],
  },
  when: {
    items: [
      "Sunku apsivilkti marškinius ir nusiprausti laikantis apribojimų.",
      "Neaišku, kada ranką galima kelti savarankiškai, o kada reikia pagalbos.",
      "Leista naudoti ranką, bet keliant puodelį petys greitai pavargsta.",
    ],
  },
  assess: [
    {
      lead: "Operacijos ypatumai.",
      text: "Tikriname, koks protezas įdėtas, ar buvo siūtos sausgyslės ir kokių judesių kol kas vengti.",
    },
    {
      lead: "Savarankiškumas.",
      text: "Aptariame, kuria ranka remiatės stodamiesi ir kaip naudojate rankos laikiklį. Įvertiname leistinus judesius.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Apsauga.",
        text: "Ieškome patogios dilbio atramos ir būdo persėsti neperkeliant kūno svorio ant operuoto peties.",
      },
      {
        title: "Rankos valdymas.",
        text: "Kai leidžiama, pereiname prie savarankiškų judesių. Pradedame nuo lengvų užduočių arti kūno.",
      },
      {
        title: "Jėga.",
        text: "Per kelis mėnesius užduotys keičiasi pagal rankos valdymą. Kokį svorį galima kelti ilgainiui, aptarkite su chirurgu.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Dažnai naudojamus daiktus padėkite lengvai pasiekiamame aukštyje. Jei vaikštote su vaikštyne, iš anksto aptarkite, kaip judėti neapkraunant peties.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei petys staiga pakeitė formą, stipriai suskaudo ir nebegalite pajudinti rankos arba plaštaka šąla, nedelsdami vykite į skubiosios pagalbos skyrių.",
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar galiu pasiremti ranka stodamasis iš fotelio?",
      a: "Tai gali stipriai apkrauti petį. Kol chirurgas neleido remtis, rinkitės aukštesnę sėdynę ir paprašykite pagalbos.",
    },
    {
      q: "Ar tinka pratimai po rotatorių manžetės operacijos?",
      a: "Jie gali neatitikti protezo tipo ir jūsų judesių apribojimų. Naudokite po šios operacijos skirtą programą.",
    },
    {
      q: "Kada vėl pasieksiu viršutinę lentyną?",
      a: "Pasiekiamas aukštis priklauso nuo peties būklės prieš operaciją, protezo ir raumenų veiklos. Pirmiausia tikriname, kaip valdote ranką be svorio.",
    },
  ],
  sources: [
    {
      authors: "North Tees and Hartlepool NHS Foundation Trust.",
      title: "Reverse shoulder arthroplasty",
      url: "https://www.nth.nhs.uk/resources/reverse-shoulder-arthroplasty/",
    },
    {
      authors: "Royal Berkshire NHS Foundation Trust.",
      title: "Physiotherapy / Reversed geometry shoulder replacement",
      url: "https://www.royalberkshire.nhs.uk/media/usdnnofb/reverse-geometry-shoulder-replacement-discharge-advice_aug24.pdf",
    },
    {
      authors: "North Tees and Hartlepool NHS Foundation Trust.",
      title: "Post-op physiotherapy videos and protocol",
      url: "https://www.nth.nhs.uk/services/trauma-orthopaedics/upper-limb/post-op-physiotherapy/",
    },
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/peties-sanario-artroze", label: "Peties sąnario artrozė" },
    { href: "/ka-gydome/peties-problemos", label: "Peties skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
