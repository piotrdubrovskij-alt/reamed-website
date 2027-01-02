import type { ServiceSlug, SpecialistSlug } from "@/data/reviews";
import type { Language } from "@/lib/translations";

// The service pages of each specialist (Piotr, 02.01.2027: no longer two at most): the links under the cards on /specialistai
// and on the profile. Small on purpose: the client components import only this, not the service pages themselves.
// The specialist must be in `team.specialists` of each service: src/content/services/index.ts checks it at build.

export type LinkedService = Exclude<ServiceSlug, "fizioterapija">;

export const SERVICE_LINK_NAMES: Record<LinkedService, Record<Language, string>> = {
  kineziterapija: { lt: "Kineziterapija", en: "Physiotherapy" },
  "manualine-terapija": { lt: "Manualinė terapija", en: "Manual therapy" },
  osteopatija: { lt: "Osteopatija", en: "Osteopathy" },
  "gydomasis-masazas": { lt: "Gydomasis masažas", en: "Therapeutic massage" },
  "sporto-reabilitacija": { lt: "Sporto reabilitacija", en: "Sports rehabilitation" },
  "pooperacine-reabilitacija": { lt: "Pooperacinė reabilitacija", en: "Post-surgical rehabilitation" },
};

export const SPECIALIST_SERVICES: Record<SpecialistSlug, readonly LinkedService[]> = {
  "piotr-dubrovskij": ["kineziterapija", "manualine-terapija", "osteopatija", "sporto-reabilitacija"],
  "kotryna-kairyte": ["kineziterapija", "sporto-reabilitacija", "pooperacine-reabilitacija"],
  "mangirdas-kazacenko": ["kineziterapija", "manualine-terapija", "gydomasis-masazas", "pooperacine-reabilitacija"],
  "erikas-jatkauskas": ["kineziterapija", "gydomasis-masazas", "sporto-reabilitacija"],
};

/** Links for one specialist: [{ href: "/paslaugos/…", label }]. */
export function specialistServiceLinks(slug: SpecialistSlug, lang: Language) {
  return SPECIALIST_SERVICES[slug].map((s) => ({ href: `/paslaugos/${s}`, label: SERVICE_LINK_NAMES[s][lang] }));
}
