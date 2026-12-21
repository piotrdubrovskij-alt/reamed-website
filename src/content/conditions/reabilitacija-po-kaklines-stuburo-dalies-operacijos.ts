import type { ConditionPage } from "./types";
import { UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING, SPINE_WARNING } from "./recovery-warnings";

export const reabilitacijaPoKaklinesStuburoDaliesOperacijos: ConditionPage = {
  slug: "reabilitacija-po-kaklines-stuburo-dalies-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Kaklinės stuburo dalies operacija",
  meta: {
    title: "Kaklinės stuburo dalies operacija ir atsistatymas",
    description: "Ko tikėtis po kaklo slankstelių operacijos? Rijimo pokyčiai, rankų jutimai, vaikščiojimas, apykaklė ir saugus grįžimas prie darbo.",
  },
  conditionName: "Būklė po kaklinės stuburo dalies dekompresijos ar stabilizacijos",
  hero: {
    h1: "Po kaklinės stuburo dalies operacijos",
    lead: "Stebime rankų jėgą, pirštų miklumą ir eiseną, o kaklo judesius pradedame tik chirurgui leidus. Jei po operacijos sunkėja kvėpavimas, skambinkite 112.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Ką svarbu žinoti apie atliktą operaciją",
    paragraphs: [
      "Atliekant dekompresiją atlaisvinamos nervų šaknelės arba nugaros smegenys. Kartais slanksteliai kartu sutvirtinami. Jei paskirta apykaklė, ji gali riboti kaklo judesius net tada, kai skausmas jau nedidelis.",
      "Po operacijos per priekinę kaklo dalį gali laikinai pasikeisti balsas ar būti sunkiau ryti. Apie naujus ar stiprėjančius rijimo sunkumus nedelsdami praneškite gydymo komandai.",
    ],
  },
  when: {
    items: [
      "Po išrašymo neaišku, kaip patogiai atsikelti ar atsisėsti prie stalo.",
      "Rankos simptomai pamažu mažėja, bet sunku rašyti ar užsisegti sagas.",
      "Leista atnaujinti veiklą, tačiau vaikštant dar reikia atramos.",
    ],
  },
  assess: [
    {
      lead: "Operacijos nurodymai.",
      text: "Patikriname, ar kaklas stabilizuotas, kokie leistini judesiai ir kada numatyta kontrolė.",
    },
    {
      lead: "Rankos ir eisena.",
      text: "Lyginame abiejų rankų jėgą, jutimus ir tikslius pirštų judesius. Stebime pusiausvyrą sukantis visu kūnu.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Grįžus namo.",
        text: "Parenkame saugų ėjimo atstumą ir rankų atramą sėdint. Kaklo judesių nepradedame be leidimo.",
      },
      {
        title: "Kasdienės užduotys.",
        text: "Deriname lengvas rankų užduotis su poilsiu, pritaikome ekrano aukštį ir leistus pečių judesius.",
      },
      {
        title: "Vėlesnis etapas.",
        text: "Kai leidžiama, laipsniškai atkuriame kaklo judrumą ir ištvermę. Grįžimą į fizinį darbą aptariame pagal kėlimo ir judėjimo reikalavimus.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Atsineškite išrašą ir paskirtą apykaklę. Neatlikite staigių kaklo tempimų ir nebandykite patys patikrinti, kiek galite pasukti galvą.",
  ],
  urgent: {
    note: "",
    items: [
      "Staiga tinstant kaklui, trūkstant oro ar nebegalint nuryti seilių, skambinkite 112. Naujai pablogėjus eisenai ar rankų valdymui, reikia neatidėliotino gydytojo įvertinimo.",
      SPINE_WARNING,
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar rankos tirpimas turi išnykti iš karto?",
      a: "Nebūtinai. Jutimo atsistatymas priklauso ir nuo ankstesnio nervų pažeidimo. Naujas ar stiprėjantis tirpimas yra priežastis kreiptis skubiai.",
    },
    {
      q: "Ar galima mankštinti kaklą su apykakle?",
      a: "Jei ji skirta judesiams riboti, nemėginkite įveikti jos pasipriešinimo. Atlikite tik konkrečiai jums leistus pratimus.",
    },
    {
      q: "Kada vėl galima dirbti kompiuteriu?",
      a: "Kai leidžia gydytojas ir galite išlaikyti patogią padėtį. Pradėkite nuo trumpų darbo atkarpų, stebėkite rankų simptomus.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Post-operative recovery following cervical decompression surgery",
      url: "https://www.cuh.nhs.uk/patient-information/post-operative-recovery-following-cervical-decompression-surgery/",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Exercise programme following cervical spine surgery",
      url: "https://www.cuh.nhs.uk/patient-information/exercise-programme-following-cervical-spine-decompression-surgery/",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Wearing a cervical hard collar: A guide to collar care for patients, relatives and carers",
      url: "https://www.cuh.nhs.uk/patient-information/wearing-a-cervical-hard-collar-a-guide-to-collar-care-for-patients-relatives-and-carers/",
    },
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/kaklo-radikulopatija", label: "Kaklo radikulopatija" },
    { href: "/ka-gydome/kaklo-skausmas", label: "Kaklo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
