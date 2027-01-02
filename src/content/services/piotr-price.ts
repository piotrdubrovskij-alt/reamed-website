import { formatPrice, specialistVisit } from "@/data/prices";

// Why a visit to Piotr costs what it costs: his own words of 02.01.2027. One text for the question in the FAQ (and its
// FAQPage markup) and for the line under the price in his card. The sum comes from the price list, here as everywhere.
export const PIOTR_PRICE = {
  label: "Kodėl tokia vizito kaina?",
  question: `Kodėl vizitas pas Piotrą Dubrovskij kainuoja ${formatPrice(specialistVisit.consultation.price, "lt")}?`,
  answer: [
    "Vizito kainą lemia ilgametė klinikinė patirtis, profesinė kvalifikacija ir sukauptos žinios kineziterapijos, manualinės terapijos bei osteopatijos srityse.",
    "Nuo 2012 m. Piotr Dubrovskij yra Lietuvos ledo ritulio rinktinių vyriausiasis kineziterapeutas, o nuo 2020 m. dėsto Vilniaus universiteto Medicinos fakultete, kur studentams perduoda savo žinias ir praktinius manualinės terapijos įgūdžius.",
    "Ši patirtis ypač vertinga sprendžiant sudėtingas, užsitęsusias ar pasikartojančias sveikatos problemas, kai ankstesnis gydymas nedavė laukiamo rezultato. Vizito metu skiriamas ypatingas dėmesys išsamiam ištyrimui, klinikinių sprendimų pagrindimui ir individualios gydymo strategijos parinkimui.",
  ],
};
