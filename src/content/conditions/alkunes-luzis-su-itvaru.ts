import type { ConditionPage } from "./types";
import { CUH_OLECRANON, NHS_COMPARTMENT_SYNDROME, LT_EMERGENCY } from "./sources";

export const alkunesLuzisSuItvaru: ConditionPage = {
  slug: "alkunes-luzis-su-itvaru",
  section: "alkunes-ir-rieso-skausmas",
  navTitle: "Alkūnės lūžis su įtvaru",
  meta: {
    title: "Alkūnės lūžis ir įtvaras. Kada galima judėti?",
    description: "Kaip po alkūnės lūžio naudoti lankstinį įtvarą, saugoti odą ir atkurti lenkimą bei tiesimą? Kada kreiptis dėl spaudimo ar tirpimo.",
  },
  conditionName: "Alkūnės srities lūžis gydant įtvaru",
  hero: {
    h1: "Alkūnės lūžis su įtvaru",
    lead: "Vieni įtvarai alkūnės judinti neleidžia, kiti leidžia ją lenkti ir tiesti nustatytose ribose. Laviname tik tuos judesius, kuriuos leido traumatologas. Lanksto nustatymų patys nekeiskite.",
    specialist: "erikas-jatkauskas",
  },
  about: {
    title: "Ką reiškia įtvaro ribos",
    paragraphs: [
      "Lankstinis įtvaras gali sustabdyti judesį dar nepasiekus visiško tiesimo. Taip saugoma gyjanti vieta. Šiame etape užduotis nėra bet kokia kaina ištiesinti alkūnę iki galo.",
      "Po skirtingų lūžių skiriasi ir leidžiamas dilbio sukimas. Jei įtvaras nelankstus, neišimkite iš jo rankos vien tam, kad patikrintumėte judesį.",
    ],
  },
  when: {
    items: [
      "Gydytojas jau leido judinti alkūnę, bet sunku suprasti ribas.",
      "Nuėmus įtvarą ranka nepasiekia veido arba neišsitiesia.",
      "Prie stalo greitai pavargsta petys ir norisi laikyti ranką prie kūno.",
    ],
  },
  assess: [
    {
      lead: "Įtvaro padėtis.",
      text: "Apžiūrime, ar įtvaras neslysta, nespaudžia odos ir ar lankstas yra ties alkūne. Jei reikia korekcijos, siunčiame įtvarą pritaikiusiam specialistui.",
    },
    {
      lead: "Leidžiama judesio dalis.",
      text: "Patikriname pirštų judesius, tinimą ir tik gydytojo leistas alkūnės bei dilbio judesių kryptis.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Su įtvaru.",
        text: "Mokomės patogiai padėti dilbį ant atramos ir naudotis laisvais sąnariais.",
      },
      {
        title: "Plečiant judesio ribas.",
        text: "Po kontrolės pritaikome programą prie naujų nustatymų. Judesį laviname ramiai, vengdami staigių trūktelėjimų.",
      },
      {
        title: "Nuėmus įtvarą.",
        text: "Pirmi tikslai gali būti apsirengti, išsiplauti plaukus ar valgyti abiem rankomis. Atramą ir svorius grąžiname tik gavę leidimą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Kasdien apžiūrėkite matomą odą ties kraštais. Jei įtvaras slenka ar nutrina odą, susisiekite su jį pritaikiusia komanda.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei įtvaras vis stipriau veržia, pirštai tirpsta, bąla, šąla ar staiga labai skauda, nelaukite planinio vizito. Nedelsdami kreipkitės į skubiosios pagalbos skyrių.",
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["erikas-jatkauskas", "mangirdas-kazacenko", "kotryna-kairyte", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar galima miegoti be įtvaro?",
      a: "Vadovaukitės išrašu. Jei nurodyta dėvėti visą parą, įtvaro nakčiai nenusiimkite.",
    },
    {
      q: "Ar galiu pats padidinti tiesimo kampą?",
      a: "Tik jei gydymo komanda davė konkrečias instrukcijas, kada ir kaip tai padaryti. Kitu atveju nustatymų nekeiskite.",
    },
    {
      q: "Ar lengvas daiktas rankoje tinka kaip tempimo priemonė?",
      a: "Kol lūžis gyja, net nedidelis svoris gali tapti per didele apkrova. Neverskite alkūnės išsitiesti papildomu svoriu.",
    },
  ],
  sources: [
    {
      authors: "University Hospitals Dorset.",
      title: "Range of motion elbow brace fitting and care instructions",
      url: "https://www.uhd.nhs.uk/uploads/about/docs/our_publications/patient_information_leaflets/Plaster_room/ROM-elbow.pdf",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Radial head / neck fractures of the elbow",
      url: "https://www.cuh.nhs.uk/patient-information/radial-head-neck-fractures-of-the-elbow/",
    },
    CUH_OLECRANON,
    NHS_COMPARTMENT_SYNDROME,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/alkunes-sustingimas-po-traumos", label: "Alkūnės sustingimas po traumos" },
    { href: "/ka-gydome/alkunes-ir-rieso-skausmas", label: "Alkūnės ir riešo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
