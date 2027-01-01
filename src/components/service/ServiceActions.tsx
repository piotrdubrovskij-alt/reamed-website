"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Phone } from "lucide-react";
import { useBookingOpen } from "@/components/booking/BookingPanel";
import { usePageBooking } from "@/components/booking/PageBooking";
import { dayMonth } from "./dates";
import { useServiceTimes } from "./ServiceTimes";
import { translations } from "@/lib/translations";

// The two actions of a unified service page: down to the people and their free times, or a call. Under the first one a
// line says how soon there is a time, and only what the calendar says now. Once the pair has scrolled away, phones and
// tablets keep the same two in a bar at the bottom (Piotr, 01.01.2027); beside the people themselves it is not needed.
// The bar lives in the dock (providers.tsx) above the cookie question. It gives way to the open form and to the bar of an
// unfinished booking, and on a low screen (a phone on its side, or the cookie question on a small phone) to the text: the
// sticky header has the same two actions, as it does on a computer.

const { header, contact, booking } = translations.lt;
/** --spacing-header: what the sticky header covers on the screens that have the bar. */
const HEADER = 72;

/** Tells when an element comes into view below the header, or leaves it. */
function watch(element: Element, tell: (entry: IntersectionObserverEntry) => void) {
  const observer = new IntersectionObserver((entries) => tell(entries[entries.length - 1]), { rootMargin: `-${HEADER}px 0px 0px 0px` });
  observer.observe(element);
  return () => observer.disconnect();
}

/** «Laisvų laikų yra artimiausiomis dienomis», or the date of the earliest one. Empty until every person has answered. */
function useFreeTimes() {
  const { team } = usePageBooking()!.scope;
  const { nearest } = useServiceTimes();
  const answers = team!.map(nearest);
  const times = answers.filter((time) => typeof time === "object");
  if (times.some((time) => time.soon)) return "Laisvų laikų yra artimiausiomis dienomis";
  if (!times.length || answers.includes(undefined)) return null;
  return `Artimiausias laikas: ${dayMonth.format(Math.min(...times.map((time) => time.start)))}`;
}

export default function ServiceActions() {
  const pair = useRef<HTMLDivElement>(null);
  const [passed, setPassed] = useState(false);
  const [atPeople, setAtPeople] = useState(false);
  const bookingOpen = useBookingOpen();
  const freeTimes = useFreeTimes();

  useEffect(() => {
    const stop = [
      watch(pair.current!, (e) => setPassed(!e.isIntersecting && e.boundingClientRect.top < HEADER)),
      watch(document.getElementById("specialistai")!, (e) => setAtPeople(e.isIntersecting)),
    ];
    return () => stop.forEach((end) => end());
  }, []);

  return (
    <>
      <div ref={pair} data-service-actions className="flex flex-col gap-4 desk:flex-row desk:flex-wrap desk:gap-x-4 desk:gap-y-3">
        <div className="flex flex-col gap-2">
          <a href="#specialistai" className="btn btn-dark w-full sm:w-auto sm:self-start">
            Rinktis specialistą ir laiką
          </a>
          {/* The line keeps its place while the calendar answers; on the narrowest phones it is two. */}
          <p role="status" className="min-h-6 max-[335px]:min-h-12 text-small text-graphite">
            {freeTimes}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <a
            href={contact.phoneHref}
            className="btn w-full sm:w-auto sm:self-start px-3 sm:px-5 ring-2 ring-inset ring-graphite text-ink hover:bg-ground-hover"
          >
            <span className="text-balance text-center">
              Pasitarti telefonu: <span className="whitespace-nowrap">{contact.phone}</span>
            </span>
          </a>
          <p className="text-small text-graphite">{booking.hoursValue}</p>
        </div>
      </div>
      {passed &&
        !atPeople &&
        createPortal(
          <div
            data-service-bar
            role="group"
            aria-label={header.book}
            hidden={bookingOpen}
            className="pointer-events-auto order-first mx-auto w-full max-w-[440px] grid grid-cols-2 gap-2 rounded-full border border-rule bg-paper p-2 shadow-[0_8px_32px_rgba(43,44,43,0.16)] transition-[opacity,translate] duration-200 starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none lg:hidden tight:hidden [@media(max-height:400px)]:hidden [[data-dock]:has([data-booking-resume])_&]:hidden"
          >
            <a href={contact.phoneHref} className="btn px-3 bg-ground text-ink hover:bg-ground-hover">
              <Phone size={20} aria-hidden="true" />
              {header.call}
            </a>
            <a href="#specialistai" className="btn btn-dark px-3">
              {header.time}
            </a>
          </div>,
          document.querySelector("[data-dock]")!,
        )}
    </>
  );
}
