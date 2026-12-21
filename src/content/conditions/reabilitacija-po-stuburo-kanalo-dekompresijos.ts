import type { ConditionPage } from "./types";
import { UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING, SPINE_WARNING } from "./recovery-warnings";

export const reabilitacijaPoStuburoKanaloDekompresijos: ConditionPage = {
  slug: "reabilitacija-po-stuburo-kanalo-dekompresijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Dekompresija dėl stuburo kanalo stenozės",
  meta: {
    title: "Stuburo kanalo dekompresija. Ėjimas po operacijos",
    description: "Kaip po juosmens kanalo stenozės operacijos ilginti pasivaikščiojimus, keisti sėdėjimo padėtį ir atpažinti pavojingus nervų pažeidimo požymius.",
  },
  conditionName: "Būklė po juosmeninės stuburo kanalo stenozės operacijos",
  hero: {
    h1: "Po juosmens stuburo kanalo dekompresijos",
    lead: "Ėjimo krūvį parenkame pagal atstumą, kurį nueinate, kol dėl kojos simptomų tenka sustoti. Jėga ir jutimas gali grįžti lėčiau nei sumažėja skausmas. Naują kojos silpnumą reikia įvertinti skubiai.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kas pasikeičia atlaisvinus nervus",
    paragraphs: [
      "Kai dėl [stuburo kanalo stenozės](/ka-gydome/stuburo-kanalo-stenoze) nervams stinga vietos, stovint ar einant gali sunkėti kojos. Operuodamas chirurgas pašalina dalį nervus spaudžiančių audinių. Tai gali palengvinti kojų simptomus, bet nebūtinai panaikina visą nugaros skausmą.",
      "Jei kartu atlikta [stuburo stabilizacija](/ka-gydome/reabilitacija-po-stuburo-stabilizacijos), pasitikrinkite papildomus kėlimo ir judėjimo apribojimus.",
    ],
  },
  when: {
    items: [
      "Namuose sunku parinkti pasivaikščiojimo trukmę.",
      "Po ilgesnio sėdėjimo sunku atsistoti ir išsitiesti.",
      "Norite suplanuoti kelionę į darbą, kai tenka ir sėdėti, ir eiti.",
    ],
  },
  assess: [
    {
      lead: "Simptomų kaita.",
      text: "Palyginame kojos skausmą, jutimą ir jėgą iki operacijos ir dabar. Nauji nervų veiklos sutrikimai pirmiausia reikalauja gydytojo apžiūros.",
    },
    {
      lead: "Ištvermė.",
      text: "Vertiname eiseną, pėdos valdymą, pusiausvyrą ir kiek laiko reikia atsigauti po ėjimo.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Pirmos išvykos.",
        text: "Renkamės trumpą pažįstamą maršrutą su galimybe pailsėti. Sėdėjimą kaitaliojame su judėjimu.",
      },
      {
        title: "Krūvio didinimas.",
        text: "Jei būklė stabili, ilginame ėjimo atkarpą, vėliau įtraukiame laiptus ir leistus jėgos pratimus.",
      },
      {
        title: "Grįžimas į darbą.",
        text: "Atskirai aptariame kelionės trukmę, sėdėjimą ir krovinių kėlimą. Fizinio darbo ribas deriname su chirurgu.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Kelias dienas pasižymėkite, kiek nueinate ir kas priverčia sustoti. Nesistenkite kasdien nueiti toliau, jei stiprėja kojos simptomai.",
  ],
  urgent: {
    note: "",
    items: [
      "Naujai sutrikus pėdos valdymui ar atsiradus sparčiai stiprėjančiam kojos skausmui, nedelsdami kreipkitės į operavusį skyrių arba vykite į skubiosios pagalbos skyrių.",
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
      q: "Ar tirpimas turi išnykti iš karto?",
      a: "Nebūtinai. Jutimas gali keistis kelis mėnesius. Naują ar plintantį nejautrumą reikia įvertinti skubiai.",
    },
    {
      q: "Ar galima pradėti nuo kelių trumpų pasivaikščiojimų?",
      a: "Taip, kai gydytojas leido vaikščioti ir galite tai daryti saugiai. Svarbu įvertinti ir savijautą vėliau tą dieną.",
    },
    {
      q: "Kuo skiriasi stuburo dekompresija ir stabilizacija?",
      a: "Dekompresijos tikslas yra suteikti nervams daugiau vietos. Stabilizuojant sutvirtinami slanksteliai. Kartais abi procedūros atliekamos per tą pačią operaciją.",
    },
  ],
  sources: [
    {
      authors: "NHS.",
      title: "Lumbar decompression surgery",
      url: "https://www.nhs.uk/tests-and-treatments/lumbar-decompression-surgery/",
    },
    {
      authors: "Cambridge University Hospitals.",
      title: "Post-operative recovery following lumbar decompression surgery",
      url: "https://www.cuh.nhs.uk/patient-information/post-operative-recovery-following-lumbar-decompression-surgery/",
    },
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/stuburo-kanalo-stenoze", label: "Stuburo kanalo stenozė" },
    { href: "/ka-gydome/nugaros-skausmas", label: "Nugaros skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
