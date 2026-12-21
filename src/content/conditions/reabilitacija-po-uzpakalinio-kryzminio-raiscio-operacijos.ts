import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoUzpakalinioKryzminioRaiscioOperacijos: ConditionPage = {
  slug: "reabilitacija-po-uzpakalinio-kryzminio-raiscio-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Užpakalinio kryžminio raiščio operacija",
  meta: {
    title: "Užpakalinio kryžminio raiščio operacija ir reabilitacija",
    description: "Kaip po užpakalinio kryžminio raiščio rekonstrukcijos saugoti kelį, naudoti įtvarą ir grįžti prie laiptų bei sporto. Kineziterapija Vilniuje.",
  },
  conditionName: "Būklė po užpakalinio kryžminio raiščio rekonstrukcijos",
  hero: {
    h1: "Po užpakalinio kryžminio raiščio operacijos",
    lead: "Net jei kelio beveik neskauda, lenkti jį savo jėga dar gali būti per anksti, nes taip blauzdikaulis traukiamas atgal. Mokome judėti su įtvaru ir prilaikyti blauzdą pagal chirurgo planą.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl svarbu, kaip lenkiate kelį",
    paragraphs: [
      "Užpakalinis kryžminis raištis prilaiko blauzdikaulį šlaunikaulio atžvilgiu. Lenkdami kelį savo raumenų jėga traukiate blauzdikaulį atgal. Kai koją prilaiko kitas žmogus, tie patys raumenys gali likti atpalaiduoti. Todėl išraše gali būti leidžiamas tik pasyvus lenkimas.",
      "Jei kartu operuotas meniskas ar kiti raiščiai, judesių ir atramos ribos gali skirtis. Vadovaukitės jūsų operacijos planu.",
    ],
  },
  when: {
    items: [
      "Neaišku, kaip prilaikyti koją gulantis ar keliantis.",
      "Einant su įtvaru sunku tolygiai perkelti svorį.",
      "Leidus daugiau judėti, kelis linksta lipant žemyn.",
    ],
  },
  assess: [
    {
      lead: "Operacijos išrašas.",
      text: "Išsiaiškiname, kaip nustatytas įtvaras, kiek leidžiama lenkti kelį ir kokia atrama galima.",
    },
    {
      lead: "Kelio kontrolė.",
      text: "Stebime tinimą, leidžiamą tiesimą, priekinio šlaunies raumens darbą ir žingsnį su ramentais.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol raištis gyja.",
        text: "Mokomės keisti kūno padėtį prilaikant blauzdą ir aktyvinti priekinę šlaunies dalį pagal chirurgo planą.",
      },
      {
        title: "Kai leidžiama didinti atramą.",
        text: "Pereiname nuo svorio perkėlimo prie atsistojimo ir valdomo žingsnio nuo žemos pakopos.",
      },
      {
        title: "Prieš grįžtant į aikštę.",
        text: "Jėgą ir judesių kontrolę tikriname ir stabdant, ir keičiant kryptį. Šis etapas paprastai užtrunka mėnesius.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Atsineškite įtvarą ir chirurgo protokolą. Patys nekeiskite įtvaro kampo ir nepradėkite lenkti kelio su pasipriešinimu.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei po paslydimo kelis staiga ištino ar tapo nestabilus, tą pačią dieną kreipkitės į operavusį gydytoją.",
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
      q: "Ar tinka pratimai po priekinio kryžminio raiščio operacijos?",
      a: "Programa skiriasi. Ypač svarbu, kada ir kaip į darbą įtraukiami užpakaliniai šlaunies raumenys.",
    },
    {
      q: "Kodėl leidžia lenkti kelį, bet neleidžia traukti kulno prie savęs?",
      a: "Traukiant kulną įsitempia raumenys, kurie gali apkrauti gyjantį raištį. Pasitikslinkite, kas turi prilaikyti koją.",
    },
    {
      q: "Kada galima pradėti bėgioti?",
      a: "Kai chirurgas leidžia tokį krūvį, kelis netinsta, pakanka jėgos ir gebate stabiliai valdyti koją. Vien praėjusių savaičių skaičiaus nepakanka.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Posterior cruciate ligament (PCL) reconstruction rehabilitation",
      url: "https://www.cuh.nhs.uk/patient-information/posterior-cruciate-ligament-pcl-reconstruction-rehabilitation-a-guide-to-rehabilitation-following-pcl-reconstruction-surgery/",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    {
      href: "/ka-gydome/uzpakalinio-kryzminio-raiscio-plysimas",
      label: "Užpakalinio kryžminio raiščio plyšimas",
    },
    { href: "/ka-gydome/kelio-skausmas", label: "Kelio skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
