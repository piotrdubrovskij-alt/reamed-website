"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SpecialistSlug } from "@/data/reviews";
import { adTags } from "@/lib/booking/ad-attribution";
import { formAddress } from "@/lib/booking/form-address";
import type { BookingScope } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { BookingLink } from "./BookingPanel";

// A page with its own booking rules (ad landing pages, src/content/landings): every booking button on it, the
// header's and the footer's too, opens the same form with the same people. The answer about the first or a
// follow-up visit, once given on the page, goes along and is not asked again. The address of each button is the same
// form as a page (`form`, PageBookingForm), never the general /rezervacija: a new tab keeps the people, the visits, what
// was pressed and the ad.

type PageBooking = {
  scope: BookingScope;
  form: string;
  tags: string;
  answer: VisitType | null;
  setAnswer: (type: VisitType) => void;
};
const Context = createContext<PageBooking | null>(null);
/** Null on every ordinary page. */
export const usePageBooking = () => useContext(Context);

const noChange = () => () => {};
const noTags = () => "";

export function PageBookingProvider({ scope, form, children }: { scope: BookingScope; form: string; children: ReactNode }) {
  const [answer, setAnswer] = useState<VisitType | null>(null);
  const tags = useSyncExternalStore(noChange, adTags, noTags);
  const value = useMemo(() => ({ scope, form, tags, answer, setAnswer }), [scope, form, tags, answer]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** «Rinktis laiką» of such a page: the earliest times of its people, or the free times of one of them.
 * On the page of the form itself the header's button leads down to it; `onJump` closes the phone menu lying over it. */
export function PageBookingLink({ specialist, visitType, pick, onJump, className, children }: {
  specialist?: SpecialistSlug;
  visitType?: VisitType;
  pick?: BookingScope["pick"];
  onJump?: () => void;
  className?: string;
  children?: ReactNode;
}) {
  const page = useContext(Context);
  const path = usePathname();
  const type = visitType ?? page?.answer ?? undefined;
  if (page?.form === path) return <a href="#registracija" onClick={onJump} className={className}>{children}</a>;
  return (
    <BookingLink
      scope={{ ...page?.scope, nearest: !specialist, ...(specialist && { specialist }), ...(type && { visitType: type }), ...(pick && { pick }) }}
      href={page ? formAddress(page.form, { specialist, visitType: type, start: pick?.start }, page.tags) : undefined}
      className={className}
    >
      {children}
    </BookingLink>
  );
}
