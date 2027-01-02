import type { ServiceSlug, SpecialistSlug } from "@/data/reviews";
import type { Source } from "@/content/conditions/types";
import type { PriceId, PricedService } from "@/data/prices";
import type { VisitType } from "@/lib/booking/types";

// One service page (/paslaugos/<slug>) as data. The look lives in UnifiedServicePage when the page has `unified`
// (one page for Google Ads and for search, Piotr 01.01.2027), otherwise still in ServicePageContent (mockup G).
// Texts live here, one file per page. Lithuanian only for now.
// No long dashes in Lithuanian texts (CLAUDE.md). Plan of 07.11.2026: services are rewritten on template G.

/** A person who can be booked from the unified page. Licence and languages come from src/lib/specialists.ts. */
export type ServiceSpecialist = {
  slug: SpecialistSlug;
  role: string;
  /** About 200 characters. Only what the specialist's own page says. */
  text: string;
  /** The clinic system's service for each visit, and the price shown until its catalogue has loaded. */
  visits: Record<VisitType, { service: string; price: PricedService }>;
  /** A row under the prices that opens the reasons for them. The same text answers a question of the page's `faq`. */
  priceNote?: { label: string; answer: string[] };
};

export type ServicePage = {
  slug: ServiceSlug;
  /** Short name, as in the services list: "Kineziterapija". */
  navTitle: string;
  /** Google title and description. */
  meta: { title: string; description: string };
  /** schema.org MedicalTherapy.name. */
  therapyName: string;
  hero: {
    h1: string;
    /** Two or three sentences: the direct answer Google and AI assistants quote. */
    lead: string;
    /** One line under the booking button, e.g. that the service is part of a kinesitherapy visit. */
    bookingNote?: string;
    /** Which visit to book: name, then duration and price from src/data/prices.ts by id, then a short text. */
    visitChoices?: { label: string; price: PriceId; text?: string }[];
    /** What happens at the first visit. With it the first screen shows this sentence, then `visitChoices` as short
     *  price lines and the address; `lead` becomes the first paragraph of «Kas tai yra». */
    firstVisit?: string;
  };
  /** The operation picker (OperationPicker) above «Kas tai yra»; the topics it lists are not repeated lower on the page. */
  picker?: boolean;
  about: { title?: string; paragraphs: string[]; list?: { intro: string; items: string[] } };
  /** "Kam tai padeda": complaints in plain words, then links to the problem pages (/ka-gydome/<slug>).
   *  An item may link to a problem page itself: [words](/ka-gydome/<slug>). */
  helps: { title?: string; items: string[]; note?: string; pages: string[] };
  /** "Kaip vyksta vizitas": bold opening words, then the rest of the sentence. */
  visit: { lead: string; text: string }[];
  visitNote?: string;
  /** "Ką taikome ir kiek tai trunka". */
  methods: {
    intro?: string;
    items: { title: string; text: string }[];
    paragraphs: string[];
    /** A worked example under the methods: a question from search and the answer, may link to /ka-gydome/<slug>. */
    example?: { q: string; text: string };
  };
  /** Lines from src/data/prices.ts, the same numbers as /kainos. */
  price: { lines: PriceId[]; note?: string };
  /** Contraindications and when a doctor comes first. Title defaults to "Kada šis gydymas netinka?". */
  limits: { title?: string; items: string[]; note?: string };
  team: {
    title: string;
    specialists: SpecialistSlug[];
    note?: string;
    /** The team right after the first screen, under this title and these paragraphs, each specialist with the
     *  short line from specialists.ts instead of the role. `title` and `note` are then not shown. */
    first?: { title: string; lead: string[] };
  };
  /** An answer of several paragraphs is a list. */
  faq: { q: string; a: string | string[] }[];
  /** Reviews are taken from this tag, only if at least two exist. */
  reviews?: ServiceSlug;
  sources: Source[];
  /** Filled in when the specialist has read and approved the text. Until then nothing is shown. */
  reviewed: { by: SpecialistSlug; date: string } | null;
  related: { href: string; label: string }[];
  /** The unified page: booking first (rating, facts, symptoms, people with their free times), then the whole clinical
   *  text above. Every booking button on it offers only `people` and their `visits`. */
  unified?: {
    /** 3:2, shown whole. */
    photo: { src: string; width: number; height: number; alt: string };
    /** Four short lines under the buttons. */
    facts: string[];
    /** What this treatment is not and how we work, under the symptoms. */
    callout: string;
    /** Whom to choose: the first paragraph is for everybody. Leave it out when there is one person. */
    triage?: string[];
    /** The same people, in the same order, as `team.specialists`. */
    people: ServiceSpecialist[];
    /** Ids from src/data/reviews.ts. The first three sentences are shown: check that the outcome is among them. */
    reviews: string[];
  };
};
