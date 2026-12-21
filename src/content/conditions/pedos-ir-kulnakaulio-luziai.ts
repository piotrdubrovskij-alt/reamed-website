import type { ConditionPage } from "./types";
import { NHS_CRUTCHES, NHS_COMPARTMENT_SYNDROME, NHS_DVT, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING } from "./recovery-warnings";

export const pedosIrKulnakaulioLuziai: ConditionPage = {
  slug: "pedos-ir-kulnakaulio-luziai",
  section: "ciurnos-ir-pedos-skausmas",
  navTitle: "Pėdos ar kulnakaulio lūžis",
  meta: {
    title: "Pėdos ir kulnakaulio lūžiai. Kada galima remtis?",
    description: "Kodėl po vieno pėdos lūžio leidžiama vaikščioti su batu, o po kito reikia ramentų? Atrama, tinimas ir ėjimas po kulnakaulio ar padikaulio lūžio.",
  },
  conditionName: "Pėdos kaulų ir kulnakaulio lūžiai",
  hero: {
    h1: "Pėdos ar kulnakaulio lūžis",
    lead: "Patarimas „remtis kulnu“ tinka tik tada, kai jį davė gydytojas, o lūžus kulnakauliui tokia atrama gali būti draudžiama. Pirmiausia išsiaiškiname, kuris kaulas lūžo ir kiek leidžiama jį apkrauti.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kulnas ir priekinė pėdos dalis",
    paragraphs: [
      "Kulnakaulis priima krūvį statant koją ant žemės. Po jo lūžio gali būti sunku vaikščioti nelygiu paviršiumi. Padikauliai yra arčiau pirštų. Juos labiau jaučiame žingsnio pabaigoje, kai atsispiriame.",
      "Net ir to paties padikaulio lūžiai gyja skirtingai. Pavyzdžiui, po kai kurių penktojo padikaulio pamato lūžių leidžiama eiti su specialiu batu, bet tokia rekomendacija netinka visiems pėdos lūžiams.",
    ],
  },
  when: {
    items: [
      "Neaišku, kaip su specialiu batu judėti namuose.",
      "Leidus remtis vis dar apeinate skaudamą vietą ir statote pėdą kraštu.",
      "Sunku pereiti nuo lygių grindų prie žvyro ar miško tako.",
    ],
  },
  assess: [
    {
      lead: "Atramos režimas.",
      text: "Patikriname, ar leidžiama apkrova su batu, be jo ir kurią pėdos dalį reikia saugoti.",
    },
    {
      lead: "Eisena.",
      text: "Kai leidžiama, vertiname čiurnos bei pėdos judesius, svorio perkėlimą ir atsispyrimą.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Apsauga.",
        text: "Parenkame ėjimo priemonę ir aptariame poilsio padėtį, kai pėda tinsta.",
      },
      {
        title: "Ėjimas.",
        text: "Gydytojui leidus, mokomės perkelti svorį per visą pėdą ir grįžti į patogią avalynę.",
      },
      {
        title: "Skirtingi paviršiai.",
        text: "Pradedame nuo trumpo atstumo lygiu pagrindu. Laiptus, nuolydžius ir nelygų taką įtraukiame vėliau, atsižvelgdami į pusiausvyrą ir tinimą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Į vizitą pasiimkite paskirtą batą ir ramentus. Jei nurodyta nesiremti, nebandykite eiti ant pirštų vietoj kulno ar atvirkščiai.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei didėja pėdos veržimas, stipriai skauda net ramybėje, pirštai bąla, šąla ar tirpsta, nedelsdami vykite į skubiosios pagalbos skyrių.",
      BLOOD_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "erikas-jatkauskas", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar kulnakaulio lūžis yra tas pats, kas kulno atauga?",
      a: "Ne. Lūžis yra kaulo vientisumo pažeidimas. Po traumos atsiradusio stipraus kulno skausmo nereikėtų gydyti pagal kulno ataugai skirtus patarimus.",
    },
    {
      q: "Ar galima nusiimti specialų batą nakčiai?",
      a: "Režimas priklauso nuo lūžio ir bato paskirties. Pasitikslinkite gydymo įstaigoje, jei išraše to nėra.",
    },
    {
      q: "Kada vėl galėsiu eiti į žygį?",
      a: "Pirmiausia reikia patogiai nueiti panašų atstumą lygiu keliu. Vėliau vertiname reakciją į įkalnes, nelygų pagrindą ir papildomą svorį.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Calcaneal fracture",
      url: "https://www.cuh.nhs.uk/patient-information/calcaneal-fracture/",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Discharge advice: Following attendance with a foot (5th Metatarsal base) fracture",
      url: "https://www.cuh.nhs.uk/patient-information/discharge-advice-following-attendance-with-a-foot-5th-metatarsal-base-fracture/",
    },
    NHS_CRUTCHES,
    NHS_COMPARTMENT_SYNDROME,
    NHS_DVT,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/stresiniai-pedos-luziai", label: "Stresiniai pėdos lūžiai" },
    { href: "/ka-gydome/ciurnos-ir-pedos-skausmas", label: "Čiurnos, pėdos ir kulno skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
