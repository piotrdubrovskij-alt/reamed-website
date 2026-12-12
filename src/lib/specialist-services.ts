import type { ServiceSlug, SpecialistSlug } from "@/data/reviews";
import type { Language } from "@/lib/translations";

// Two service pages per specialist: the links under each card on /specialistai and on the profile.
// Small on purpose: the client components import only this, not the service pages themselves.
// Each specialist must be in `team.specialists` of both services: src/content/services/index.ts checks it at build.

export type LinkedService = Extract<
  ServiceSlug,
  "kineziterapija" | "manualine-terapija" | "sporto-reabilitacija" | "pooperacine-reabilitacija"
>;

export const SERVICE_LINK_NAMES: Record<LinkedService, Record<Language, string>> = {
  kineziterapija: { lt: "Kineziterapija", en: "Physiotherapy" },
  "manualine-terapija": { lt: "Manualinė terapija", en: "Manual therapy" },
  "sporto-reabilitacija": { lt: "Sporto reabilitacija", en: "Sports rehabilitation" },
  "pooperacine-reabilitacija": { lt: "Pooperacinė reabilitacija", en: "Post-surgical rehabilitation" },
};

export const SPECIALIST_SERVICES: Record<SpecialistSlug, readonly [LinkedService, LinkedService]> = {
  "piotr-dubrovskij": ["kineziterapija", "sporto-reabilitacija"],
  "kotryna-kairyte": ["sporto-reabilitacija", "pooperacine-reabilitacija"],
  "mangirdas-kazacenko": ["manualine-terapija", "pooperacine-reabilitacija"],
  "erikas-jatkauskas": ["manualine-terapija", "kineziterapija"],
  "edmundas-zlatkus": ["sporto-reabilitacija", "kineziterapija"],
};

/** Links for one specialist: [{ href: "/paslaugos/…", label }]. */
export function specialistServiceLinks(slug: SpecialistSlug, lang: Language) {
  return SPECIALIST_SERVICES[slug].map((s) => ({ href: `/paslaugos/${s}`, label: SERVICE_LINK_NAMES[s][lang] }));
}
