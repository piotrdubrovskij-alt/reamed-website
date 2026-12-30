// ReaMed price list: the one source for /kainos and the first visit facts on the home page.
// Prices approved by Piotr; the receipt layout is docs/design/redesign-g/kainos.html.
// Numbers live here once; only words are per language. Packages are 5 and 10 visits only.
// To change a price: edit it here, both places update.

import type { Language } from "@/lib/translations";

type Text = Record<Language, string>;

export type Pack = {
  count: 5 | 10;
  /** Price of one visit in the package, €. */
  unit: number;
  /** Price of the whole package, €. */
  total: number;
};

/** Stable names for linking a price from other pages (service pages show their own lines). */
export type PriceId =
  | "pirmasis-vizitas"
  | "kineziterapija"
  | "kompleksine"
  | "kompleksine-isplestine"
  | "papildomas-modulis"
  | "masazas-30"
  | "masazas-60"
  | "fizioterapija"
  | "piotr";

export type PricedService = {
  id?: PriceId;
  name: Text;
  /** €. */
  price: number;
  /** The longest the visit can take, never an exact length (Piotr, 26.12.2026): "iki 60 min", as in the booking form. */
  duration?: Text;
  note?: Text;
  packs?: Pack[];
};

export type PriceGroup = {
  id: string;
  title: Text;
  services: PricedService[];
};

const upTo = (min: number): Text => ({ lt: `iki ${min} min`, en: `up to ${min} min` });

const firstVisit = {
  id: "pirmasis-vizitas",
  name: { lt: "Konsultacija, ištyrimas ir gydymo planas", en: "Consultation, assessment and treatment plan" },
  price: 80,
  duration: upTo(60),
} satisfies PricedService;

export const priceGroups: PriceGroup[] = [
  {
    id: "pirmasis-vizitas",
    title: { lt: "Pirmasis vizitas", en: "First visit" },
    services: [firstVisit],
  },
  {
    id: "gydymas",
    title: { lt: "Gydymas", en: "Treatment" },
    services: [
      {
        id: "kineziterapija",
        name: { lt: "Kineziterapija", en: "Physiotherapy" },
        price: 70,
        duration: upTo(45),
        packs: [
          { count: 5, unit: 65, total: 325 },
          { count: 10, unit: 60, total: 600 },
        ],
      },
      {
        id: "kompleksine",
        name: { lt: "Kompleksinė reabilitacija", en: "Combined rehabilitation" },
        price: 85,
        duration: upTo(60),
        note: {
          lt: "kineziterapija ir viena papildoma priemonė pagal indikacijas",
          en: "physiotherapy and one add-on procedure as indicated",
        },
        packs: [
          { count: 5, unit: 80, total: 400 },
          { count: 10, unit: 75, total: 750 },
        ],
      },
      {
        id: "kompleksine-isplestine",
        name: { lt: "Kompleksinė išplėstinė", en: "Combined extended" },
        price: 100,
        duration: upTo(75),
        note: {
          lt: "kineziterapija ir dvi papildomos priemonės pagal indikacijas",
          en: "physiotherapy and two add-on procedures as indicated",
        },
        packs: [
          { count: 5, unit: 95, total: 475 },
          { count: 10, unit: 90, total: 900 },
        ],
      },
    ],
  },
  {
    id: "papildomai",
    title: { lt: "Papildomai", en: "Additional" },
    services: [
      {
        id: "papildomas-modulis",
        name: { lt: "Papildomas modulis", en: "Add-on module" },
        price: 20,
        duration: upTo(15),
        note: {
          lt: "tik kartu su vizitu: fizioterapija, elektroterapija, ultragarsas, mobilizacija, masažas ar teipavimas",
          en: "only together with a visit: physiotherapy modalities, electrotherapy, ultrasound, mobilisation, massage or taping",
        },
      },
      {
        id: "masazas-30",
        name: { lt: "Masažas, iki 30 min", en: "Massage, up to 30 min" },
        price: 40,
        packs: [
          { count: 5, unit: 36, total: 180 },
          { count: 10, unit: 34, total: 340 },
        ],
      },
      {
        id: "masazas-60",
        name: { lt: "Masažas, iki 60 min", en: "Massage, up to 60 min" },
        price: 65,
        packs: [
          { count: 5, unit: 58, total: 290 },
          { count: 10, unit: 55, total: 550 },
        ],
      },
      {
        id: "fizioterapija",
        name: { lt: "Fizioterapija", en: "Physiotherapy modalities" },
        price: 20,
        duration: upTo(20),
        note: { lt: "pagal indikacijas", en: "as indicated" },
        packs: [
          { count: 5, unit: 18, total: 90 },
          { count: 10, unit: 17, total: 170 },
        ],
      },
    ],
  },
];

/** Piotr's first and returning visits share the same price and time limit. */
const specialistTariff = { price: 100, duration: upTo(60) };
export const specialistVisit = {
  slug: "piotr-dubrovskij",
  consultation: {
    ...specialistTariff,
    name: { lt: "Pirminė kineziterapeuto konsultacija", en: "Initial consultation with a physiotherapist" },
  } satisfies PricedService,
  service: {
    ...specialistTariff,
    id: "piotr",
    name: { lt: "Individualus vizitas pas kineziterapeutą", en: "Individual visit with a physiotherapist" },
    note: {
      lt: "vizito pobūdis parenkamas pagal būklę, kaina nuo metodo nepriklauso",
      en: "the type of visit is chosen to suit the condition, the price does not depend on the method",
    },
  } satisfies PricedService,
};

/** One price line by its id (service pages). The build stops if an id is missing. */
export function getPricedService(id: PriceId): PricedService {
  const all = [...priceGroups.flatMap((g) => g.services), specialistVisit.service];
  const found = all.find((s) => s.id === id);
  if (!found) throw new Error(`prices.ts: no price line «${id}»`);
  return found;
}

/** The first visit, for the home page facts. */
export const FIRST_VISIT = firstVisit;

/** "80 €" in Lithuanian, "€80" in English; the space is non-breaking. */
export function formatPrice(eur: number, lang: Language): string {
  return lang === "lt" ? `${eur} €` : `€${eur}`;
}

/** "5 kartai" / "10 kartų", "5 sessions". */
export function formatCount(count: Pack["count"], lang: Language): string {
  if (lang === "en") return `${count} sessions`;
  return `${count} ${count === 10 ? "kartų" : "kartai"}`;
}

/** Duration and note on one line: "iki 60 min · kineziterapija ir …". */
export function serviceMeta(service: PricedService, lang: Language): string | null {
  const parts = [service.duration?.[lang], service.note?.[lang]].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
