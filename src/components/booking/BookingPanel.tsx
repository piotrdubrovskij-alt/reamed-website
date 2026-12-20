"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SPECIALIST_NAMES } from "@/components/reviews/format";
import type { BookingScope } from "@/lib/booking/options";
import { bookingCopy } from "@/lib/booking/copy";
import { Spinner } from "./ui";

// Booking on the page itself: any «Rinktis laiką» opens this panel with the full flow of /rezervacija
// (BookingContent), limited to the people and visits that fit the page (BookingScope). The flow loads
// only when the panel opens. /rezervacija stays the address of the link and the way out of the panel.

function Loading() {
  const { lang } = useLanguage();
  return <Spinner label={bookingCopy[lang].loadingSlots} />;
}

const BookingContent = dynamic(() => import("./BookingContent"), { loading: Loading });

type Opening = { scope: BookingScope; trigger: HTMLAnchorElement; path: string };
const Launcher = createContext<((opening: Opening) => void) | null>(null);
const PanelOpen = createContext(false);
export const useBookingOpen = () => useContext(PanelOpen);

function fallback(specialist?: string) {
  return specialist ? `/rezervacija?specialistas=${specialist}` : "/rezervacija";
}

/** One label everywhere, «Rinktis laiką»; who and what it is about is added for screen readers only.
 * Normal HTML navigation without JS, on modified clicks or if the browser lacks modal dialogs.
 * The existing document click listener counts this anchor, just like /rezervacija. */
export function BookingLink({ scope = {}, className, children, context }: {
  scope?: BookingScope; className?: string; children?: ReactNode; context?: string;
}) {
  const open = useContext(Launcher);
  const { lang } = useLanguage();
  const en = lang === "en";
  return (
    <a
      href={fallback(scope.specialist)}
      aria-haspopup="dialog"
      className={className ?? "link-action inline-flex items-center min-h-11 text-small"}
      onClick={(event) => {
        if (!open || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !window.HTMLDialogElement?.prototype.showModal) return;
        event.preventDefault();
        open({ scope, trigger: event.currentTarget, path: window.location.pathname });
      }}
    >
      {children ?? (en ? "Choose a time" : "Rinktis laiką")}
      {scope.specialist && <span className="sr-only">, {SPECIALIST_NAMES[scope.specialist]}</span>}
      {context && <span className="sr-only">, {context}</span>}
    </a>
  );
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [opening, setOpening] = useState<Opening | null>(null);
  const path = usePathname();
  const active = opening?.path === path ? opening : null;
  if (opening && !active) setOpening(null);
  return (
    <Launcher.Provider value={setOpening}>
      <PanelOpen.Provider value={Boolean(active)}>{children}</PanelOpen.Provider>
      {active && <Panel opening={active} close={() => setOpening(null)} />}
    </Launcher.Provider>
  );
}

function Panel({ opening, close }: { opening: Opening; close: () => void }) {
  const { lang } = useLanguage();
  const copy = bookingCopy[lang];
  const ref = useRef<HTMLDialogElement>(null);
  const { trigger, scope } = opening;
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="visit-panel-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className="m-auto w-full max-w-full h-dvh max-h-dvh sm:h-auto sm:max-h-[92dvh] sm:w-[94vw] sm:max-w-[820px] sm:rounded-[28px] bg-ground text-ink backdrop:bg-ink/50 overscroll-contain"
    >
      {/* Phone: a full-screen sheet with the page gutters. From sm: a card in the middle. */}
      <div>
        <div className="sticky top-0 z-10 bg-ground flex items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:pt-6">
          <h2 id="visit-panel-title" className="text-h3-m font-medium tracking-[-0.015em]">{copy.title}</h2>
          <button type="button" onClick={close} aria-label={copy.close}
            className="shrink-0 inline-flex items-center justify-center size-11 rounded-full bg-paper transition-colors hover:bg-ground-hover">
            <X aria-hidden="true" size={22} />
          </button>
        </div>
        <div className="px-5 pt-1 pb-6 sm:px-8 sm:pb-8">
          <BookingContent scope={scope} />
          <div className="mt-6 flex flex-wrap items-center gap-x-7 text-small">
            <a className="link-action inline-flex items-center min-h-11" data-booking-fallback href={fallback(scope.specialist)}>
              {lang === "en" ? "Open booking page" : "Atverti registracijos puslapį"}
            </a>
            <a className="link-action inline-flex items-center min-h-11" href={copy.phoneHref}>{copy.phone}</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
