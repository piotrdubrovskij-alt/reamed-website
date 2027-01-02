import type { ServicePage } from "./types";
import { getConditionPage } from "@/content/conditions";
import { getReviewById, type SpecialistSlug } from "@/data/reviews";
import type { BookingScope } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { translations } from "@/lib/translations";
import { INLINE_LINK } from "@/lib/inline-links";
import { SPECIALIST_SERVICES } from "@/lib/specialist-services";
import { kineziterapija } from "./kineziterapija";
import { osteopatija } from "./osteopatija";
import { manualineTerapija } from "./manualine-terapija";
import { pooperacineReabilitacija } from "./pooperacine-reabilitacija";
import { sportoReabilitacija } from "./sporto-reabilitacija";
import { gydomasisMasazas } from "./gydomasis-masazas";
import { fizioterapija } from "./fizioterapija";

// Service pages built from data (/paslaugos/<slug>), template G. Batch 6: the six older services rewritten
// and fizioterapija (Piotr, 07.11.2026: add it to the services list).
// The list on /paslaugos, the home page and the sitemap still comes from translations.services.
export const servicePages: ServicePage[] = [
  kineziterapija,
  osteopatija,
  manualineTerapija,
  pooperacineReabilitacija,
  sportoReabilitacija,
  gydomasisMasazas,
  fizioterapija,
];

export function getServicePage(slug: string): ServicePage | undefined {
  return servicePages.find((p) => p.slug === slug);
}

/** A page on the unified template: one page for Google Ads and for search (types.ts, `unified`). */
export type UnifiedPage = ServicePage & { unified: NonNullable<ServicePage["unified"]> };
export const isUnified = (p: ServicePage): p is UnifiedPage => Boolean(p.unified);
export const unifiedPages = servicePages.filter(isUnified);

/** Who can be booked from a unified page: its people, and for each visit exactly the service named in the data. The form
 *  names the page's service (pageService), the visits in it keep the clinic system's names. */
export function bookingScope(page: UnifiedPage): BookingScope {
  const visits: Partial<Record<SpecialistSlug, Record<VisitType, string>>> = {};
  for (const { slug, visits: v } of page.unified.people) {
    visits[slug] = { first_visit: v.first_visit.service, returning: v.returning.service };
  }
  return { service: page.slug, team: page.unified.people.map((p) => p.slug), visits };
}

/** The same form on a page of its own (new tab, no JavaScript). Not under /paslaugos: those pages are all for search. */
export const bookingForm = (page: UnifiedPage) => `/rezervacija/paslauga/${page.slug}`;

// The build stops if a service page links to a problem page that does not exist,
// or if a service in the list has no page.
for (const p of servicePages) {
  for (const slug of p.helps.pages) {
    if (!getConditionPage(slug)) throw new Error(`services/${p.slug}: helps.pages links to missing page ${slug}`);
  }
}
for (const s of translations.lt.services.items) {
  if (!getServicePage(s.slug)) throw new Error(`translations.services: «${s.title}» has no page in src/content/services`);
}

// Links written into a text ([words](/ka-gydome/slug), in helps.items and methods.example) must lead to a page that exists.
for (const p of servicePages) {
  for (const text of [...p.helps.items, p.methods.example?.text ?? ""]) {
    if (text.replace(INLINE_LINK, "").includes("](")) throw new Error(`services/${p.slug}: «${text}» has a link that is not /ka-gydome/<slug>`);
    for (const m of text.matchAll(INLINE_LINK)) {
      const slug = m[2].replace("/ka-gydome/", "");
      if (!getConditionPage(slug)) throw new Error(`services/${p.slug}: «${text}» links to missing page ${slug}`);
    }
  }
}
// Unified pages: the people of the booking cards are the page's team, and every chosen review exists.
for (const p of unifiedPages) {
  if (p.unified.people.map((s) => s.slug).join() !== p.team.specialists.join())
    throw new Error(`services/${p.slug}: unified.people and team.specialists differ`);
  for (const id of p.unified.reviews) {
    if (!getReviewById(id)) throw new Error(`services/${p.slug}: unified.reviews names missing review ${id}`);
  }
}
// The service links under the specialists (src/lib/specialist-services.ts) must match who does the service.
for (const [person, services] of Object.entries(SPECIALIST_SERVICES)) {
  for (const s of services) {
    const page = getServicePage(s);
    if (!page?.team.specialists.includes(person as (typeof page.team.specialists)[number]))
      throw new Error(`specialist-services: ${person} is not in team.specialists of services/${s}`);
  }
}
