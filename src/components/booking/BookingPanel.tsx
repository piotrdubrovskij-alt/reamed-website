"use client";

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SPECIALIST_NAMES } from "@/components/reviews/format";
import { enterForm, leaveForm } from "@/lib/analytics";
import { pageService, type BookingScope } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { bookingCopy } from "@/lib/booking/copy";
import { clockTime, longDate } from "@/lib/booking/format";
import { FIRST_VISIT, formatPrice, specialistVisit } from "@/data/prices";
import { Button, Spinner } from "./ui";

// Booking on the page itself: any «Rinktis laiką» opens this panel with the full flow of /rezervacija
// (BookingContent), limited to the people and visits that fit the page (BookingScope). The flow loads
// only when the panel opens. /rezervacija stays the address of the link and, until a time is chosen, the way
// out of the panel.
//
// Closing folds the panel, it does not throw the booking away (Piotr 20.12.2026): the cross, Esc, a click
// beside it and the browser's «back» leave the form as it was, with the chosen time, the step and the same
// order, and a bar at the bottom of the page offers to continue. The clinic system keeps a held time until
// its own `expiresAt`, whatever the browser does, so nothing here promises that closing frees the time.
// Everything lives in memory of this tab only: no web storage, no address, no history state but a bare mark.

function Loading() {
  const { lang } = useLanguage();
  return <Spinner label={bookingCopy[lang].loadingSlots} />;
}

const BookingContent = dynamic(() => import("./BookingContent"), { loading: Loading });

/** What the form in the panel tells the page around it. No contacts and no order number. */
export type FormStatus = {
  /** Something would be lost: a chosen time, typed contacts or an order. */
  dirty: boolean;
  /** A request about the hold or the payment is on its way. */
  busy: boolean;
  /** The first chosen visit. */
  start: number | null;
  who: string;
  /** The clinic system's end of the hold, for the order of exactly these choices. */
  heldUntil: number | null;
  expired: boolean;
  /** The answer the form holds now: it may have been changed inside the form since the page gave it. */
  type: VisitType | null;
};
const blank: FormStatus = { dirty: false, busy: false, start: null, who: "", heldUntil: null, expired: false, type: null };

type Bridge = { visible: boolean; report: (status: FormStatus) => void; discard: () => void };
const BridgeContext = createContext<Bridge | null>(null);
/** For BookingContent: null on /rezervacija, the panel's side of the form inside the panel. */
export const useFormBridge = () => useContext(BridgeContext);

/** `form` is the number the statistics know the form by: a form replaced before anything was chosen in it
 * (another answer on the page) is still the same started form, with one view. */
type Session = { id: number; form: number; scope: BookingScope; key: string };
type Store = {
  session: Session | null;
  open: boolean;
  status: FormStatus;
  launch: (scope: BookingScope, trigger: HTMLElement) => void;
  resume: (trigger: HTMLElement) => void;
  discard: () => void;
};
const StoreContext = createContext<Store | null>(null);
const PanelOpen = createContext(false);
export const useBookingOpen = () => useContext(PanelOpen);

/** The mark of the history entry the open panel adds, so that «back» folds the panel and stays on the page. */
const MARK = "reamedForm";
const marked = () => Boolean((window.history.state as Record<string, unknown> | null)?.[MARK]);
/** The result of a payment, an order by its link and the account: an unfinished form must not follow there. */
const AFTER_FORM = /^\/rezervacija\/(rezultatas|uzsakymas|mano-vizitai)(\/|$)/;

const keyOf = (scope: BookingScope) =>
  JSON.stringify([scope.service ?? null, scope.specialist ?? null, scope.team ?? null, Boolean(scope.nearest), scope.visitType ?? null,
    scope.visits ?? null, scope.pick?.start ?? null]);

function fallback(specialist?: string) {
  return specialist ? `/rezervacija?specialistas=${specialist}` : "/rezervacija";
}

/** One label everywhere, «Rinktis laiką»; who and what it is about is added for screen readers only.
 * Normal HTML navigation without JS, on modified clicks or if the browser lacks modal dialogs: to /rezervacija, or to
 * `href`, the page's own form (unified service pages).
 * The existing document click listener counts this anchor, just like /rezervacija. */
export function BookingLink({ scope = {}, href = fallback(scope.specialist), className, children, context }: {
  scope?: BookingScope; href?: string; className?: string; children?: ReactNode; context?: string;
}) {
  const store = useContext(StoreContext);
  const { lang } = useLanguage();
  const en = lang === "en";
  return (
    <a
      href={href}
      aria-haspopup="dialog"
      className={className ?? "link-action inline-flex items-center min-h-11 text-small"}
      onClick={(event) => {
        if (!store || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !window.HTMLDialogElement?.prototype.showModal) return;
        event.preventDefault();
        store.launch(scope, event.currentTarget);
      }}
    >
      {children ?? (en ? "Choose a time" : "Rinktis laiką")}
      {scope.specialist && <span className="sr-only">, {SPECIALIST_NAMES[scope.specialist]}</span>}
      {context && <span className="sr-only">, {context}</span>}
    </a>
  );
}

/** The first step of the form on the page itself (problem pages, December 2026): the question about the first
 * or a follow-up visit stands in the article, and the answer opens the form over the same page with that answer
 * taken, at the choice of the time. Nothing is asked from the booking system until then. Without JS, on a
 * modified click or without modal dialogs each answer is a plain link to /rezervacija, as BookingLink.
 * The first visit's name, duration and price come from src/data/prices.ts: «nuo» when the page's team has
 * the specialist with a price of their own. */
export function BookingStart({ scope, tone = "ground" }: { scope: BookingScope; tone?: "ground" | "paper" }) {
  const store = useContext(StoreContext);
  const { lang } = useLanguage();
  const c = bookingCopy[lang];
  const id = useId();
  const price = formatPrice(FIRST_VISIT.price, lang);
  const own = !scope.team || scope.team.some((slug) => slug === specialistVisit.slug);
  const answers = [
    ["first_visit", c.firstVisit, `${FIRST_VISIT.name[lang]}, ${FIRST_VISIT.duration[lang]}, ${own ? c.startFrom(price) : price}`],
    ["returning", c.returning, scope.service === "gydomasis-masazas" ? c.returningHint : c.startFollowUp],
  ] as const;
  return (
    <div role="group" aria-labelledby={id} data-booking-start className="flex flex-col gap-3 max-w-[640px]">
      <p id={id} className="text-body font-medium">{c.visitTypeQuestion}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {answers.map(([visitType, title, hint]) => (
          <a
            key={visitType}
            href={fallback(scope.specialist)}
            aria-haspopup="dialog"
            data-visit={visitType}
            className={`flex flex-col gap-1 rounded-[20px] px-5 py-4 text-ink no-underline transition-colors ${
              tone === "ground" ? "bg-paper hover:bg-white" : "bg-ground hover:bg-ground-hover"
            }`}
            onClick={(event) => {
              if (!store || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
                event.shiftKey || event.altKey || !window.HTMLDialogElement?.prototype.showModal) return;
              event.preventDefault();
              store.launch({ ...scope, visitType }, event.currentTarget);
            }}
          >
            <span className="text-body font-medium">{title}</span>
            <span className="text-small text-graphite">{hint}</span>
          </a>
        ))}
      </div>
      <p className="text-small text-graphite">{c.startNote}</p>
    </div>
  );
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const [status, setStatus] = useState<FormStatus>(blank);
  /** Another page asked for a form while this one is unfinished: the person chooses, nothing is dropped silently. */
  const [pending, setPending] = useState<{ scope: BookingScope; key: string } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const serial = useRef(0);
  const live = useRef(false);
  const path = usePathname();

  // Leaving the page folds the panel; the unfinished form stays in memory and the bar follows.
  if (open && openedOn !== path) {
    setOpen(false);
    setPending(null);
  }
  if (session && AFTER_FORM.test(path)) {
    setSession(null);
    setStatus(blank);
    setPending(null);
    setOpen(false);
  }

  useEffect(() => {
    live.current = session !== null;
  }, [session]);
  useEffect(() => {
    if (!open || pending) leaveForm();
  }, [open, pending]);

  const show = () => {
    if (!marked()) window.history.pushState({ [MARK]: true }, "");
    setOpenedOn(window.location.pathname);
    setOpen(true);
  };

  // «Back» with the panel open folds it; «forward» to the same entry opens the same form again.
  useEffect(() => {
    const onPop = () => {
      if (!marked()) {
        setOpen(false);
        setPending(null);
      } else if (live.current) {
        setOpenedOn(window.location.pathname);
        setOpen(true);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const start = (scope: BookingScope, key: string) => {
    const id = ++serial.current;
    setSession({ id, form: session && !status.dirty ? session.form : id, scope, key });
    setStatus(blank);
    setPending(null);
    show();
  };
  const fold = () => {
    setOpen(false);
    setPending(null);
    if (marked()) window.history.back();
  };
  const discard = useCallback(() => {
    setSession(null);
    setStatus(blank);
    setPending(null);
    setOpen(false);
  }, []);
  const report = useCallback((next: FormStatus) => {
    setStatus((prev) =>
      (Object.keys(next) as (keyof FormStatus)[]).every((key) => prev[key] === next[key]) ? prev : next,
    );
  }, []);

  const store: Store = {
    session,
    open,
    status,
    launch(scope, element) {
      trigger.current = element;
      const key = keyOf(scope);
      // An answer given on the page is explicit: the form must hold that answer, not one changed inside it earlier.
      const same = session?.key === key && (!scope.visitType || status.type === null || status.type === scope.visitType);
      if (same) show();
      else if (session && status.dirty) {
        setPending({ scope, key });
        show();
      } else start(scope, key);
    },
    resume(element) {
      if (!session) return;
      trigger.current = element;
      show();
    },
    discard,
  };
  const bridge = useMemo<Bridge>(
    () => ({ visible: open && !pending, report, discard }),
    [open, pending, report, discard],
  );

  return (
    <StoreContext.Provider value={store}>
      <PanelOpen.Provider value={open}>{children}</PanelOpen.Provider>
      {session && (
        <Panel
          key={session.id}
          session={session}
          open={open}
          status={status}
          other={Boolean(pending)}
          trigger={trigger}
          fold={fold}
          onContinue={() => setPending(null)}
          onNew={() => pending && start(pending.scope, pending.key)}
        >
          <BridgeContext.Provider value={bridge}>
            <BookingContent scope={session.scope} />
          </BridgeContext.Provider>
        </Panel>
      )}
    </StoreContext.Provider>
  );
}

/** «gruodžio 21 d., pirmadienis, 10:00 · Vardas Pavardė» and what is known about the hold. */
function Kept({ status, className }: { status: FormStatus; className?: string }) {
  const { lang } = useLanguage();
  const c = bookingCopy[lang];
  return (
    <p className={className}>
      {status.start !== null && (
        <span className="block tabular-nums tight:hidden">
          {longDate(status.start, lang)}, {clockTime(status.start, lang)}
          {status.who && ` · ${status.who}`}
        </span>
      )}
      {status.expired ? (
        <span className="block">{c.resumeExpired}</span>
      ) : (
        status.heldUntil !== null && <span className="block tabular-nums">{c.holdUntil(clockTime(status.heldUntil, lang))}.</span>
      )}
    </p>
  );
}

function Panel({ session, open, status, other, trigger, fold, onContinue, onNew, children }: {
  session: Session;
  open: boolean;
  status: FormStatus;
  other: boolean;
  trigger: React.RefObject<HTMLElement | null>;
  fold: () => void;
  onContinue: () => void;
  onNew: () => void;
  children: ReactNode;
}) {
  const { lang } = useLanguage();
  const copy = bookingCopy[lang];
  const service = pageService(session.scope, lang);
  const ref = useRef<HTMLDialogElement>(null);
  const held = !status.expired && status.heldUntil !== null;
  useEffect(() => {
    if (!open) return;
    const dialog = ref.current!;
    const opener = trigger.current;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
      // Back to where the person was: the link that opened the form, or the bar if that link is gone or hidden.
      requestAnimationFrame(() => {
        const back = opener?.getClientRects().length ? opener : document.querySelector<HTMLElement>("[data-booking-resume] button");
        back?.focus({ preventScroll: true });
      });
    };
  }, [open, trigger]);
  // The form is on the screen (the dialog did open, and it shows the form, not the question about another
  // one): only now it counts as the booking page for the statistics.
  useEffect(() => {
    if (open && !other && ref.current?.open) enterForm(session.form);
  }, [open, other, session.form]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="visit-panel-title"
      onCancel={(event) => { event.preventDefault(); fold(); }}
      onClick={(event) => { if (event.target === event.currentTarget) fold(); }}
      className="m-auto w-full max-w-full h-dvh max-h-dvh sm:h-auto sm:max-h-[92dvh] sm:w-[94vw] sm:max-w-[820px] sm:rounded-[28px] bg-ground text-ink backdrop:bg-ink/50 overscroll-contain"
    >
      {/* Phone: a full-screen sheet with the page gutters. From sm: a card in the middle. */}
      <div>
        <div className="sticky top-0 z-10 bg-ground flex items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:pt-6">
          <h2 id="visit-panel-title" className="text-h3-m font-medium tracking-[-0.015em]">
            {service ?? copy.title}
            {service && <span className="block text-small font-normal tracking-normal text-graphite">{copy.title}</span>}
          </h2>
          <button type="button" onClick={fold} aria-label={copy.close}
            className="shrink-0 inline-flex items-center justify-center size-11 rounded-full bg-paper transition-colors hover:bg-ground-hover">
            <X aria-hidden="true" size={22} />
          </button>
        </div>
        <div className="px-5 pt-1 pb-6 sm:px-8 sm:pb-8">
          {other && (
            <div data-booking-other className="flex flex-col gap-4 rounded-[20px] bg-paper p-5 sm:p-8">
              <h3 className="text-h3-m font-medium tracking-[-0.015em]">{copy.otherTitle}</h3>
              <Kept status={status} className="text-body" />
              <p className="text-small text-graphite">
                {copy.otherText}
                {held && ` ${copy.resumeDiscardHeld(clockTime(status.heldUntil!, lang))}`}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <Button onClick={onContinue}>{copy.otherContinue}</Button>
                <button type="button" onClick={onNew} disabled={status.busy}
                  className="link-action inline-flex items-center min-h-11 text-body cursor-pointer disabled:opacity-40">
                  {copy.otherNew}
                </button>
              </div>
            </div>
          )}
          {/* The unfinished form stays mounted behind the question: its state is the booking. */}
          <div hidden={other}>{children}</div>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 text-small">
            {/* The way out to the booking page starts an empty form there. It is offered only while nothing would
                be lost, and never in a form started by the answer in the article: that path stays on the article. A
                unified service page (`visits`) never offers it: /rezervacija lists every specialist. */}
            {!session.scope.visitType && !session.scope.visits && !status.dirty && !other && (
              <Link className="link-action inline-flex items-center min-h-11" data-booking-fallback prefetch={false}
                href={fallback(session.scope.specialist)}>
                {copy.openBookingPage}
              </Link>
            )}
            <a className="link-action inline-flex items-center min-h-11" href={copy.phoneHref}>{copy.phone}</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** The folded, unfinished form: a bar at the bottom of every page of this tab until it is continued or dropped.
 * On a low screen with the cookie banner under it (`tight:`, globals.css) only the deadline and «Tęsti» stay;
 * the rest is back once the banner is answered, and in the form itself. */
export function BookingResume() {
  const store = useContext(StoreContext);
  const { lang } = useLanguage();
  const c = bookingCopy[lang];
  const [asking, setAsking] = useState<number | null>(null);
  if (!store?.session || store.open || !store.status.dirty) return null;
  const { status, session } = store;
  const sure = asking === session.id;
  const held = !status.expired && status.heldUntil !== null;
  return (
    <section
      data-booking-resume
      aria-label={c.resumeTitle}
      className="pointer-events-auto mx-auto desk:mx-0 w-full max-w-[760px] rounded-[20px] bg-graphite p-4 desk:px-5 tight:p-3 tight:pl-4 text-white [--focus-ring:var(--color-mint)] flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 tight:flex-row tight:items-center"
    >
      <div className="flex-1 text-small text-on-dark" role="status">
        <p className={`text-body font-medium text-white ${held || status.expired ? "tight:hidden" : ""}`}>{c.resumeTitle}</p>
        {sure && (
          <p className="tight:hidden">
            {c.resumeDiscardAsk}
            {held && ` ${c.resumeDiscardHeld(clockTime(status.heldUntil!, lang))}`}
          </p>
        )}
        <Kept status={status} className={sure ? "hidden tight:block" : undefined} />
        {status.busy && <p>{c.resumeWait}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:shrink-0">
        <button type="button" className="btn btn-mint" onClick={(event) => { setAsking(null); store.resume(event.currentTarget); }}>
          {c.resumeContinue}
        </button>
        <button
          type="button"
          disabled={status.busy}
          className="link-action inline-flex items-center min-h-11 text-small cursor-pointer disabled:opacity-40 tight:hidden"
          onClick={() => (sure ? store.discard() : setAsking(session.id))}
        >
          {sure ? c.resumeDiscardYes : c.resumeDiscard}
        </button>
      </div>
    </section>
  );
}
