import type { ConditionPage } from "./types";
import { UCLH_WOUND_INFECTION, LT_EMERGENCY } from "./sources";
import { WOUND_WARNING } from "./recovery-warnings";

export const reabilitacijaPoRiesoKanaloOperacijos: ConditionPage = {
  slug: "reabilitacija-po-rieso-kanalo-operacijos",
  section: "atsistatymas-po-operaciju",
  navTitle: "Riešo kanalo operacija",
  meta: {
    title: "Riešo kanalo operacija ir plaštakos atsistatymas",
    description: "Ko tikėtis po riešo kanalo atlaisvinimo operacijos? Pirštų tirpimas, jautrus delno randas, suėmimo jėga ir grįžimas prie darbo rankomis.",
  },
  conditionName: "Būklė po vidurinio nervo atlaisvinimo riešo kanale",
  hero: {
    h1: "Po riešo kanalo operacijos",
    lead: "Naktinis dilgčiojimas gali sumažėti greitai, o pirštų jutimas ir suėmimo jėga grįžti lėčiau. Įvertiname, ar naudotis ranka trukdo jautri žaizdos vieta, ar išlikęs tirpimas.",
    specialist: "kotryna-kairyte",
  },
  about: {
    title: "Kodėl delnas dar jautrus",
    paragraphs: [
      "Operuodamas chirurgas atlaisvina riešo kanale spaudžiamą vidurinį nervą. Jeigu nervas ilgai buvo spaudžiamas, jutimai gali atsikurti per kelis mėnesius ir ne visada grįžta visiškai.",
      "Gyjant pjūviui gali skaudėti atremiant delną ar spaudžiant įrankio rankeną. Užduotys prie kompiuterio, sunkus krepšys ir atrama į delną plaštaką apkrauna skirtingai.",
    ],
  },
  when: {
    items: [
      "Sunku iki galo sulenkti ar ištiesti pirštus.",
      "Žaizda sugijo, bet prisilietimas prie rando labai nemalonus.",
      "Dėl silpno suėmimo krinta daiktai arba sunku dirbti.",
    ],
  },
  assess: [
    {
      lead: "Jutimai.",
      text: "Palyginame dabartinį tirpimą su buvusiu prieš operaciją. Naują ar stiprėjantį silpnumą turi įvertinti gydytojas.",
    },
    {
      lead: "Plaštakos veikla.",
      text: "Vertiname tinimą, pirštų bei nykščio judesius, o žaizdai sugijus ir suėmimą bei rando jautrumą.",
    },
  ],
  services: ["pooperacine-reabilitacija", "kineziterapija"],
  treatment: {
    title: "Kaip vyksta reabilitacija",
    items: [
      {
        title: "Kol gyja pjūvis.",
        text: "Laikomės žaizdos priežiūros nurodymų. Judiname pirštus taip, kaip parodė operavusi komanda.",
      },
      {
        title: "Randui sugijus.",
        text: "Jei reikia, pamažu pratiname delną prie skirtingų paviršių. Tiesioginį spaudimą didiname atsargiai.",
      },
      {
        title: "Grįžtant į darbą.",
        text: "Parenkame patogią riešo padėtį, keičiame darbo trukmę ir palaipsniui treniruojame suėmimą pagal konkrečią užduotį.",
      },
    ],
    paragraphs: [],
  },
  beforeVisit: ["Saugokite nejautrius pirštus nuo karščio. Netepkite ir nemasažuokite neužgijusio pjūvio."],
  urgent: {
    note: "",
    items: [
      "Jei pirštai staiga atšąla, pamėlsta, jų nebegalite pajudinti ar greitai stiprėja tirpimas ir skausmas, nedelsdami vykite į skubiosios pagalbos skyrių.",
      WOUND_WARNING,
    ],
  },
  team: {
    title: "Kineziterapeutai Vilniuje",
    specialists: ["kotryna-kairyte", "mangirdas-kazacenko", "piotr-dubrovskij"],
  },
  faq: [
    {
      q: "Ar po operacijos visiems reikia kineziterapijos?",
      a: "Ne. Jei rankos funkcija gerėja atliekant parodytus judesius, papildomų vizitų gali neprireikti.",
    },
    {
      q: "Kada vėl galima remtis delnu?",
      a: "Palaukite, kol žaizda užgis ir chirurgas leis spausti delną. Atramą pradėkite nuo nedidelės apkrovos.",
    },
    {
      q: "Ar likęs tirpimas reiškia, kad operaciją reikės kartoti?",
      a: "Vien tirpimas to neparodo. Jei jutimas negerėja arba simptomai stiprėja, aptarkite tai su operavusiu gydytoju.",
    },
  ],
  sources: [
    {
      authors: "Cambridge University Hospitals.",
      title: "Hand therapy advice following your carpal tunnel release surgery",
      url: "https://www.cuh.nhs.uk/patient-information/hand-therapy-advice-following-your-carpal-tunnel-release-surgery/",
    },
    UCLH_WOUND_INFECTION,
    LT_EMERGENCY,
  ],
  reviewed: null,
  related: [
    { href: "/ka-gydome/rieso-kanalo-sindromas", label: "Riešo kanalo sindromas" },
    { href: "/ka-gydome/alkunes-ir-rieso-skausmas", label: "Alkūnės ir riešo skausmas" },
    { href: "/ka-gydome/atsistatymas-po-operaciju", label: "Reabilitacija po operacijų" },
  ],
};
