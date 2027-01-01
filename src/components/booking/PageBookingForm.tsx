"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/lib/booking/client";
import { bookingCopy } from "@/lib/booking/copy";
import { pressedIn, type Pressed } from "@/lib/booking/form-address";
import { addDays, clinicDay, specialistIdOf } from "@/lib/booking/format";
import type { BookingScope } from "@/lib/booking/options";
import BookingContent from "./BookingContent";
import { usePageBooking } from "./PageBooking";
import { Card, Spinner } from "./ui";

/** The page's people and visits with what was pressed, as PageBookingLink gives them to the panel. */
const withPressed = (scope: BookingScope, { specialist, visitType }: Pressed): BookingScope =>
  ({ ...scope, nearest: !specialist, specialist, visitType });

/** The pressed time as the clinic system offers it now, or that it is taken. */
async function recheck(scope: BookingScope, { specialist, visitType, start }: Required<Pressed>, signal: AbortSignal) {
  if (start <= Date.now()) return { taken: true };
  const fromDay = clinicDay(start);
  const data = await api.availability({
    serviceId: scope.visits![specialist]![visitType],
    specialistId: specialistIdOf(specialist),
    fromDay,
    toDay: addDays(fromDay, 1),
  }, signal);
  if (data.status !== "ready") return {};
  const pick = data.slots.find((slot) => slot.start === start && slot.end > start);
  return pick ? { pick } : { taken: true };
}

/** The form of a service page on a page of its own (/rezervacija/paslauga/<slug>): the same people and visits as in the
 * panel, with what was pressed on the service page. The address may be hours old, so its time is asked about first.
 * Still free: the contacts come next, as in the panel. Taken: the calendar of the same specialist and a note. */
export default function PageBookingForm() {
  const page = usePageBooking()!.scope;
  const { lang } = useLanguage();
  const params = useSearchParams();
  const [pressed] = useState(() => pressedIn(params, page.team!));
  const [scope, setScope] = useState(() => (pressed.start ? null : withPressed(page, pressed)));

  useEffect(() => {
    if (!pressed.start) return;
    const controller = new AbortController();
    recheck(page, pressed as Required<Pressed>, controller.signal)
      .catch(() => ({})) // The calendar itself says that it cannot be read.
      .then((found) => {
        if (!controller.signal.aborted) setScope({ ...withPressed(page, pressed), ...found });
      });
    return () => controller.abort();
  }, [page, pressed]);

  return scope ? <BookingContent scope={scope} /> : <Card><Spinner label={bookingCopy[lang].loadingSlots} /></Card>;
}
