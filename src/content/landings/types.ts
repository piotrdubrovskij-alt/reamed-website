import type { SpecialistSlug } from "@/data/reviews";
import type { PricedService } from "@/data/prices";
import type { VisitType } from "@/lib/booking/types";

// One ad landing page (/vizitas/<slug>) as data, for Google Ads only: noindex, outside the menu and the sitemap.
// The look lives in LandingPageContent (template G). A new direction is a new file here and a line in index.ts.
// Lithuanian only. No long dashes in Lithuanian texts (CLAUDE.md).

export type LandingSpecialist = {
  slug: SpecialistSlug;
  role: string;
  /** Four lines on a phone at most, about 135 characters. */
  text: string;
  /** The clinic system's service for each visit, and the price shown until its catalogue has loaded. */
  visits: Record<VisitType, { service: string; price: PricedService }>;
};

export type LandingPage = {
  slug: string;
  meta: { title: string; description: string };
  hero: {
    h1: string;
    /** Two short sentences: on the phone they stand between the photo and the buttons. */
    lead: string;
    /** 3:2, shown whole. */
    photo: { src: string; width: number; height: number; alt: string };
  };
  team: { title: string; specialists: LandingSpecialist[] };
  helps: { title: string; items: string[]; photo: { src: string; alt: string; altEn: string } };
  visit: { title: string; steps: { lead: string; text: string }[]; note: string; photo: { src: string; alt: string; altEn: string } };
  about: { title: string; text: string };
  /** Ids from src/data/reviews.ts. */
  reviews: string[];
  faq: { q: string; a: string }[];
  final: { title: string; directions: string };
};
