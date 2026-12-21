import type { ConditionPage } from "./types";
import { ROS_VERTEBRAL_FRACTURE, NOGG_OSTEOPOROSIS, LT_EMERGENCY } from "./sources";
import { SPINE_WARNING } from "./recovery-warnings";

export const slankstelioLuzis: ConditionPage = {
  slug: "slankstelio-luzis",
  section: "nugaros-skausmas",
  navTitle: "Slankstelio lūžis",
  meta: {
    title: "Slankstelio lūžis. Kaip saugiai grįžti prie judėjimo?",
    description: "Kaip po stabilaus krūtininės ar juosmeninės dalies slankstelio lūžio išlipti iš lovos, vaikščioti su įtvaru ir įvertinti naujo lūžio riziką.",
  },
  conditionName: "Krūtininės ar juosmeninės stuburo dalies slankstelio lūžis",
  hero: {
    h1: "Nugaros slankstelio lūžis",
    lead: "Kai gydytojas patvirtino stabilų krūtininės ar juosmeninės dalies slankstelio lūžį, mokome saugiai atsikelti iš lovos ir judėti namuose. Jei skausmas atsirado po naujos traumos ir dar nebuvote apžiūrėti, pirmiausia reikia medicininio įvertinimo.",
    specialist: "piotr-dubrovskij",
  },
  about: {
    title: "Ką reiškia kompresinis lūžis",
    paragraphs: [
      "Suspaustas slankstelio kūnas gali prarasti dalį aukščio. Sergant osteoporoze taip kartais atsitinka net po nedidelio kritimo ar keliant daiktą. Stabilumą nustato gydytojas pagal traumos aplinkybes, apžiūrą ir tyrimus.",
      "Šie patarimai skirti stabiliems nugaros slankstelių lūžiams. [Kaklo slankstelio lūžiui](/ka-gydome/kaklo-slankstelio-luzis) taikomos kitos apsaugos priemonės.",
    ],
  },
  when: {
    items: [
      "Skauda verčiantis ant šono ir sėdantis lovoje.",
      "Neaišku, kaip judėti dėvint paskirtą liemens įtvarą.",
      "Skausmas sumažėjo, tačiau bijote vėl pasilenkti ar išeiti į lauką.",
    ],
  },
  assess: [
    {
      lead: "Gydymo planas.",
      text: "Tiksliname, kuris slankstelis lūžo, ar reikia įtvaro ir ką gydytojas leido daryti be jo.",
    },
    {
      lead: "Kasdienės padėtys.",
      text: "Stebime, kaip verčiatės, keliatės nuo kėdės ir einate. Įvertiname pusiausvyrą ir griuvimo riziką.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Patogesnis atsikėlimas.",
        text: "Jei gydytojas leidžia, mokomės pasiversti ant šono, nuleisti kojas nuo lovos ir atsisėsti remiantis rankomis.",
      },
      {
        title: "Dienos ritmas.",
        text: "Trumpas ėjimo atkarpas kaitaliojame su poilsiu. Ilginame judėjimo laiką pagal savijautą.",
      },
      {
        title: "Sutvirtėjus kaului.",
        text: "Stipriname nugarą ir kojas, treniruojame pusiausvyrą. Mokomės paimti lengvą daiktą nuo tinkamo aukščio, laikant jį arti kūno.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Laikykitės paskirto įtvaro režimo. Jei lūžis įvyko po menkos traumos, su šeimos gydytoju aptarkite kaulų būklės ištyrimą.",
  ],
  urgent: {
    note: "",
    items: [
      "Naujai atsiradus stipriam nugaros skausmui po nedidelio kritimo ar įprasto judesio, kreipkitės į gydytoją tą pačią dieną. Po didelės traumos nebandykite atsistoti ir skambinkite 112.",
      SPINE_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["piotr-dubrovskij", "mangirdas-kazacenko", "erikas-jatkauskas", "kotryna-kairyte"],
  },
  faq: [
    {
      q: "Ar visiems reikia liemens įtvaro?",
      a: "Ne. Sprendimą lemia lūžio pobūdis ir gydytojo įvertinimas. Jei įtvaras paskirtas, jo neatsisakykite savarankiškai.",
    },
    {
      q: "Ar geriausia visą laiką gulėti?",
      a: "Kai lūžis stabilus ir leidžiama judėti, ilgas gulėjimas gali dar labiau silpninti raumenis. Pradėkite nuo saugių kasdienių veiksmų.",
    },
    {
      q: "Ar po vieno lūžio gali lūžti kitas slankstelis?",
      a: "Taip, ypač kai sumažėjęs kaulų stiprumas. Todėl svarbu įvertinti osteoporozės riziką ir aptarti tolesnį gydymą.",
    },
  ],
  sources: [
    {
      authors: "Leeds Community Healthcare NHS Trust.",
      title: "Spinal fractures advice and exercises",
      url: "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/musculoskeletal-msk/back-problems/known-and-diagnosed-back-problems/spinal-fractures/",
    },
    {
      authors: "The Rotherham NHS Foundation Trust.",
      title: "Using a spinal brace",
      url: "https://www.therotherhamft.nhs.uk/patients-and-visitors/patient-information/spinal-brace",
    },
    ROS_VERTEBRAL_FRACTURE,
    NOGG_OSTEOPOROSIS,
    { authors: "NHS.", title: "Sciatica", url: "https://www.nhs.uk/conditions/sciatica/" },
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/osteoporoze-ir-kaulu-luziai", label: "Osteoporozė ir kaulų lūžiai" },
    { href: "/ka-gydome/nugaros-skausmas", label: "Nugaros skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
