import type { ServicePage } from "./types";
import { getConditionPage } from "@/content/conditions";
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

// Links written into a text ([words](/ka-gydome/slug), methods.example) must lead to a page that exists.
for (const p of servicePages) {
  const ex = p.methods.example?.text;
  if (!ex) continue;
  if (ex.replace(INLINE_LINK, "").includes("](")) throw new Error(`services/${p.slug}: methods.example has a link that is not /ka-gydome/<slug>`);
  for (const m of ex.matchAll(INLINE_LINK)) {
    const slug = m[2].replace("/ka-gydome/", "");
    if (!getConditionPage(slug)) throw new Error(`services/${p.slug}: methods.example links to missing page ${slug}`);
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
