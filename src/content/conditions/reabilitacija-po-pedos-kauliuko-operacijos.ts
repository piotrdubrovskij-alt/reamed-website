import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoPedosKauliukoOperacijos: ConditionPage = {
  slug: "reabilitacija-po-pedos-kauliuko-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Pėdos kauliuko operacija (hallux valgus)",
  meta: {
    title: "Pėdos kauliuko operacija. Kaip grįžti prie ėjimo?",
    description: "Po hallux valgus operacijos svarbu žinoti, kuria pėdos dalimi galima remtis, kada mankštinti didįjį pirštą ir kaip pasirinkti avalynę.",
  },
  conditionName: "Būklė po iškrypusio pėdos didžiojo piršto operacijos",
  hero: {
    h1: "Po pėdos kauliuko (hallux valgus) operacijos",
    lead: "Vaikščioti su pooperaciniu batu gali būti leista anksčiau nei basomis atsispirti pirštais. Ar ir kada lankstyti didįjį pirštą, priklauso nuo to, kokia operacija atlikta ir ką leido chirurgas.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl svarbus operacijos pavadinimas",
    paragraphs: [
      "Per osteotomiją chirurgas pakeičia kaulo padėtį ir jį sutvirtina. Kai sąnarys išsaugotas, vėliau gali būti svarbu atkurti jo judrumą. Jei atlikta artrodezė, konkretus sąnarys sutvirtintas tam, kad suaugtų.",
      "Pėdoje yra keli sąnariai. Išraše verta pasitikslinti, kuri vieta fiksuota ir kuriuos piršto judesius jums leido chirurgas.",
    ],
  },
  when: {
    items: [
      "Su pooperaciniu batu sunku žengti ar apsisukti.",
      "Leista avėti įprastą avalynę, bet dėl tinimo sunku ją pritaikyti.",
      "Eidami ir toliau remiatės išoriniu pėdos kraštu.",
    ],
  },
  assess: [
    {
      lead: "Kas atlikta.",
      text: "Peržiūrime operacijos išrašą, nurodymus dėl tvarsčio, bato ir leidžiamos atramos.",
    },
    {
      lead: "Žingsnio pabaiga.",
      text: "Kai saugu, stebime, kaip svoris pereina į priekinę pėdos dalį, ir vertiname tų sąnarių judrumą, kuriuos galima judinti.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Su specialiu batu.",
        text: "Mokomės vaikščioti pagal paskirtą atramos režimą. Po aktyvumo stebime, ar nedidėja tinimas.",
      },
      {
        title: "Keičiant avalynę.",
        text: "Chirurgui leidus, parenkame pakankamai plačią avalynę. Judesius laviname tik ten, kur tai numatyta.",
      },
      {
        title: "Grįžtant prie ilgesnių išvykų.",
        text: "Pamažu didiname ėjimo trukmę. Tinimas gali išlikti kelis mėnesius, todėl avalynės patogumą vertiname ir dienos pabaigoje.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Nekeiskite piršto padėtį palaikančio tvarsčio ar skirtuko režimo savo nuožiūra. Suplanuokite galimybę pailsėti pakelta pėda.",
  ],
  urgent: {
    note: "",
    items: [
      "Jeigu didysis pirštas šąla, keičia spalvą, naujai tirpsta ar skausmas sparčiai stiprėja, skubiai kreipkitės į operavusį skyrių arba skubiosios pagalbos skyrių.",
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
      q: "Ar galiu pirštą lankstyti ranka?",
      a: "Tik jei tokį judesį leido chirurgas ir žinote, kurį sąnarį judinti. Suaugti skirto sąnario lankstyti negalima.",
    },
    {
      q: "Ar trumpam namuose galima vaikščioti be bato?",
      a: "Jei nurodyta batą avėti kiekvieną kartą remiantis, avėkite ir eidami kelis žingsnius iki vonios.",
    },
    {
      q: "Kodėl pėda dar netelpa į senus batus?",
      a: "Po operacijos pėda kurį laiką tinsta. Kol tinimas kinta, rinkitės avalynę, kuri nespaudžia pjūvio vietos ir pirštų.",
    },
  ],
  sources: [
    {
      authors: "Royal National Orthopaedic Hospital.",
      title: "A Patient's guide to Bunion (hallux valgus) and Lesser Toe Deformities",
      url: "https://www.rnoh.nhs.uk/patients-and-visitors/patient-information-guides/bunion-hallux-valgus-and-lesser-toe-deformities",
    },
    {
      authors: "University Hospitals Sussex NHS Foundation Trust.",
      title: "Minimally invasive Hallux Valgus (bunion) correction",
      url: "https://www.uhsussex.nhs.uk/wp-content/uploads/2022/09/Minimally-invasive-Hallux-Valgus-bunion-correction.pdf",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/pedos-ir-kulnakaulio-luziai", label: "Pėdos ar kulnakaulio lūžis" },
    { href: "/ka-gydome/ciurnos-ir-pedos-skausmas", label: "Čiurnos, pėdos ir kulno skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
