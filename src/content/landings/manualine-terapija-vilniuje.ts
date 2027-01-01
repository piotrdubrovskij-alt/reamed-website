import { FIRST_VISIT, formatPrice, getPricedService, specialistVisit, type PricedService } from "@/data/prices";
import { servicePhotos } from "@/lib/procedure-photos";
import type { LandingPage } from "./types";

// Google Ads, «Manualinė terapija Vilniuje» (Piotr's brief of 01.01.2027): Piotr and Mangirdas only.
// The page for search stays /paslaugos/manualine-terapija; the medical statements here repeat its reviewed text.

const followUp = getPricedService("kineziterapija");
const photos = servicePhotos("manualine-terapija");
const visit = (p: PricedService) => `${formatPrice(p.price, "lt")} (${p.duration!.lt})`;

export const manualineTerapijaVilniuje: LandingPage = {
  slug: "manualine-terapija-vilniuje",
  meta: {
    title: "Manualinė terapija Vilniuje: registracija vizitui | ReaMed",
    description: `Manualinė terapija Vilniuje pas Piotr Dubrovskij ir Mangirdą Kazačenko. Pirmasis vizitas nuo ${formatPrice(FIRST_VISIT.price, "lt")}, siuntimo nereikia. Laiką pasirinkite internetu.`,
  },
  hero: {
    h1: "Manualinė terapija Vilniuje",
    lead: "Kai skausmas ar sustingimas trukdo laisvai judėti, svarbu suprasti, kas jį sukelia. Per pirmąjį vizitą įvertinsime Jūsų būklę ir sudarysime individualų gydymo planą. Manualinės terapijos metodus parinksime pagal ištyrimo rezultatus ir derinsime su pratimais.",
    nearest: true,
    photo: {
      src: "/photos/landings/manualine-terapija.jpg",
      width: 1620,
      height: 1080,
      alt: "Specialistas atlieka manualinę terapiją: rankomis dirba su ant kušetės gulinčio paciento nugara",
      note: "Vaizdas sukurtas naudojant dirbtinį intelektą.",
    },
  },
  team: {
    title: "Pasirinkite specialistą",
    specialists: [
      {
        slug: "piotr-dubrovskij",
        role: "Kineziterapeutas, osteopatas, manualinės terapijos specialistas",
        text: "Stuburo ir kaklo problemos, sudėtingesnės judamojo aparato būklės. Nuo 2012 m. Lietuvos nacionalinės ir jaunimo ledo ritulio rinktinių vyr. kineziterapeutas, nuo 2020 m. dėsto Vilniaus universitete.",
        visits: {
          first_visit: { service: "reamed-piotr-consultation", price: specialistVisit.consultation },
          returning: { service: "reamed-piotr-individual", price: specialistVisit.service },
        },
      },
      {
        slug: "mangirdas-kazacenko",
        role: "Kineziterapeutas",
        text: "Nugaros, kaklo ir sąnarių skausmai, atsistatymas po ortopedinių operacijų. Baigė Maitland manualinės terapijos koncepcijos 1, 2A ir 2B lygių kursus.",
        visits: {
          first_visit: { service: "reamed-consultation", price: FIRST_VISIT },
          returning: { service: "reamed-kinesiotherapy", price: followUp },
        },
      },
    ],
  },
  helps: {
    title: "Kada gali padėti manualinė terapija?",
    items: [
      "Kaklo skausmas",
      "Nugaros ir juosmens skausmas",
      "Peties skausmas",
      "Sąnarių sustingimas",
      "Ribota judesių amplitudė",
      "Skausmas, plintantis į ranką ar koją",
    ],
    photo: photos.arch,
  },
  visit: {
    title: "Kaip vyksta pirmasis vizitas?",
    steps: [
      { lead: "Pokalbis ir būklės įvertinimas:", text: "kas skauda, nuo kada ir kas trukdo judėti." },
      { lead: "Funkcinis ištyrimas:", text: "kurie judesiai riboti ir kurie sukelia skausmą." },
      { lead: "Individualiai parinkti terapijos metodai,", text: "jei lieka laiko ir tai kliniškai tikslinga." },
      { lead: "Pakartotinis judesių įvertinimas ir rekomendacijos:", text: "gydymo planas ir pratimai namams." },
    ],
    note: "Ištyrimas ir gydymo planas yra kiekvieno pirmojo vizito dalis. Ar tą pačią dieną taikyti gydymą, specialistas sprendžia pagal tai, ką rado.",
    photo: photos.round,
  },
  about: {
    title: "Kas yra manualinė terapija?",
    text: "Manualinė terapija yra gydymas rankomis: specialistas mobilizuoja sąnarius ir minkštuosius audinius, kad sumažėtų skausmas ir judesiai taptų laisvesni. Dirbame ir pagal Maitland koncepciją: technika parenkama pagal ištyrimą, o poveikis iš karto patikrinamas. Individualūs pratimai padeda išlaikyti pagerėjimą tarp vizitų.",
  },
  reviews: ["vaidas-m-2026-08", "mazvydas-b-2026-08"],
  faq: [
    { q: "Ar reikalingas gydytojo siuntimas?", a: "Ne. ReaMed yra privati klinika, todėl siuntimo nereikia: registruojatės tiesiogiai." },
    {
      q: "Kuo manualinė terapija skiriasi nuo masažo?",
      a: "Masažas daugiausia veikia raumenis, o manualinė terapija yra tikslingas darbas su konkrečiu sąnariu, stuburo segmentu ar nervu, kad jis judėtų laisviau ir mažiau skaudėtų.",
    },
    {
      q: "Ar manualinė terapija yra skausminga?",
      a: "Neturėtų būti. Mobilizacijų stiprumą parenkame pagal skausmą. Kitą dieną gali jaustis lengvas maudimas, jis greitai praeina.",
    },
    {
      q: "Kiek vizitų gali prireikti?",
      a: "Ūmiam skausmui dažnai pakanka kelių vizitų, tikslingam gydymui dažniausiai planuojame bent 5. Tikslesnį planą sudarome po ištyrimo.",
    },
    {
      q: "Kaip pasiruošti pirmajam vizitui?",
      a: "Apsirenkite patogiai, kad drabužiai nevaržytų judesių. Jei turite ankstesnių tyrimų (MRT, rentgeno) ar gydytojo išrašų, pasiimkite juos.",
    },
    {
      q: "Kurį specialistą pasirinkti?",
      a: "Abu specialistai atlieka ištyrimą, sudaro gydymo planą ir taiko manualinę terapiją. Piotr Dubrovskij dažniau dirba su stuburo ir kaklo problemomis bei sudėtingesnėmis būklėmis ir taiko osteopatiją. Mangirdas Kazačenko dirba pagal Maitland koncepciją su nugaros, kaklo ir sąnarių skausmais, taip pat po ortopedinių operacijų. Jei abejojate, paskambinkite: padėsime pasirinkti.",
    },
    {
      q: "Kiek kainuoja vizitas?",
      a: `Piotr Dubrovskij: pirmasis vizitas ${visit(specialistVisit.consultation)}, pakartotinis ${visit(specialistVisit.service)}. Mangirdas Kazačenko: pirmasis vizitas ${visit(FIRST_VISIT)}, pakartotinis ${visit(followUp)}.`,
    },
  ],
  final: {
    title: "Pasirinkite Jums patogų vizito laiką",
    directions: "Įėjimas Olimpiečių g. 1A, pro duris Nr. 7, pirmame aukšte, be laiptų.",
  },
};
