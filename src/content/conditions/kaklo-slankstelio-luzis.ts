import type { ConditionPage } from "./types";
import { LT_EMERGENCY } from "./sources";
import { SPINE_WARNING } from "./recovery-warnings";

export const kakloSlankstelioLuzis: ConditionPage = {
  slug: "kaklo-slankstelio-luzis",
  section: "kaklo-skausmas",
  navTitle: "Kaklo slankstelio lūžis",
  meta: {
    title: "Kaklo slankstelio lūžis ir kieta kaklo apykaklė",
    description: "Kaip saugiai judėti su kaklo apykakle po slankstelio lūžio? Odos priežiūra, miegas, kontrolė ir požymiai, dėl kurių negalima laukti.",
  },
  conditionName: "Kaklinės stuburo dalies slankstelio lūžis",
  hero: {
    h1: "Kaklo slankstelio lūžis",
    lead: "Įtarus kaklo lūžį po traumos, nebandykite tikrinti kaklo judesių. Skambinkite 112 ir vykdykite dispečerio nurodymus. Ištyrus lūžį ir gydytojui leidus judėti su kieta apykakle, mokomės saugiai atsisėsti ir pasukti visą kūną.",
    specialist: "piotr-dubrovskij",
  },
  about: {
    title: "Kam reikalinga kieta apykaklė",
    paragraphs: [
      "Apykaklė riboja galvos judesius, kol gyja pažeista kaklo dalis. Ji turi tinkamai prilaikyti smakrą ir pakaušį. Sumažėjęs skausmas neparodo, ar slankstelis jau sugijo.",
      "Su apykakle sunkiau matyti žemę prie kojų. Todėl slenksčiai, laiptai ir apsisukimai gali kelti daugiau sunkumų nei ėjimas tiesiu koridoriumi.",
    ],
  },
  when: {
    items: [
      "Gydytojas leido vaikščioti, bet nesijaučiate saugiai keisdami kryptį.",
      "Reikia pagalbos pritaikant lovos, kėdės ar darbo vietos aukštį.",
      "Po kontrolės leista atsisakyti apykaklės ir pradėti kaklo judesius.",
    ],
  },
  assess: [
    {
      lead: "Tikslūs apribojimai.",
      text: "Peržiūrime nurodymus dėl apykaklės dėvėjimo, odos priežiūros ir kontrolinių tyrimų.",
    },
    {
      lead: "Saugumas.",
      text: "Stebime atsikėlimą, eiseną, pusiausvyrą ir rankų funkciją. Kol kaklą būtina saugoti, jo judesių amplitudės netikriname.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol dėvite apykaklę.",
        text: "Mokomės pasukti visą kūną, saugiai atsisėsti ir pastebėti kliūtis neatlaisvinant apykaklės.",
      },
      {
        title: "Priežiūra.",
        text: "Jei po apykakle skauda, atsirado žaizdelė ar ji nebeprilaiko smakro, kreipkitės į ją pritaikiusią komandą.",
      },
      {
        title: "Po kontrolės.",
        text: "Kaklo judesius pradedame tik tada, kai gydytojas patvirtino, kad tai saugu. Judrumą grąžiname palaipsniui, atsižvelgdami į savijautą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Nenuimkite apykaklės ir nekeiskite jos aukščio savarankiškai. Odą ir paminkštinimus prižiūrėkite taip, kaip išmokė gydymo komanda. Jei reikia pagalbos, pasirūpinkite ja iš anksto.",
  ],
  urgent: {
    note: "",
    items: [
      "Po naujo kritimo, atsiradus kvėpavimo sutrikimui, staigiam stipriam kaklo skausmui ar naujam rankų ir kojų tirpimui, nejudinkite kaklo ir skambinkite 112.",
      SPINE_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["piotr-dubrovskij", "mangirdas-kazacenko", "erikas-jatkauskas"],
  },
  faq: [
    {
      q: "Ar reikia miegoti su apykakle?",
      a: "Jei paskirta dėvėti visą parą, apykaklė lieka ir naktį. Dėl pagalvės aukščio vadovaukitės jums parodyta padėtimi.",
    },
    {
      q: "Ar galiu vairuoti su kieta apykakle?",
      a: "Nevairuokite. Apykaklė riboja galvos pasukimą ir galimybę saugiai apžvelgti kelią.",
    },
    {
      q: "Kas nusprendžia, kada apykaklės nebereikia?",
      a: "Gydantis stuburo specialistas po kontrolės. Net jei kaklo nebeskauda, režimo nekeiskite be jo leidimo.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Wearing a cervical hard collar: A guide to collar care for patients, relatives and carers",
      url: "https://www.cuh.nhs.uk/patient-information/wearing-a-cervical-hard-collar-a-guide-to-collar-care-for-patients-relatives-and-carers/",
    },
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/reabilitacija-po-kaklines-stuburo-dalies-operacijos",
      label: "Kaklinės stuburo dalies operacija",
    },
    { href: "/ka-gydome/kaklo-skausmas", label: "Kaklo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
