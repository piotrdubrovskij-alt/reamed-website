import type { ServiceSlug, SpecialistSlug } from "@/data/reviews";
import type { CatalogueService, VisitType } from "./types";

// Only the list of suitable people and visit options lives in the UI. Never send
// the referring page, medical topic or these filters to the booking API.
export type BookingScope = {
  team?: SpecialistSlug[];
  specialist?: SpecialistSlug;
  service?: ServiceSlug;
  nearest?: boolean;
  /** Answered on the page itself (BookingStart): the form opens with it and does not ask again. */
  visitType?: VisitType;
};

export function offers(service: CatalogueService, specialistId: string, type: VisitType, scope?: BookingScope) {
  if (
    service.status !== "enabled" || !Number.isSafeInteger(service.amountCents) || !service.amountCents || service.amountCents < 0 ||
    !service.durationMinutes || service.durationMinutes <= 0 ||
    !service.specialists.some((s) => s.id === specialistId && s.status === "enabled")
  ) return false;
  if (type === "first_visit") return service.category === "consultation";
  if (service.category === "consultation") return false;
  if (!scope?.service) return true; // Specialist directory or the full booking page.
  if (scope.service === "gydomasis-masazas") return service.category === "massage";
  if (service.category !== "kinesiotherapy") return false;
  switch (scope.service) {
    case "osteopatija": return service.id === "reamed-piotr-individual";
    case "manualine-terapija": return service.id === "reamed-kinesiotherapy";
    case "fizioterapija": return service.id === "reamed-complex";
    case "pooperacine-reabilitacija":
    case "sporto-reabilitacija": return service.id !== "reamed-extended";
    default: return true;
  }
}

export type Pair = { service: CatalogueService; specialistId: string; name: string };
export type TimedPair = Pair & { start: number; end: number };

/** Compare like visits, retaining each actual tariff and the specialist who offers it. */
export function earliestByTariff(choices: TimedPair[]) {
  const sorted = choices.slice().sort((a, b) => a.start - b.start || Number(a.service.amountCents) - Number(b.service.amountCents));
  return sorted.filter((row, i) => sorted.findIndex((other) => other.service.id === row.service.id) === i);
}
