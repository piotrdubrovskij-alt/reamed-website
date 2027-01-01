"use client";

import { ArrowRight } from "lucide-react";
import { PageBookingLink } from "@/components/booking/PageBooking";
import { useLandingTimes } from "@/components/LandingTimes";
import { SPECIALIST_NAMES } from "@/components/reviews/format";
import type { LandingSpecialist } from "@/content/landings/types";
import { CLINIC_TZ, clockTime, money } from "@/lib/booking/format";

/** «sausio 4 d.»: without the weekday the line fits a phone. */
const dayMonth = (ms: number) => new Intl.DateTimeFormat("lt-LT", { timeZone: CLINIC_TZ, month: "long", day: "numeric" }).format(ms);

// The earliest free time among the page's people, on the first screen (`hero.nearest`). Names the person and the
// price; opens the form at the contacts with that time. Keeps its height while loading, goes away when there is none.
export default function LandingNearest({ specialists }: { specialists: LandingSpecialist[] }) {
  const { type, offered, nearest, failed, loaded } = useLandingTimes();
  const people = specialists.filter(({ slug }) => offered.has(`${slug}:${type}`));
  const waiting = people.some(({ slug }) => !nearest[`${slug}:${type}`]);
  const found = people.flatMap(({ slug }) => {
    const time = nearest[`${slug}:${type}`];
    return typeof time === "object" ? [{ slug, time, cents: offered.get(`${slug}:${type}`)!.amountCents }] : [];
  });
  const first = waiting ? undefined : found.sort((a, b) => a.time.start - b.time.start || a.cents - b.cents)[0];
  if (!first && (failed || (loaded && !waiting))) return null;
  return (
    <div className="min-h-[76px] max-w-[440px]">
      {first ? (
        <PageBookingLink
          specialist={first.slug}
          visitType={type}
          pick={first.time}
          className="flex items-center justify-between gap-3 rounded-[20px] bg-paper px-4 sm:px-5 py-3 text-ink no-underline transition-colors hover:bg-white"
        >
          <span data-hero-nearest>
            <span className="block text-body font-medium tabular-nums">
              Artimiausias: {dayMonth(first.time.start)}, {clockTime(first.time.start, "lt")}
            </span>
            <span className="block text-small text-graphite">
              {SPECIALIST_NAMES[first.slug]} · {money(first.cents, "lt")}
            </span>
          </span>
          <ArrowRight size={20} aria-hidden="true" className="shrink-0" />
        </PageBookingLink>
      ) : (
        <p className="text-small text-graphite">Ieškome artimiausio laiko…</p>
      )}
    </div>
  );
}
