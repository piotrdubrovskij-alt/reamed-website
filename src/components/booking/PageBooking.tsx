"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { SpecialistSlug } from "@/data/reviews";
import type { BookingScope } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { BookingLink } from "./BookingPanel";

// A page with its own booking rules (ad landing pages, src/content/landings): every booking button on it, the
// header's and the footer's too, opens the same form with the same people. The answer about the first or a
// follow-up visit, once given on the page, goes along and is not asked again.

type PageBooking = { scope: BookingScope; answer: VisitType | null; setAnswer: (type: VisitType) => void };
const Context = createContext<PageBooking | null>(null);
/** Null on every ordinary page. */
export const usePageBooking = () => useContext(Context);

export function PageBookingProvider({ scope, children }: { scope: BookingScope; children: ReactNode }) {
  const [answer, setAnswer] = useState<VisitType | null>(null);
  const value = useMemo(() => ({ scope, answer, setAnswer }), [scope, answer]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** «Rinktis laiką» of such a page: the earliest times of its people, or the free times of one of them. */
export function PageBookingLink({ specialist, visitType, pick, className, children }: {
  specialist?: SpecialistSlug;
  visitType?: VisitType;
  pick?: BookingScope["pick"];
  className?: string;
  children?: ReactNode;
}) {
  const page = useContext(Context);
  const type = visitType ?? page?.answer ?? undefined;
  return (
    <BookingLink
      scope={{ ...page?.scope, nearest: !specialist, ...(specialist && { specialist }), ...(type && { visitType: type }), ...(pick && { pick }) }}
      className={className}
    >
      {children}
    </BookingLink>
  );
}
