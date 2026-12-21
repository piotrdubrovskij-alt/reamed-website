import type { ConditionPage } from "./types";
import { LT_EMERGENCY } from "./sources";

export const raktikaulioLuzis: ConditionPage = {
  slug: "raktikaulio-luzis",
  section: "peties-problemos",
  navTitle: "Raktikaulio lūžis",
  meta: {
    title: "Raktikaulio lūžis ir peties judėjimas po traumos",
    description: "Kada po raktikaulio lūžio galima judinti petį, nešti daiktus ir grįžti į sportą? Kuo skiriasi gijimas dėvint rankos laikiklį ir po operacijos.",
  },
  conditionName: "Raktikaulio lūžis",
  hero: {
    h1: "Raktikaulio lūžis",
    lead: "Kol ranka parišta, parodome, kaip patogiau apsirengti ir kaip mankštinti alkūnę bei plaštaką pagal gydytojo nurodymus. Kada vėl galėsite iškelti ranką virš galvos ar nešti kuprinę, priklauso nuo lūžio vietos, kaulo dalių padėties ir kontrolinės apžiūros.",
    specialist: "piotr-dubrovskij",
  },
  about: {
    title: "Kodėl petį skauda net einant",
    paragraphs: [
      "Raktikaulis jungia mentę su krūtinkauliu. Judinant ranką ar jai laisvai svyruojant, juda ir pečių juosta. Pirmomis dienomis gali būti sunku net apsirengti ar rasti patogią miego padėtį.",
      "Dalis lūžių gyja dėvint rankos laikiklį. Kitais atvejais kaulas sutvirtinamas plokštele. Tai, kad po operacijos ranką judinti lengviau, dar nereiškia, kad kaulas sugijo.",
    ],
  },
  when: {
    items: [
      "Leista trumpam išimti ranką iš laikiklio, bet neaišku, kaip apsirengti.",
      "Alkūnė sustingo, sunku pasiekti veidą.",
      "Norite vėl važiuoti dviračiu ar dirbti iškėlę rankas.",
    ],
  },
  assess: [
    {
      lead: "Lūžio gydymas.",
      text: "Peržiūrime, ką po kontrolės leido traumatologas. Aptariame, kada ir kaip prilaikote ranką.",
    },
    {
      lead: "Pečių juosta.",
      text: "Vertiname plaštakos ir alkūnės judesius, vėliau stebime, ar keliant ranką nekyla visas petys.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol ranka prilaikoma.",
        text: "Pritaikome atramą sėdint, aptariame aprangą ir leistus plaštakos bei alkūnės judesius.",
      },
      {
        title: "Atgavus judėjimo laisvę.",
        text: "Pamažu didiname siekimo aukštį nuo stalo iki lentynos. Pasipriešinimą pridedame tik leidus gydytojui.",
      },
      {
        title: "Grįžtant į sportą.",
        text: "Kritimo ar smūgio riziką aptariame atskirai. Gydytojas įvertina kaulo gijimą, o mes tikriname judesius ir jėgą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Pasirinkite priekyje užsegamą drabužį. Sėdėdami prilaikykite dilbį pagalve, jeigu taip patogiau. Kol negavote leidimo, neneškite krepšio sužeista ranka.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei kaulo galas smarkiai tempia ar pažeidė odą, plaštaka šąla arba staiga silpsta, nedelsdami vykite į skubiosios pagalbos skyrių. Jei po traumos trūksta oro ar skauda krūtinę, skambinkite 112.",
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["piotr-dubrovskij", "kotryna-kairyte", "mangirdas-kazacenko"],
  },
  faq: [
    {
      q: "Ar gumbelis ties lūžiu liks visam laikui?",
      a: "Gyjant gali susidaryti apčiuopiamas sustorėjimas. Jis dažnai sumažėja. Jei atsirado naujas skausmingas iškilimas ar pakito oda, parodykite tą vietą gydytojui.",
    },
    {
      q: "Kada galima miegoti ant sužeisto šono?",
      a: "Kol spaudžiant skauda ar gydytojas nurodė saugoti petį, rinkitės kitą padėtį ir prilaikykite ranką.",
    },
    {
      q: "Ar būtina laukti, kol išims plokštelę?",
      a: "Ne. Judėti pradedama pagal chirurgo nurodymus. Ar plokštelę apskritai reikės šalinti, sprendžia chirurgas.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Adult clavicle fractures",
      url: "https://www.cuh.nhs.uk/patient-information/adult-clavicle-fractures/",
    },
    {
      authors: "NHS.",
      title: "Broken collarbone",
      url: "https://www.nhs.uk/conditions/broken-collarbone/",
    },
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/ac-sanario-trauma", label: "AC sąnario trauma" },
    { href: "/ka-gydome/peties-problemos", label: "Peties skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
