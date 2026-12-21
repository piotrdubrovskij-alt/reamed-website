import type { ConditionPage } from "./types";
import { NOGG_OSTEOPOROSIS, ROS_VERTEBRAL_FRACTURE, LT_EMERGENCY } from "./sources";
import { SPINE_WARNING } from "./recovery-warnings";

export const osteoporozeIrKauluLuziai: ConditionPage = {
  slug: "osteoporoze-ir-kaulu-luziai",
  section: "atsistatymas-po-operaciju",
  navTitle: "Osteoporozė ir kaulų lūžiai",
  meta: {
    title: "Osteoporozė ir lūžiai. Kaip sumažinti griuvimų riziką?",
    description: "Po lūžio nuo nedidelio kritimo verta įvertinti kaulų stiprumą. Kaip derinti osteoporozės gydymą, jėgos pratimus ir pusiausvyros lavinimą.",
  },
  conditionName: "Osteoporozė ir mažos traumos sukelti kaulų lūžiai",
  hero: {
    h1: "Osteoporozė ir kaulų lūžiai",
    lead: "Jei kaulas lūžo pargriuvus iš stovimo aukščio ar po dar mažesnės traumos, osteoporozės riziką, tyrimus ir gydymą aptarkite su gydytoju. Mes treniruojame raumenų jėgą ir pusiausvyrą.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl svarbu aptarti net seną lūžį",
    paragraphs: [
      "Sumažėjus kaulų stiprumui, riešas, žastikaulis, slankstelis ar šlaunikaulis gali lūžti nuo palyginti nedidelio smūgio. Vien lūžis dar nepaaiškina jo priežasties, bet suteikia svarbios informacijos vertinant tolesnę riziką.",
      "Po lūžio žmonės kartais vengia judėti, nes bijo vėl nukristi. Ilgainiui gali būti dar sunkiau atsistoti, apsisukti ar išlaikyti pusiausvyrą. Šiuos gebėjimus galima lavinti saugioje aplinkoje.",
    ],
  },
  when: {
    items: [
      "Po nedidelio kritimo patyrėte lūžį ir jau leista pradėti judėti.",
      "Per pastaruosius metus griuvote arba dažnai tenka įsikibti baldų.",
      "Diagnozuota osteoporozė ir norite saugiai pradėti jėgos pratimus.",
    ],
  },
  assess: [
    {
      lead: "Ankstesni lūžiai.",
      text: "Aptariame, kaip jie įvyko, ar lūžio vieta dar saugoma ir kokius nurodymus gavote. Jei kaulų būklė nevertinta, pasiūlome tai aptarti su gydytoju.",
    },
    {
      lead: "Griuvimo aplinkybės.",
      text: "Tikriname, kaip stojatės, einate ir apsisukate. Aptariame silpną apšvietimą, kliūtis namuose, avalynę ir svaigimą stojantis.",
    },
  ],
  services: ["kineziterapija"],
  treatment: {
    title: "Kaip mažiname griuvimų riziką",
    items: [
      {
        title: "Pusiausvyra.",
        text: "Parenkame užduotis šalia stabilios atramos. Palaipsniui mokomės keisti kryptį ir peržengti nedidelę kliūtį.",
      },
      {
        title: "Raumenų jėga.",
        text: "Pagal galimybes treniruojame atsistojimą, kojų ir nugaros raumenis. Jei buvo slankstelio lūžis, atskirai aptariame pasilenkimą ir kėlimą.",
      },
      {
        title: "Ilgalaikis planas.",
        text: "Reguliariai peržiūrime, kas tapo lengviau ir kur dar reikia atramos. Pratimai papildo gydytojo paskirtą osteoporozės gydymą.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Pasižymėkite, kur ir kada griuvote. Jei turite, atsineškite ankstesnių lūžių išrašus ir kaulų mineralinio tankio tyrimo išvadą. Nereikia savarankiškai atlikti pusiausvyros mėginių ant vienos kojos.",
  ],
  urgent: {
    note: "",
    items: [
      "Po kritimo stipriai skaudant klubą ar kirkšnį ir negalint atsistoti, nebandykite eiti. Skambinkite 112. Dėl staiga atsiradusio stipraus nugaros skausmo net po nedidelės apkrovos kreipkitės į gydytoją skubiai.",
      SPINE_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar vien vaikščiojimo pakanka?",
      a: "Ėjimas padeda išlaikyti aktyvumą. Kojų jėgai ir pusiausvyrai dažnai prireikia tikslingų, palaipsniui sunkėjančių užduočių.",
    },
    {
      q: "Ar sergant osteoporoze galima kelti svorius?",
      a: "Dažnai galima. Pasipriešinimą ir judesio būdą parenkame pagal patirtį, buvusius lūžius ir dabartinę būklę. Po naujo lūžio pirmiausia būtinas gydytojo leidimas.",
    },
    {
      q: "Į ką kreiptis dėl kaulų tankio tyrimo?",
      a: "Pradėkite nuo šeimos gydytojo. Jis įvertins lūžių riziką ir nuspręs, ar reikalingas kaulų mineralinio tankio tyrimas (DXA) arba specialisto konsultacija.",
    },
  ],
  sources: [
    NOGG_OSTEOPOROSIS,
    ROS_VERTEBRAL_FRACTURE,
    {
      authors: "Royal Osteoporosis Society.",
      title: "How to exercise safely for bones",
      url: "https://theros.org.uk/information-and-support/exercise/how-to-exercise-safely-for-bones/",
    },
    { authors: "NHS.", title: "Osteoporosis", url: "https://www.nhs.uk/conditions/osteoporosis/" },
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/slankstelio-luzis", label: "Slankstelio lūžis" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
