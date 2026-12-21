import type { ConditionPage } from "./types";
import { NHS_DVT, LT_EMERGENCY } from "./sources";

export const pakinklioBeikerioCista: ConditionPage = {
  slug: "pakinklio-beikerio-cista",
  section: "kelio-skausmas",
  navTitle: "Pakinklio (Beikerio) cista",
  meta: {
    title: "Beikerio cista: kodėl tinsta pakinklis? | ReaMed",
    description: "Už kelio atsirado guzelis ar tempia pakinklį? Kada kreiptis dėl Beikerio cistos, kuo gali padėti judesys ir kodėl svarbu įvertinti blauzdos tinimą.",
  },
  conditionName: "Pakinklio cista",
  hero: {
    h1: "Pakinklio (Beikerio) cista",
    lead: "Jei guzelį užčiuopėte pirmą kartą, parodykite jį gydytojui. Kai cista patvirtinta, o pakinklį tempia pritūpus ar po ilgesnio ėjimo, mažiname kelio dirginimą ir atkuriame judėjimą. Staiga patinusią ir skaudančią blauzdą reikia įvertinti skubiai.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Iš kur pakinklyje atsiranda skysčio",
    paragraphs: [
      "Kai kelio sąnarys sudirgęs, jame gali susikaupti daugiau skysčio. Dalis jo patenka į už kelio esantį tepalinį maišelį. Suaugusiesiems tai gali būti susiję su [kelio artroze](/ka-gydome/kelio-artroze) arba menisko pažeidimu.",
      "Cista gali kisti, kartais ji visai netrukdo. Sprendžiant, ką daryti toliau, svarbu, kas vyksta pačiame sąnaryje ir kiek simptomai riboja kasdienybę.",
    ],
  },
  when: {
    items: [
      "Vengiate sulenkti kelį sėsdami į automobilį.",
      "Po kelių aktyvesnių dienų vėl sunku lipti laiptais.",
    ],
  },
  assess: [
    {
      lead: "Tinimo eiga.",
      text: "Klausiame, ar pokytis įvyko staiga, ar blauzda tapo skausminga ir šilta. Įtarus trombozę, pratimus atidedame.",
    },
    {
      lead: "Kelio funkcija.",
      text: "Stebime ėjimą, tiesimą bei lenkimą ir kaip kelis toleruoja atsistojimą nuo kėdės.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip mažinti kelio dirginimą",
    items: [
      {
        title: "Pirmiausia mažiname dirginimą.",
        text: "Ilgą pasivaikščiojimą galima padalyti į trumpesnius. Laikinai sumažiname lenkimo gylį, kuris sukelia spaudimą.",
      },
      {
        title: "Atkuriame judėjimą.",
        text: "Parenkame kelio judesius ir šlaunies stiprinimo pratimus, atsižvelgdami į pagrindinę kelio problemą.",
      },
      {
        title: "Stebime pokytį.",
        text: "Vertiname, ar lengviau judėti ir rečiau tinsta kelis. Cistos dydis gali keistis lėčiau. Jei darinys didėja, reikalinga pakartotinė gydytojo apžiūra.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Nespauskite ir nebandykite pradurti guzelio. Užsirašykite, po kokios veiklos didėja spaudimas pakinklyje.",
  ],
  urgent: {
    note: "",
    items: [
      "Staiga sustiprėjus blauzdos skausmui ar tinimui, pakitus odos spalvai ar temperatūrai, nedelsdami kreipkitės medicinos pagalbos. Plyšusios cistos ir giliųjų venų trombozės namuose patikimai atskirti negalima.",
      "Jei kartu atsirado dusulys, krūtinės skausmas ar alpstate, skambinkite 112.",
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "erikas-jatkauskas", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar cistą būtina pašalinti?",
      a: "Dažnai ji sumažėja savaime arba gydant kelio ligą. Dėl skysčio ištraukimo ar kitų procedūrų sprendžia gydytojas.",
    },
    {
      q: "Ar galima vaikščioti?",
      a: "Jei priežastis žinoma, nėra naujo blauzdos tinimo ir gydytojas neribojo krūvio, rinkitės atstumą, po kurio simptomai nestiprėja.",
    },
    {
      q: "Ar pratimai panaikins cistą?",
      a: "Pratimai gali pagerinti kelio funkciją. Negalima pažadėti, kad dėl jų skysčio sankaupa išnyks.",
    },
  ],
  sources: [
    { authors: "NHS.", title: "Baker's cyst", url: "https://www.nhs.uk/conditions/bakers-cyst/" },
    NHS_DVT,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/menisko-plysimas", label: "Menisko plyšimas" },
    { href: "/ka-gydome/kelio-skausmas", label: "Kelio skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
