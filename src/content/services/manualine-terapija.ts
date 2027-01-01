import type { ServicePage } from "./types";
import { BACK_PAIN_CPG, GROSS_2015, NECK_PAIN_CPG, RUBINSTEIN_2019 } from "@/content/conditions/sources";
import { FIRST_VISIT, formatPrice, getPricedService, specialistVisit } from "@/data/prices";
import { eur, minutes, packEur } from "./price-text";

// Batch 6, draft of 07.11.2026. Plan: manual therapy by the Maitland concept, same price as kineziterapija.
// 01.01.2027 (Piotr): one page for Google Ads and for search, the first one on the unified template. Here Piotr and
// Mangirdas are booked; another person is one more entry in `team.specialists` and `unified.people`.

const followUp = getPricedService("kineziterapija");
const piotr = formatPrice(specialistVisit.consultation.price, "lt");
/** "80–100 €": the first visit of the two people. */
const firstVisit = `${FIRST_VISIT.price}–${piotr}`;

export const manualineTerapija: ServicePage = {
  slug: "manualine-terapija",
  navTitle: "Manualinė terapija",
  meta: {
    title: `Manualinė terapija Vilniuje (Maitland), nuo ${eur("pirmasis-vizitas")} | ReaMed`,
    description: `Manualinė terapija Vilniuje pagal Maitland koncepciją. Licencijuoti specialistai, pirmasis vizitas ${firstVisit}, be siuntimo, sąskaita draudimui.`,
  },
  therapyName: "Manualinė terapija (Maitland koncepcija)",
  hero: {
    h1: "Manualinė terapija Vilniuje",
    lead: "Tikslinis nugaros, kaklo ir sąnarių skausmo gydymas pagal tarptautinę Maitland koncepciją. Per pirmąjį vizitą ištirsime, kas sukelia skausmą, parinksime saugias manualines technikas judesiui palengvinti ir parodysime pratimus, kad pagerėjimas išliktų.",
  },
  about: {
    title: "Kas yra manualinė terapija?",
    paragraphs: [
      "Manualinė terapija yra gydymas rankomis: specialistas mobilizuoja sąnarius ir minkštuosius audinius, kad sumažėtų skausmas ir judesiai taptų laisvesni. ReaMed klinikoje dirbame pagal Maitland koncepciją: techniką renkamės pagal ištyrimą ir iš karto patikriname, ar judesys pagerėjo. Manualinę terapiją visada deriname su pratimais.",
      "Tai tikslingos technikos konkrečiam sąnariui ar stuburo segmentui: lėtos ritmiškos mobilizacijos, o kai tinka, ir greita manipuliacija.",
      "Maitland koncepciją sukūrė australų fizioterapeutas Geoffrey Maitland. Jos esmė: išsamus ištyrimas, mobilizacijos, dozuojamos pagal skausmą ir audinių pasipriešinimą (I–IV laipsniai), ir nuolatinis pakartotinis įvertinimas. Jei technika nepagerino judesio ar skausmo, ją keičiame.",
      "Tyrimų apžvalgos rodo, kad lėtiniam nugaros skausmui stuburo manipuliacijos ir mobilizacijos padeda panašiai kaip kiti rekomenduojami gydymo būdai, o kaklo skausmui krūtinės stuburo manipuliacija trumpuoju laikotarpiu mažina skausmą ir gerina funkciją. Todėl manualinė terapija yra gydymo dalis, o ne vienintelis gydymas.",
    ],
  },
  helps: {
    title: "Kada gali padėti manualinė terapija?",
    items: [
      "[Užstrigęs ar surakintas kaklas](/ka-gydome/uzstriges-kaklas), sunku pasukti galvą",
      "Ūmus ar lėtinis [nugaros, juosmens](/ka-gydome/nugaros-skausmas) ir [tarpumentės](/ka-gydome/skausmas-tarp-menciu) skausmas",
      "[Skausmas ar tirpimas, plintantis į ranką ar koją](/ka-gydome/plintantis-skausmas)",
      "[Galvos skausmas, kylantis dėl kaklo įtampos](/ka-gydome/galvos-skausmas-del-kaklo)",
      "[Peties](/ka-gydome/peties-problemos), [klubo](/ka-gydome/klubo-ir-kirksnies-skausmas), [kelio](/ka-gydome/kelio-skausmas) ar [čiurnos](/ka-gydome/ciurnos-ir-pedos-skausmas) sąnario sustingimas",
      "[Sustingimas po traumos, įtvaro ar ortopedinės operacijos](/ka-gydome/ankstyva-reabilitacija-po-operacijos), kai gydytojas leidžia judinti",
    ],
    pages: [
      "nugaros-skausmas",
      "skausmas-nugaros-apacioje",
      "stuburo-isvarza",
      "kaklo-skausmas",
      "cervikalgija",
      "itampos-galvos-skausmas",
      "peties-problemos",
      "ankstyva-reabilitacija-po-operacijos",
    ],
  },
  visit: [
    {
      lead: "Pokalbis ir būklės įvertinimas:",
      text: "kas skauda, nuo kada ir kas trukdo judėti. Jei turite MRT ar rentgeno aprašymų, peržiūrime ir juos.",
    },
    {
      lead: "Funkcinis ištyrimas:",
      text: "sąnarių ir stuburo segmentų judrumas, raumenų jėga ir nervų jautrumas, kad suprastume, kas sukelia skausmą.",
    },
    {
      lead: "Tikslinis gydymas jau pirmojo vizito metu:",
      text: "jei ištyrimo metu nenustatome medicininių kontraindikacijų, iš karto taikome manualinės terapijos technikas ar tikslinius pratimus skausmui mažinti ir judesiui palengvinti.",
    },
    {
      lead: "Poveikio patikrinimas ir aiškus planas:",
      text: "pakartotinai patikriname judesį, parodome 2–3 pratimus namams ir sąžiningai pasakome, kiek vizitų gali prireikti.",
    },
  ],
  visitNote: `Pirmasis vizitas su ištyrimu trunka ${minutes("pirmasis-vizitas")}, pakartotinis ${minutes("kineziterapija")}, pas Piotrą Dubrovskij ${minutes("piotr")}.`,
  methods: {
    items: [
      { title: "Mobilizacijos:", text: "lėti ritmiški sąnario judesiai, švelnesni esant stipriam skausmui ir stipresni esant sustingimui." },
      { title: "Manipuliacijos:", text: "greitas mažos amplitudės judesys. Taikome tik kai tinka ir tik jums sutikus." },
      { title: "Nervinio audinio mobilizacija,", text: "kai skausmas ar tirpimas plinta į ranką ar koją." },
      { title: "Minkštųjų audinių technikos", text: "raumenų įtampai mažinti." },
      { title: "Pratimai", text: "judrumui ir jėgai, kad rezultatas išliktų." },
    ],
    paragraphs: [
      "Pagal Maitland koncepciją kiekvieno vizito pradžioje ir pabaigoje tikriname tuos pačius judesius, todėl ir jūs matote, kas keičiasi.",
      "Ūmiam skausmui dažnai pakanka kelių vizitų, tikslingam gydymui dažniausiai planuojame bent 5. Manualinė terapija dažniausiai yra kineziterapijos vizito dalis.",
      "Tyrimuose nepageidaujami reiškiniai po stuburo manipuliacijų dažniausiai būdavo laikini ir lengvi ar vidutiniai, pavyzdžiui, trumpalaikis raumenų maudimas.",
    ],
  },
  price: {
    lines: ["pirmasis-vizitas", "kineziterapija", "piotr"],
    note: `Manualinė terapija atliekama kineziterapijos vizito metu, todėl kaina ir paketai tokie patys. Pas Piotrą Dubrovskij ir pirmasis, ir pakartotinis vizitas kainuoja ${piotr}, paketai netaikomi.`,
  },
  limits: {
    items: [
      "Įtariamas lūžis ar ką tik patirta rimta trauma",
      "Stipri osteoporozė",
      "Onkologinė liga, ypač jei įtariamas jos išplitimas į kaulus",
      "Karščiavimas, ūmi infekcija ar uždegiminė liga paūmėjimo metu",
      "Sutrikęs šlapinimasis, greitai silpnėjanti ranka ar koja",
      "Staigus neįprastas galvos ir kaklo skausmas su svaigimu, regos ar kalbos sutrikimais",
    ],
    note: "Tokiais atvejais pirmiausia reikia gydytojo. Jei vartojate kraujo krešėjimą mažinančius vaistus, pasakykite per ištyrimą: tada manipuliacijų netaikome ir renkamės švelnesnes technikas.",
  },
  team: {
    title: "Pasirinkite specialistą ir laiką",
    specialists: ["piotr-dubrovskij", "mangirdas-kazacenko"],
  },
  faq: [
    {
      q: "Kuo manualinė terapija skiriasi nuo masažo?",
      a: "Masažas daugiausia veikia raumenis, o manualinė terapija yra tikslingas darbas su konkrečiu sąnariu, stuburo segmentu ar nervu, kad jis judėtų laisviau ir mažiau skaudėtų.",
    },
    {
      q: "Ar manualinė terapija „įstato“ slankstelius ar diską?",
      a: "Ne. Slanksteliai ir diskai neiššoka, todėl jų nereikia „įstatyti“. Technikos mažina skausmą ir gerina judrumą, o traškesys sąnaryje yra tik dujų burbuliuko garsas.",
    },
    {
      q: "Kas yra Maitland koncepcija?",
      a: "Manualinės terapijos mokykla, kurioje technika ir jos stiprumas parenkami pagal ištyrimą, o poveikis tikrinamas iš karto po kiekvienos technikos.",
    },
    {
      q: "Ar tai skauda?",
      a: "Neturėtų. Mobilizacijų stiprumą parenkame pagal skausmą. Kitą dieną gali jaustis lengvas maudimas, jis greitai praeina.",
    },
    {
      q: "Ar galima su stuburo išvarža?",
      a: "Taip, jei nėra skubaus įvertinimo požymių. Technikas parenkame pagal tai, kaip reaguoja plintantis skausmas, ir deriname jas su pratimais.",
    },
    {
      q: "Kiek vizitų gali prireikti?",
      a: "Ūmiam skausmui dažnai pakanka kelių vizitų, tikslingam gydymui dažniausiai planuojame bent 5. Tikslesnį planą sudarome po ištyrimo.",
    },
    {
      q: "Kiek kainuoja?",
      a: `Pas Mangirdą Kazačenko pirmasis vizitas su ištyrimu kainuoja ${eur("pirmasis-vizitas")}, pakartotinis ${eur("kineziterapija")}. Perkant 5 ar 10 vizitų paketą, vizitas kainuoja ${packEur("kineziterapija", 5)} arba ${packEur("kineziterapija", 10)}. Pas Piotrą Dubrovskij ir pirmasis, ir pakartotinis vizitas kainuoja ${piotr}, paketai netaikomi.`,
    },
    { q: "Ar reikia siuntimo?", a: "Ne. ReaMed yra privati klinika, registruojatės tiesiogiai." },
    {
      // The facts of Piotr's own answer in src/content/faq/practical.ts (insurance), in the words of this page.
      q: "Ar išrašote sąskaitą privačiam sveikatos draudimui?",
      a: "Taip. Išrašome sąskaitą faktūrą ir kineziterapeuto išrašą, kuriuos galite pateikti privačiai sveikatos draudimo bendrovei, pavyzdžiui, „Lietuvos draudimas“, „Compensa“, „ERGO“, „Gjensidige“, „BTA“ ar „If“. Apmokėjus internetu, sąskaitą faktūrą atsiunčiame el. paštu. Kompensavimas priklauso nuo jūsų draudimo sutarties sąlygų. Tiesioginio atsiskaitymo draudimo kortele netaikome.",
    },
    {
      q: "Kaip vyksta apmokėjimas ir ar galiu perkelti vizito laiką?",
      a: "Registruodamiesi internetu vizitą apmokate per „Paysera“, ir jis iš karto patvirtinamas el. laišku. Kai iki vizito liko bent 12 val., laiką galite nemokamai pakeisti arba atšaukti pagal nuorodą iš to laiško arba telefonu +370 601 34304. Jei registruojate artimąjį, paskambinkite: padėsime pasirinkti laiką.",
    },
    {
      q: "Kaip pasiruošti pirmajam vizitui?",
      a: "Apsirenkite patogiai, kad drabužiai nevaržytų judesių. Jei turite ankstesnių tyrimų (MRT, rentgeno) ar gydytojo išrašų, pasiimkite juos.",
    },
  ],
  sources: [RUBINSTEIN_2019, GROSS_2015, BACK_PAIN_CPG, NECK_PAIN_CPG],
  reviewed: { by: "piotr-dubrovskij", date: "2026-12-12" },
  related: [
    { href: "/paslaugos/kineziterapija", label: "Kineziterapija" },
    { href: "/paslaugos/osteopatija", label: "Osteopatija" },
    { href: "/paslaugos/pooperacine-reabilitacija", label: "Pooperacinė reabilitacija" },
    { href: "/kainos", label: "Kainos ir paketai" },
  ],
  unified: {
    photo: {
      src: "/photos/landings/manualine-terapija.jpg",
      width: 1620,
      height: 1080,
      alt: "Specialistas atlieka manualinę terapiją: rankomis dirba su ant kušetės gulinčio paciento nugara",
    },
    facts: [
      `Pirmasis vizitas ${firstVisit}, ${minutes("pirmasis-vizitas")}`,
      "Išrašome sąskaitą faktūrą privačiam sveikatos draudimui",
      "Gydytojo siuntimo nereikia",
      "Olimpiečių g. 1A-7, Vilnius (1 aukštas, be laiptų)",
    ],
    callout:
      "Manualinė terapija ReaMed klinikoje nėra paprastas masažas ir nėra grubus „kaulų įstatymas“. Dirbame pagal tarptautinę Maitland koncepciją: sąnarių mobilizacijas parenkame pagal ištyrimą ir iš karto tikriname, ar skausmas mažėja, o greitesnes manipuliacijas taikome tik tada, kai tai kliniškai saugu, ir tik jums sutikus.",
    triage: [
      "Abu specialistai atlieka išsamų funkcinį ištyrimą, taiko manualinę terapiją ir sudaro gydymo planą.",
      "Pas Mangirdą rekomenduojame registruotis dėl ūmaus ar lėtinio nugaros, kaklo, sąnarių skausmo bei reabilitacijos po operacijų.",
      "Pas Piotrą rekomenduojame registruotis, kai stuburo ir kaklo būklė sudėtinga ar užsitęsusi arba kai reikalingas kompleksinis kineziterapijos ir osteopatijos požiūris.",
    ],
    people: [
      {
        slug: "piotr-dubrovskij",
        role: "Kineziterapeutas, osteopatas, manualinės terapijos specialistas",
        text: "Lietuvos ledo ritulio rinktinių vyr. kineziterapeutas, dėsto Vilniaus universitete. Sudėtingesnės, užsitęsusios stuburo ir kaklo būklės.",
        visits: {
          first_visit: { service: "reamed-piotr-consultation", price: specialistVisit.consultation },
          returning: { service: "reamed-piotr-individual", price: specialistVisit.service },
        },
      },
      {
        slug: "mangirdas-kazacenko",
        role: "Kineziterapeutas, manualinės terapijos specialistas",
        text: "Baigė tarptautinės Maitland manualinės terapijos koncepcijos 1, 2A ir 2B lygių kursus. Nugaros, kaklo ir sąnarių skausmai, atsistatymas po traumų ir ortopedinių operacijų.",
        visits: {
          first_visit: { service: "reamed-consultation", price: FIRST_VISIT },
          returning: { service: "reamed-kinesiotherapy", price: followUp },
        },
      },
    ],
    reviews: ["vaidas-m-2026-08", "mazvydas-b-2026-08"],
  },
};
