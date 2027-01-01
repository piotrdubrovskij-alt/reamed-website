"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePageBooking } from "@/components/booking/PageBooking";
import type { SpecialistSlug } from "@/data/reviews";
import { api } from "@/lib/booking/client";
import { addDays, clinicDay, specialistIdOf } from "@/lib/booking/format";
import { offers } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { useCatalogue } from "@/lib/booking/useCatalogue";

// The live part of a unified service page, read once for the whole page from the clinic system: what each of its people
// offers now (price, duration) and the earliest free time of a first visit. The first screen and the specialists' cards
// show the same answer. Only open calendar windows are asked about: no person, no hold, no order.

export const WEEKS = 6;
/** «Artimiausiomis dienomis» is said only when a time really begins within four days. */
const SOON = 4 * 24 * 60 * 60 * 1000;

type Offered = { id: string; specialistId: string; amountCents: number; minutes: number };
export type Nearest = { start: number; end: number; soon: boolean } | "none" | "error";

type Times = {
  /** Undefined until the catalogue has loaded, or when the system does not offer this visit. */
  offered: (slug: SpecialistSlug, visit: VisitType) => Offered | undefined;
  /** Undefined while the answer is on its way. */
  nearest: (slug: SpecialistSlug) => Nearest | undefined;
};
const Context = createContext<Times | null>(null);
export const useServiceTimes = () => useContext(Context)!;

async function findNearest({ id: serviceId, specialistId }: Offered, signal: AbortSignal): Promise<Nearest> {
  let fromDay = clinicDay(Date.now());
  for (let week = 0; week < WEEKS; week++) {
    const toDay = addDays(fromDay, 7);
    const data = await api.availability({ serviceId, specialistId, fromDay, toDay }, signal);
    if (data.status !== "ready") return "error";
    const now = Date.now();
    const [slot] = data.slots
      .filter((s) => Number.isFinite(s.start) && s.end > s.start && s.start > now)
      .sort((a, b) => a.start - b.start);
    if (slot) return { start: slot.start, end: slot.end, soon: slot.start - now < SOON };
    fromDay = toDay;
  }
  return "none";
}

const keyOf = (slug: SpecialistSlug, visit: VisitType) => `${slug}:${visit}`;

export default function ServiceTimes({ children }: { children: ReactNode }) {
  const { scope } = usePageBooking()!;
  const catalogue = useCatalogue();
  const services = catalogue.status === "ready" && catalogue.data.paymentsEnabled ? catalogue.data.catalogue.services : null;
  const failed = catalogue.status !== "loading" && !services;

  const offered = useMemo(() => {
    const map = new Map<string, Offered>();
    for (const slug of scope.team!) {
      const specialistId = specialistIdOf(slug);
      for (const visit of ["first_visit", "returning"] as const) {
        const s = services?.find((service) => offers(service, specialistId, visit, scope));
        if (s) map.set(keyOf(slug, visit), { id: s.id, specialistId, amountCents: s.amountCents!, minutes: s.durationMinutes! });
      }
    }
    return map;
  }, [services, scope]);

  const [found, setFound] = useState<Partial<Record<SpecialistSlug, Nearest>>>({});
  useEffect(() => {
    const controller = new AbortController();
    for (const slug of scope.team!) {
      const service = offered.get(keyOf(slug, "first_visit"));
      if (!service) continue;
      findNearest(service, controller.signal)
        .catch((): Nearest => "error")
        .then((nearest) => {
          if (!controller.signal.aborted) setFound((prev) => ({ ...prev, [slug]: nearest }));
        });
    }
    return () => controller.abort();
  }, [offered, scope]);

  const value = useMemo<Times>(() => ({
    offered: (slug, visit) => offered.get(keyOf(slug, visit)),
    nearest: (slug) => (failed || (services && !offered.has(keyOf(slug, "first_visit"))) ? "error" : found[slug]),
  }), [offered, found, failed, services]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
