"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Phone } from "lucide-react";
import { useBookingOpen } from "@/components/booking/BookingPanel";
import { translations } from "@/lib/translations";

// The two actions of a unified service page: down to the people and their free times, or a call. Nothing live stands here:
// the nearest time is in each specialist's card (Piotr, 02.01.2027). A computer also shows the number to dial. Once the pair
// has scrolled away, phones and tablets keep the same two in a bar at the bottom; beside the people it is not needed.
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

export default function ServiceActions() {
  const pair = useRef<HTMLDivElement>(null);
  const [passed, setPassed] = useState(false);
  const [atPeople, setAtPeople] = useState(false);
  const bookingOpen = useBookingOpen();

  useEffect(() => {
    const stop = [
      watch(pair.current!, (e) => setPassed(!e.isIntersecting && e.boundingClientRect.top < HEADER)),
      watch(document.getElementById("specialistai")!, (e) => setAtPeople(e.isIntersecting)),
    ];
    return () => stop.forEach((end) => end());
  }, []);

  return (
    <>
      <div ref={pair} data-service-actions className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#specialistai" className="btn btn-mint">
            Registruotis internetu
          </a>
          {/* The outline in the darker teal: the mint itself is too pale on this ground to show a button. */}
          <a href={contact.phoneHref} className="btn ring-2 ring-inset ring-focus text-ink hover:bg-ground-hover">
            <Phone size={20} aria-hidden="true" className="text-focus" />
            Pasitarti telefonu
          </a>
        </div>
        <p className="text-small text-graphite">
          <span className="hidden desk:inline">{contact.phone}, </span>
          {booking.hoursValue}
        </p>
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
