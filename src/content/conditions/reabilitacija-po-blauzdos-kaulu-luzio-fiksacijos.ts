import type { ConditionPage } from "./types";
import { NHS_COMPARTMENT_SYNDROME, NHS_CRUTCHES, NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoBlauzdosKauluLuzioFiksacijos: ConditionPage = {
  slug: "reabilitacija-po-blauzdos-kaulu-luzio-fiksacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Blauzdos kaulų lūžio fiksacija",
  meta: {
    title: "Blauzdos kaulų lūžio fiksacija ir reabilitacija",
    description: "Po blauzdikaulio ar abiejų blauzdos kaulų fiksacijos svarbu atkurti kelio ir čiurnos judesius. Kada galima remtis ir kaip grįžti prie ėjimo?",
  },
  conditionName: "Būklė po blauzdikaulio lūžio fiksacijos",
  hero: {
    h1: "Po blauzdos kaulų lūžio fiksacijos",
    lead: "Kol dar negalite remtis operuota koja, parodome, kaip mankštinti kelį ir čiurną tiek, kiek leidžia chirurgas. Kada ir kiek galėsite remtis koja, priklauso nuo lūžio, fiksacijos ir kontrolinių tyrimų.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl tikriname ir kelį, ir čiurną",
    paragraphs: [
      "Lūžus blauzdikauliui, kartu gali lūžti ir greta esantis šeivikaulis. Kaulas gali būti sutvirtintas vinimi arba plokštele ir sraigtais. Kai lūžis siekia sąnarį, jo paviršiui gali reikėti papildomos apsaugos.",
      "Ilgiau saugant koją dažnai sutrumpėja žingsnis. Jeigu čiurna neleidžia blauzdai judėti pirmyn virš pėdos, sunkiau leistis laiptais net tada, kai kaulas jau pakankamai tvirtas.",
    ],
  },
  when: {
    items: [
      "Neaišku, ar leidžiama tik pridėti pėdą prie žemės, ar perkelti dalį svorio.",
      "Sunku ištiesti kelį ar pakelti pėdą aukštyn.",
      "Po kontrolės leista vaikščioti daugiau, bet vis dar šlubuojate.",
    ],
  },
  assess: [
    {
      lead: "Gijimo sąlygos.",
      text: "Tikriname fiksacijos būdą, leidžiamą atramą, žaizdos būklę ir gretutines traumas.",
    },
    {
      lead: "Žingsnio dalys.",
      text: "Įvertiname kelio tiesimą, čiurnos judrumą, pėdos valdymą ir naudojimąsi ramentais.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol atrama ribota.",
        text: "Mokomės saugiai judėti su pagalbine priemone, išlaikome leistiną kelio bei čiurnos judrumą.",
      },
      {
        title: "Leidus remtis.",
        text: "Pamažu perkeliame svorį ant gyjančios kojos. Stebime, ar žengiant pėda išlieka stabili.",
      },
      {
        title: "Didinant krūvį.",
        text: "Lavindami blauzdos jėgą grąžiname atsispyrimą. Prie bėgimo pereiname tik patvirtinus gijimą ir atkūrus pakankamą kontrolę.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Atvykite su naudojamais ramentais. Neatsisakykite jų vien todėl, kad namuose galite be skausmo žengti kelis žingsnius.",
  ],
  urgent: {
    note: "",
    items: [
      "Staiga stipriai suskaudus, blauzdai įsitempus, pėdai tirpstant ar silpstant, nedelsdami vykite į skubiosios pagalbos skyrių. Jei pėda šąla ar bąla, skambinkite 112.",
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
      q: "Ar vinis blauzdikaulyje leidžia iškart remtis visu svoriu?",
      a: "Ne visada. Gydytojas atsižvelgia ir į lūžio pobūdį, minkštuosius audinius bei fiksacijos stabilumą.",
    },
    {
      q: "Ar tinimas vakare visada pavojingas?",
      a: "Po traumos tinimas gali svyruoti. Naują skausmingą vienos blauzdos patinimą reikia skubiai įvertinti, ypač jei oda šilta ar pakeitė spalvą.",
    },
    {
      q: "Ar reikia laukti, kol išims metalą?",
      a: "Paprastai judesiai grąžinami dar esant fiksacijai. Dėl implanto šalinimo sprendžia chirurgas.",
    },
  ],
  sources: [
    {
      authors: "American Academy of Orthopaedic Surgeons.",
      title: "Tibial (Shinbone) Shaft Fractures",
      url: "https://www.orthoinfo.org/bodypart/kneelower-leg/tibia-shinbone-shaft-fractures/",
    },
    NHS_COMPARTMENT_SYNDROME,
    NHS_CRUTCHES,
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/reabilitacija-po-ciurnos-luzio-ar-operacijos",
      label: "Po čiurnos lūžio ar operacijos",
    },
    { href: "/ka-gydome/ciurnos-ir-pedos-skausmas", label: "Čiurnos, pėdos ir kulno skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
