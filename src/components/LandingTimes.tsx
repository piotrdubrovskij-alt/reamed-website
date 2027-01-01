"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePageBooking } from "@/components/booking/PageBooking";
import type { LandingSpecialist } from "@/content/landings/types";
import { api } from "@/lib/booking/client";
import { SPECIALIST_SLUGS, addDays, clinicDay } from "@/lib/booking/format";
import { offers } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { useCatalogue } from "@/lib/booking/useCatalogue";

// What an ad landing page reads live from the clinic system, once for the whole page: each person's service and
// price for both visits and their earliest free time for the chosen one. Used by LandingTeam and LandingNearest.

export const WEEKS = 6;
export const TYPES = [
  ["first_visit", "Pirmasis vizitas"],
  ["returning", "Pakartotinis vizitas"],
] as const;

type Nearest = { start: number; end: number } | "none" | "error";

async function findNearest(serviceId: string, specialistId: string, signal: AbortSignal): Promise<Nearest> {
  let fromDay = clinicDay(Date.now());
  for (let week = 0; week < WEEKS; week++) {
    const toDay = addDays(fromDay, 7);
    const data = await api.availability({ serviceId, specialistId, fromDay, toDay }, signal);
    if (data.status !== "ready") return "error";
    const [slot] = data.slots
      .filter((s) => Number.isFinite(s.start) && s.end > s.start && s.start > Date.now())
      .sort((a, b) => a.start - b.start);
    if (slot) return { start: slot.start, end: slot.end };
    fromDay = toDay;
  }
  return "none";
}

type Offered = { id: string; specialistId: string; amountCents: number; minutes: number };
type Times = { type: VisitType; offered: Map<string, Offered>; nearest: Record<string, Nearest>; failed: boolean; loaded: boolean };
const Context = createContext<Times | null>(null);
export const useLandingTimes = () => useContext(Context)!;

export function LandingTimesProvider({ specialists, children }: { specialists: LandingSpecialist[]; children: ReactNode }) {
  const page = usePageBooking();
  const scope = page?.scope;
  const type: VisitType = page?.answer ?? "first_visit";
  const catalogue = useCatalogue();
  const services = catalogue.status === "ready" && catalogue.data.paymentsEnabled ? catalogue.data.catalogue.services : null;
  const failed = catalogue.status !== "loading" && !services;

  /** The catalogue's service of each person and visit; missing when the system does not offer it. */
  const offered = useMemo(() => {
    const map = new Map<string, Offered>();
    for (const { slug } of specialists) {
      const specialistId = Object.keys(SPECIALIST_SLUGS).find((id) => SPECIALIST_SLUGS[id] === slug)!;
      for (const [visit] of TYPES) {
        const s = services?.find((service) => offers(service, specialistId, visit, scope));
        if (s) map.set(`${slug}:${visit}`, { id: s.id, specialistId, amountCents: s.amountCents!, minutes: s.durationMinutes! });
      }
    }
    return map;
  }, [services, specialists, scope]);

  const [nearest, setNearest] = useState<Record<string, Nearest>>({});
  useEffect(() => {
    const controller = new AbortController();
    for (const { slug } of specialists) {
      const key = `${slug}:${type}`;
      const service = offered.get(key);
      if (!service) continue;
      findNearest(service.id, service.specialistId, controller.signal)
        .catch((): Nearest => "error")
        .then((found) => {
          if (!controller.signal.aborted) setNearest((prev) => ({ ...prev, [key]: found }));
        });
    }
    return () => controller.abort();
  }, [offered, specialists, type]);

  const value = useMemo(
    () => ({ type, offered, nearest, failed, loaded: services !== null }),
    [type, offered, nearest, failed, services],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
