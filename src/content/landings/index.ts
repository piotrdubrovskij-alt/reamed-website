import type { VisitType } from "@/lib/booking/types";
import type { BookingScope } from "@/lib/booking/options";
import { getReviewById, type SpecialistSlug } from "@/data/reviews";
import type { LandingPage } from "./types";
import { manualineTerapijaVilniuje } from "./manualine-terapija-vilniuje";

export const landingPages: LandingPage[] = [manualineTerapijaVilniuje];

export const getLandingPage = (slug: string) => landingPages.find((p) => p.slug === slug);

/** Who and which visits every booking button of the page offers. */
export function landingScope(page: LandingPage): BookingScope {
  const visits: Partial<Record<SpecialistSlug, Record<VisitType, string>>> = {};
  for (const { slug, visits: v } of page.team.specialists) {
    visits[slug] = { first_visit: v.first_visit.service, returning: v.returning.service };
  }
  return { team: page.team.specialists.map((p) => p.slug), visits };
}

/** The address of the same form as a page of its own, for a new tab and without JavaScript. */
export const landingForm = (page: LandingPage) => `/vizitas/${page.slug}/rezervacija`;

// The build stops if a page names a review that does not exist or is on hold.
for (const p of landingPages) {
  for (const id of p.reviews) if (!getReviewById(id)) throw new Error(`landings/${p.slug}: no review ${id}`);
}
