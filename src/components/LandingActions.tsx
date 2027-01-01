"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Phone } from "lucide-react";
import { useBookingOpen } from "@/components/booking/BookingPanel";
import { PageBookingLink } from "@/components/booking/PageBooking";
import { useLanguage } from "@/contexts/LanguageContext";

const dock = () => document.querySelector("[data-dock]")!;

// «Rinktis laiką» and «Skambinti» of an ad landing page. The pair stands on the first screen; on phones and tablets
// the same pair is in a bar at the bottom whenever that one is out of sight (Piotr, 01.01.2027), so one of them is always
// at hand. The bar lives in the dock (providers.tsx) above the cookie question. It gives way to the open form and to the
// bar of an unfinished booking, and on a low screen (a phone on its side, or the cookie question on a small phone) to the
// text: the sticky header has the same two actions, as it does on a computer.
export default function LandingActions() {
  const pair = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const bookingOpen = useBookingOpen();
  const { t } = useLanguage();

  useEffect(() => {
    // In sight = below the sticky header and above whatever the dock shows.
    const check = () => {
      const { top, bottom } = pair.current!.getBoundingClientRect();
      const header = document.querySelector("header")!.getBoundingClientRect();
      setAway(top < header.bottom || bottom > dock().getBoundingClientRect().top);
    };
    const size = new ResizeObserver(check);
    size.observe(dock());
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      size.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <>
      <div ref={pair} data-landing-actions className="flex flex-wrap items-center gap-x-7 gap-y-2">
        <PageBookingLink className="btn btn-dark" />
        <a href={t.contact.phoneHref} className="link-action inline-flex items-center gap-2.5 min-h-11 text-body">
          <Phone size={20} aria-hidden="true" />
          {t.header.call}
        </a>
      </div>
      {away &&
        createPortal(
          <div
            data-landing-bar
            role="group"
            aria-label={t.header.book}
            hidden={bookingOpen}
            className="pointer-events-auto order-first mx-auto w-full max-w-[440px] grid grid-cols-2 gap-2 rounded-full border border-rule bg-paper p-2 shadow-[0_8px_32px_rgba(43,44,43,0.16)] transition-[opacity,translate] duration-200 starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none lg:hidden tight:hidden [@media(max-height:400px)]:hidden [[data-dock]:has([data-booking-resume])_&]:hidden"
          >
            <a href={t.contact.phoneHref} className="btn px-3 bg-ground text-ink hover:bg-ground-hover">
              <Phone size={20} aria-hidden="true" />
              {t.header.call}
            </a>
            <PageBookingLink className="btn btn-dark px-3" />
          </div>,
          dock(),
        )}
    </>
  );
}
