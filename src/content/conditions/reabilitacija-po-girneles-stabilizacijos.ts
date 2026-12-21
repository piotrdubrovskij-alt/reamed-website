import type { ConditionPage } from "./types";
import { NHS_DVT, UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { BLOOD_WARNING, WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoGirnelesStabilizacijos: ConditionPage = {
  slug: "reabilitacija-po-girneles-stabilizacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Girnelės stabilizacija",
  meta: {
    title: "Girnelės stabilizacija ir MPFL rekonstrukcija",
    description: "Po girnelės stabilizacijos svarbu žinoti, ar operuotas tik raištis, ar ir kaulas. Kaip atkurti kelio kontrolę ir pasitikėjimą koja.",
  },
  conditionName: "Būklė po girnelės stabilizavimo operacijos",
  hero: {
    h1: "Po girnelės stabilizacijos",
    lead: "Kada remtis koja, lenkti kelį ir atsisakyti ramentų, priklauso nuo to, ar atkurtas tik raištis, ar perkelta ir girnelės sausgyslės prisitvirtinimo vieta. Išrašą peržiūrime kartu ir judesius didiname leistinomis ribomis.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kas laiko girnelę vietoje",
    paragraphs: [
      "Girnelė juda šlaunikaulio vaga. Vidinis girnelės ir šlaunikaulio raištis (MPFL) padeda saugoti, kad ji neišslystų į išorę. Po pasikartojančių išnirimų šį raištį galima atkurti persodinta sausgysle.",
      "Kartais papildomai atliekama blauzdikaulio šiurkštumos osteotomija. Tuomet turi sugyti ir perkelta kaulo dalis. Kito žmogaus patirtis po vien raiščio rekonstrukcijos gali klaidinti.",
    ],
  },
  when: {
    items: [
      "Po operacijos nedrąsu lenkti kelį, nes prisimenate išnirimą.",
      "Sunku įtempti šlaunį ir ištiesti kelį.",
      "Lipdami laiptais visą svorį perkeliate ant kitos kojos.",
    ],
  },
  assess: [
    {
      lead: "Ką leidžia chirurgas.",
      text: "Peržiūrime atramos ir lenkimo ribas bei įtvaro nustatymus.",
    },
    {
      lead: "Kaip juda koja.",
      text: "Vertiname tinimą ir šlaunies raumenų veiklą. Kai saugu, stebime kelio padėtį stojantis ir žengiant nuo pakopos.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Pradžioje.",
        text: "Mokomės ištiesti kelį ir valdyti šlaunį. Lenkimą didiname leistinomis ribomis, nestumdami girnelės į šoną.",
      },
      {
        title: "Kasdieniai judesiai.",
        text: "Aukštesnę kėdę keičiame žemesne, mokomės tolygiai remtis abiem kojomis ir leistis laiptais.",
      },
      {
        title: "Sportas.",
        text: "Prieš grįžtant į sportą vertiname jėgą ir pasitikėjimą koja. Šuolius ir posūkius įtraukiame tik tada, kai gydytojas leidžia ir koja toleruoja tokį krūvį.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: [
    "Į vizitą pasiimkite išrašą. Pažymėkite, ar labiau trukdo skausmas, tinimas, ar baimė, kad girnelė vėl pasislinks.",
  ],
  urgent: {
    note: "",
    items: [
      "Jei girnelė vėl išniro arba po traumos nebegalite ištiesti kelio, vykite į skubiosios pagalbos skyrių. Patys girnelės neatstatinėkite.",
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
      q: "Ar po MPFL rekonstrukcijos visada reikia įtvaro?",
      a: "Tai priklauso nuo operacijos ir chirurgo taikomo protokolo. Laikykitės išraše nurodyto režimo.",
    },
    {
      q: "Kodėl sunkiau nulipti nei užlipti laiptais?",
      a: "Leidžiantis priekiniai šlaunies raumenys turi lėtai pristabdyti kūną. Po operacijos šis gebėjimas atsikuria palaipsniui.",
    },
    {
      q: "Ar baimė lenkti kelį reiškia, kad operacija nepavyko?",
      a: "Vien iš baimės to spręsti negalima. Aptariame, kada ji kyla. Jei jaučiate tikrą slystelėjimą ar nestabilumą, reikia chirurgo įvertinimo.",
    },
  ],
  sources: [
    {
      authors: "North Tees and Hartlepool NHS Foundation Trust.",
      title: "Medial Patellofemoral Ligament (MPFL) Reconstruction/Repair",
      url: "https://www.nth.nhs.uk/resources/medial-patellofemoral-ligament-mpfl-reconstruction-repair/",
    },
    {
      authors: "Nuffield Health.",
      title: "Patella Stabilisation at Glasgow Hospital",
      url: "https://www.nuffieldhealth.com/hospitals/glasgow/treatments/patella-stabilisation",
    },
    {
      authors: "NHS.",
      title: "Dislocated kneecap",
      url: "https://www.nhs.uk/conditions/dislocated-kneecap/",
    },
    NHS_DVT,
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/ribotas-kelio-judrumas", label: "Ribotas kelio judrumas" },
    { href: "/ka-gydome/kelio-skausmas", label: "Kelio skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
