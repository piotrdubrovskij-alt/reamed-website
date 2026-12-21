import type { ConditionPage } from "./types";
import { NHS_COMPARTMENT_SYNDROME, LT_EMERGENCY } from "./sources";

export const dilbioKauluLuzis: ConditionPage = {
  slug: "dilbio-kaulu-luzis",
  section: "alkunes-ir-rieso-skausmas",
  navTitle: "Dilbio kaulų lūžis",
  meta: {
    title: "Dilbio kaulų lūžis ir dilbio sukimo atkūrimas",
    description: "Po stipinkaulio ar alkūnkaulio lūžio sunku atsukti raktą ar laikyti dubenį? Kaip atkuriamas dilbio sukimas ir kada galima kelti svorį.",
  },
  conditionName: "Stipinkaulio arba alkūnkaulio kūno lūžis",
  hero: {
    h1: "Dilbio kaulų lūžis",
    lead: "Ranką jau sulenkiate, bet vis dar sunku pasukti delną į viršų? Patikriname, kaip sukasi dilbis, ir parenkame pratimus pagal lūžio vietą ir gydytojo nurodymus.",
    specialist: "erikas-jatkauskas",
  },
  about: {
    title: "Kodėl sunku pasukti delną",
    paragraphs: [
      "Dilbyje yra du ilgi kaulai. Stipinkaulis yra nykščio pusėje, alkūnkaulis eina mažylio pusėje. Sukant delną žemyn stipinkaulis kryžiuojasi su alkūnkauliu. Todėl po vieno ar abiejų kaulų lūžio gali būti sunku, pavyzdžiui, atrakinti duris.",
      "Čia kalbame apie lūžį tarp alkūnės ir riešo. Kai lūžis visai šalia riešo, praverčia informacija apie [atsistatymą po riešo lūžio](/ka-gydome/reabilitacija-po-rieso-ir-rankos-luzio).",
    ],
  },
  when: {
    items: [
      "Nuėmus imobilizaciją delnas neapsiverčia į viršų.",
      "Sunku išlaikyti lėkštę, suimti puodelį ar naudotis klaviatūra.",
      "Po operacijos neaišku, kada jau galima kelti daiktus.",
    ],
  },
  assess: [
    {
      lead: "Lūžio vieta.",
      text: "Išsiaiškiname, kuris kaulas lūžo, ar nebuvo pažeisti sąnariai ir kokius judesius leido traumatologas.",
    },
    {
      lead: "Sukimas.",
      text: "Stebime dilbio judesį priglaudus žastą prie šono. Atskirai vertiname riešą, alkūnę ir pirštų judrumą.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol dilbis apsaugotas.",
        text: "Palaikome laisvų sąnarių judrumą tiek, kiek leista. Stebime pirštų tinimą ir jutimus.",
      },
      {
        title: "Atgavus leidimą sukti.",
        text: "Pradedame be svorio. Mokomės pasukti delną nekompensuojant judesio visu liemeniu.",
      },
      {
        title: "Darbas rankomis.",
        text: "Kai kaulas pakankamai sugijęs, pereiname prie suėmimo ir sukimo su pasipriešinimu. Net lengvas įrankis ilga rankena gali pareikalauti daugiau jėgos sukant dilbį.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Nebandykite pasukti dilbio per jėgą kita ranka. Sustingusį judesį parodykite specialistui ir pasiimkite paskutinės kontrolės išvadą.",
  ],
  urgent: {
    note: "",
    items: [
      "Staigus stiprus skausmas, didėjantis dilbio veržimas, pirštų tirpimas ar silpnumas po lūžio gali rodyti pavojingą audinių spaudimą. Vykite į skubiosios pagalbos skyrių nedelsdami. Jei sutriko rankos kraujotaka, skambinkite 112.",
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["erikas-jatkauskas", "mangirdas-kazacenko", "kotryna-kairyte", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar riešo pratimų užteks?",
      a: "Jei trūksta dilbio pasukimo, vien riešo lenkimas jo neatkurs. Vertiname šiuos judesius atskirai.",
    },
    {
      q: "Kodėl lengvą stiklainį galiu laikyti, bet sunku jį atidaryti?",
      a: "Sukant dangtelį dilbiui tenka papildoma sukimo apkrova. Ji gali būti ribojama ilgiau nei lengvas suėmimas.",
    },
    {
      q: "Ar galima stiprinti ranką, kol yra plokštelė?",
      a: "Taip, kai gydytojas leidžia. Sprendžiant dėl apkrovos svarbu, kaip gyja lūžis.",
    },
  ],
  sources: [
    {
      authors: "American Academy of Orthopaedic Surgeons.",
      title: "Adult Forearm Fractures",
      url: "https://www.orthoinfo.org/diseases--conditions/broken-bones/adult-forearm-fractures",
    },
    {
      authors: "AO Foundation.",
      title: "ORIF - Compression Plating for Simple fracture of the radius and the ulna",
      url: "https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/forearm-shaft/simple-fracture-of-the-radius-and-the-ulna/orif-compression-plating",
    },
    NHS_COMPARTMENT_SYNDROME,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/reabilitacija-po-rieso-ir-rankos-luzio",
      label: "Po riešo ir rankos lūžio",
    },
    { href: "/ka-gydome/alkunes-ir-rieso-skausmas", label: "Alkūnės ir riešo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
