import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoDubensLuzioFiksacijos: ConditionPage = {
  slug: "reabilitacija-po-dubens-luzio-fiksacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Dubens lūžio fiksacija",
  meta: {
    title: "Dubens lūžio fiksacija ir judėjimas po operacijos",
    description: "Kaip po dubens lūžio operacijos persėsti, atsistoti ir pradėti vaikščioti? Kodėl gydytojas kiekvienai kojai gali skirti skirtingą atramą.",
  },
  conditionName: "Būklė po dubens žiedo lūžio fiksacijos",
  hero: {
    h1: "Po dubens lūžio fiksacijos",
    lead: "Pirmą tikslą parenkame pagal tai, kiek leidžiama remtis kiekviena koja. Vienam tai žingsniai su ramentais, kitam saugus persėdimas iš lovos į vežimėlį.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kaip lūžis keičia atramą",
    paragraphs: [
      "Dubens žiedas perduoda kūno svorį kojoms. Gijimo planas priklauso nuo to, kurios žiedo dalys pažeistos, kaip jos sutvirtintos ir ar kartu sužeista klubo sąnario duobė arba kiti audiniai.",
      "Jei abiejų kojų atrama ribota, vien ramentų gali neužtekti. Dar ligoninėje verta su komanda aptarti namų laiptus, lovos aukštį ir pagalbą prausiantis.",
    ],
  },
  when: {
    items: [
      "Sunku pasiversti lovoje ar persėsti laikantis paskirtų ribų.",
      "Leista daugiau remtis, bet bijote perkelti svorį į vieną pusę.",
      "Trumpą atstumą įveikiate, tačiau einant ilgiau greitai pavargstate.",
    ],
  },
  assess: [
    {
      lead: "Apribojimai kiekvienai kojai.",
      text: "Aptariame gydytojo išrašą, leistinas padėtis ir ar reikia kito žmogaus pagalbos.",
    },
    {
      lead: "Judėjimas namuose.",
      text: "Vertiname, kaip persėdate, kokia priemonė suteikia pakankamai atramos ir ar galite ja saugiai apsisukti.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Pirmas tikslas.",
        text: "Parenkame tinkamą perkėlimo būdą ir leistus judesius, kol kaulai gyja.",
      },
      {
        title: "Atnaujinus atramą.",
        text: "Po kontrolės mokomės perkelti svorį ir žengti neviršijant chirurgų nustatytų ribų.",
      },
      {
        title: "Grįžimas į kasdienybę.",
        text: "Treniruojame sėdmenų jėgą, stabilumą posūkiuose ir ištvermę. Vertiname, ar jau saugu išeiti iš namų be palydos.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Užsirašykite kiekvienai kojai skirtus apribojimus. Jei negalite saugiai persėsti ar atvykti į kliniką, aptarkite tinkamą priežiūros vietą su gydančia komanda.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei atsirado kraujo šlapime, negalite pasišlapinti, naujai tirpsta tarpvietė ar stipriai skauda pilvą, nedelsdami kreipkitės skubios pagalbos. Jei būklė staiga blogėja, skambinkite 112.",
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
      q: "Ar sėdėti galima, kai dar negaliu vaikščioti?",
      a: "Sėdėjimo ir atramos apribojimai gali skirtis. Vadovaukitės išrašu ir aptarkite tinkamą padėtį bei trukmę.",
    },
    {
      q: "Ar visi dubens lūžiai gydomi vienodai?",
      a: "Ne. Stabiliam neoperuotam lūžiui skirtas rekomendacijas po dubens žiedo fiksacijos taikyti gali būti nesaugu.",
    },
    {
      q: "Kada galima pradėti pratimus?",
      a: "Kai gydymo komanda nurodo, kokie judesiai leidžiami. Kai kuriuos pratimus galima atlikti lovoje dar iki leidimo vaikščioti.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Pelvic Fractures",
      url: "https://www.cuh.nhs.uk/patient-information/pelvic-fractures/",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Exercises after a Pelvic Fracture",
      url: "https://www.cuh.nhs.uk/patient-information/exercises-after-a-pelvic-fracture/",
    },
    {
      authors: "MSD Manual.",
      title: "Pelvic Fractures",
      url: "https://www.msdmanuals.com/home/injuries-and-poisoning/fractures/pelvic-fractures",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/reabilitacija-po-slaunikaulio-luzio-fiksacijos",
      label: "Šlaunikaulio lūžio fiksacija",
    },
    { href: "/ka-gydome/klubo-ir-kirksnies-skausmas", label: "Klubo ir kirkšnies skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
