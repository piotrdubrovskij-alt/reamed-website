"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { SpecialistSlug } from "@/data/reviews";
import { adTags } from "@/lib/booking/ad-attribution";
import { formAddress } from "@/lib/booking/form-address";
import type { BookingScope } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { BookingLink } from "./BookingPanel";

// A page with its own booking rules (the unified service pages, src/content/services): every booking button on it, the
// footer's too, opens the same form with the same people and visits. The address of each button is the same form as a page
// (`form`, PageBookingForm), never the general /rezervacija: a new tab keeps the people, the visits, what was pressed and
// the ad.

type PageBooking = { scope: BookingScope; form: string; tags: string };
const Context = createContext<PageBooking | null>(null);
/** Null on every other page. */
export const usePageBooking = () => useContext(Context);

const noChange = () => () => {};
const noTags = () => "";

export function PageBookingProvider({ scope, form, children }: { scope: BookingScope; form: string; children: ReactNode }) {
  const tags = useSyncExternalStore(noChange, adTags, noTags);
  const value = useMemo(() => ({ scope, form, tags }), [scope, form, tags]);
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
  const page = usePageBooking()!;
  return (
    <BookingLink
      scope={{ ...page.scope, nearest: !specialist, ...(specialist && { specialist }), ...(visitType && { visitType }), ...(pick && { pick }) }}
      href={formAddress(page.form, { specialist, visitType, start: pick?.start }, page.tags)}
      className={className}
    >
      {children}
    </BookingLink>
  );
}
