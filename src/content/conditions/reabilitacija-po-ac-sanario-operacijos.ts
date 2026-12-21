import type { ConditionPage } from "./types";
import { UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoAcSanarioOperacijos: ConditionPage = {
  slug: "reabilitacija-po-ac-sanario-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "AC sąnario operacija",
  meta: {
    title: "Reabilitacija po AC sąnario operacijos Vilniuje",
    description: "Po petinio raktikaulio sąnario operacijos judesių ribos priklauso nuo procedūros. Kada galima kelti ranką, remtis delnu ir nešti daiktus?",
  },
  conditionName: "Būklė po petinio raktikaulio sąnario operacijos",
  hero: {
    h1: "Po AC sąnario operacijos",
    lead: "Stabilizavus sąnarį reikia saugoti atkurtus raiščius ir raktikaulio padėtį, o pašalinus tik raktikaulio galo dalį judėjimo planas gali būti kitoks. Todėl išraše ieškome tikslaus operacijos pavadinimo.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kuri peties dalis operuota",
    paragraphs: [
      "Petinis raktikaulio sąnarys (AC) yra peties viršuje, kur raktikaulis jungiasi su mentės petine atauga. Po traumos gali prireikti stabilizuoti šią jungtį. Esant skausmingai artrozei kartais pašalinama dalis raktikaulio galo.",
      "Abi procedūros atliekamos toje pačioje vietoje. Tačiau po stabilizacijos rankos svoris, stūmimas ir atrama gali per anksti apkrauti gyjančią jungtį.",
    ],
  },
  when: {
    items: [
      "Su rankos laikikliu sunku miegoti ar apsirengti.",
      "Neaišku, kiek galima ranką kelti į priekį ir į šoną.",
      "Grįžtant į darbą skauda peties viršų stumiant duris ar nešant krepšį.",
    ],
  },
  assess: [
    {
      lead: "Kas atlikta.",
      text: "Peržiūrime išrašą, įskaitant kitas tuo pačiu metu atliktas peties procedūras.",
    },
    {
      lead: "Kaip juda mentė.",
      text: "Leistinoje judesio dalyje stebime mentę ir petį, tikriname, ar nesustingusi alkūnė.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kasdienybė.",
        text: "Aptariame, kaip prilaikyti dilbį prausiantis ir sėdint. Išlaikome leistus alkūnės ir plaštakos judesius.",
      },
      {
        title: "Siekimas.",
        text: "Chirurgui leidus, didiname rankos kėlimo amplitudę ir mokomės valdyti mentę.",
      },
      {
        title: "Stūmimas ir atrama.",
        text: "Pirmiausia tikriname lengvą spaudimą į sieną. Prie atsispaudimų grįžtama vėliau, kai leidžiama remtis visu svoriu.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Jei kuprinės diržas spaudžia žaizdą, kuprinės ant operuoto peties nekabinkite. Išraše pasižymėkite, kiek laiko reikia laikiklio ir kada numatyta kontrolė.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei po kritimo išryškėjo nauja pakopa peties viršuje, stiprėja skausmas ar staiga susilpnėjo ranka, nedelsdami kreipkitės į traumatologą ar skubiosios pagalbos skyrių.",
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar AC sąnario stabilizacija ir peties stabilizacija yra tas pats?",
      a: "Ne. AC operacija skirta raktikaulio ir mentės jungčiai. Po žastikaulio išnirimo dažniausiai stabilizuojama kita peties jungtis.",
    },
    {
      q: "Kada galiu miegoti ant operuoto šono?",
      a: "Kol reikia laikiklio ar skauda spaudžiant, ilsėkitės ant nugaros arba kito šono, patogiai prilaikę dilbį.",
    },
    {
      q: "Kada galima grįžti prie štangos spaudimo?",
      a: "Tik leidus chirurgui ir kai petys toleruoja lengvesnius stūmimo pratimus. Galėjimas pakelti ranką dar neparodo, ar ji pasirengusi dideliam svoriui.",
    },
  ],
  sources: [
    {
      authors: "West Suffolk NHS Foundation Trust.",
      title: "Acromioclavicular joint (ACJ) stabilisation. Physiotherapy advice",
      url: "https://www.wsh.nhs.uk/CMS-Documents/Patient-leaflets/Physiotherapy/6855-1-Acromioclavicular-joint-ACJ-stabilisation-physiotherapy-advice.docx.pdf",
    },
    {
      authors: "North Tees and Hartlepool NHS Foundation Trust.",
      title: "Subacromial Decompression and/or Excision of the Distal Clavicle. Stage 1 - Physiotherapy Advice and Exercise.",
      url: "https://www.nth.nhs.uk/resources/subacromial-decompression-and-or-excision-of-the-distal-clavicle-stage-1-physiotherapy-advice-and-exercise/",
    },
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/ac-sanario-trauma", label: "AC sąnario trauma" },
    { href: "/ka-gydome/peties-problemos", label: "Peties skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
