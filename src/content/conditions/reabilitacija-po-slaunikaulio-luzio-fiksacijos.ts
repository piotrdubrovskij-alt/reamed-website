import type { ConditionPage } from "./types";
import { NHS_CRUTCHES, NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoSlaunikaulioLuzioFiksacijos: ConditionPage = {
  slug: "reabilitacija-po-slaunikaulio-luzio-fiksacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Šlaunikaulio lūžio fiksacija",
  meta: {
    title: "Šlaunikaulio lūžio fiksacija ir reabilitacija",
    description: "Kada po šlaunikaulio lūžio fiksacijos galima remtis koja, kaip atkurti kelio lenkimą ir kodėl vaikštant dar gali reikėti ramentų.",
  },
  conditionName: "Būklė po šlaunikaulio lūžio fiksacijos",
  hero: {
    h1: "Po šlaunikaulio lūžio fiksacijos",
    lead: "Kiek svorio galima perkelti ant operuotos kojos, nustato chirurgas. Laikydamiesi šios ribos mokomės persėsti ir eiti, mankštiname kelį ir stipriname šlaunies raumenis.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl svarbi lūžio vieta",
    paragraphs: [
      "Šlaunikaulis gali lūžti prie klubo, per vidurį arba ties keliu. Kaulą chirurgas gali sutvirtinti į jo vidų įvedama vinimi, plokštele ar sraigtais. Net žinant, kuris metalinis implantas įdėtas, savarankiškai nuspręsti dėl atramos negalima.",
      "Kai lūžis yra arti kelio sąnario, gali būti atskirai ribojamas kelio lenkimas. Po lūžio ties klubu daugiau dėmesio kartais tenka saugiam persėdimui ir pusiausvyrai.",
    ],
  },
  when: {
    items: [
      "Grįžus iš ligoninės sunku įkelti koją į lovą ar iš jos atsikelti.",
      "Leidžiama remtis, bet einant liemuo svyra į šoną.",
      "Dėl kelio sustingimo nepatogu sėdėti ar įlipti į automobilį.",
    ],
  },
  assess: [
    {
      lead: "Išrašas ir kontrolė.",
      text: "Tiksliname lūžio vietą, leidžiamą atramą, gretutines traumas ir kito patikrinimo datą.",
    },
    {
      lead: "Žingsnis.",
      text: "Vertiname klubo ir kelio judesius, šlaunies jėgą bei tai, kaip išlaikote pusiausvyrą naudodamiesi ėjimo priemone.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Saugus persėdimas.",
        text: "Mokomės judėti tarp lovos ir kėdės, apsisukti bei išlaikyti gydytojo nurodytą atramą.",
      },
      {
        title: "Judesiai ir jėga.",
        text: "Pagal gijimo eigą grąžiname kelio lenkimą, stipriname šlaunies ir sėdmenų raumenis.",
      },
      {
        title: "Ilgesnis ėjimas.",
        text: "Didiname atstumą ir mokomės įveikti bortelį ar laiptus. Jei pavargus ryškėja šlubavimas, trumpiname atkarpą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Pasiimkite ramentus ar vaikštynę. Jei išraše neaišku, ar galite remtis koja, pasitikslinkite operavusiame skyriuje prieš keisdami krūvį.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei po kritimo šlaunis staiga stipriai suskaudo, pakito kojos padėtis ar pėda atšalo, nebandykite atsistoti. Skambinkite 112.",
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
      q: "Ar su vinimi kaule galima vaikščioti?",
      a: "Dažnai taip, tačiau konkrečią atramą nustato chirurgas. Vien vinies buvimas nereiškia, kad jau leidžiama visa apkrova.",
    },
    {
      q: "Kodėl mankštinti kelį, jei lūžo šlaunis?",
      a: "Dėl tinimo ir mažesnio aktyvumo kelis gali stingti. Jo judrumo reikia žingsniui, sėdėjimui ir laiptams.",
    },
    {
      q: "Kada galima pereiti prie vieno ramento?",
      a: "Kai leidžiama pakankama atrama ir su viena pagalbine priemone galite žengti neprarasdami pusiausvyros bei nekrypdami į šoną.",
    },
  ],
  sources: [
    {
      authors: "King’s College Hospital NHS Foundation Trust.",
      title: "Intramedullary nail surgery for femoral (thigh bone) fractures",
      url: "https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-992.1-intramedullary-nail-im-nail-surgery-for-femoral-thigh-bone-fractures.pdf",
    },
    {
      authors: "AO Foundation.",
      title: "Antegrade nailing for Simple, spiral, middle 1/3 fractures",
      url: "https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/femoral-shaft/simple-spiral-middle-1-3-fractures/antegrade-nailing",
    },
    NHS_CRUTCHES,
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/reabilitacija-po-kelio-luzio-operacijos",
      label: "Po kelio lūžio operacijos",
    },
    { href: "/ka-gydome/klubo-ir-kirksnies-skausmas", label: "Klubo ir kirkšnies skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
