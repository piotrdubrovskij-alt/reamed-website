import type { SpecialistSlug } from "@/data/reviews";
import type { PricedService } from "@/data/prices";
import type { VisitType } from "@/lib/booking/types";

// One ad landing page (/vizitas/<slug>) as data, for Google Ads only: noindex, outside the menu and the sitemap.
// The look lives in LandingPageContent (template G). A new direction is a new file here and a line in index.ts.
// Lithuanian only. No long dashes in Lithuanian texts (CLAUDE.md).

export type LandingSpecialist = {
  slug: SpecialistSlug;
  role: string;
  text: string;
  /** The clinic system's service for each visit, and the price shown until its catalogue has loaded. */
  visits: Record<VisitType, { service: string; price: PricedService }>;
};

export type LandingPage = {
  slug: string;
  meta: { title: string; description: string };
  hero: {
    h1: string;
    lead: string;
    /** The earliest free time on the first screen, above the facts. */
    nearest: boolean;
    /** 3:2, shown whole. `note` stands under it: an image made by AI that shows a real person has to say so. */
    photo: { src: string; width: number; height: number; alt: string; note?: string };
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
