"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Phone, Plus, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { specialists } from "@/lib/specialists";
import { keepUnfinished, trackBooking } from "@/lib/analytics";
import { api } from "@/lib/booking/client";
import { bookingCopy } from "@/lib/booking/copy";
import { suggestEmail } from "@/lib/booking/email-hint";
import {
  SPECIALIST_SLUGS,
  bookingRole,
  clockTime,
  durationLabel,
  money,
  serviceName,
  longDate,
} from "@/lib/booking/format";
import { offers, pageService, type BookingScope, type TimedPair } from "@/lib/booking/options";
import { useFormBridge } from "./BookingPanel";
import NearestTimes from "./NearestTimes";
import type { CartItem, InvoiceBuyerInput, OrderView, VisitType } from "@/lib/booking/types";
import { useCatalogue } from "@/lib/booking/useCatalogue";
import { errorText } from "./OrderItems";
import SlotPicker, { type Slot } from "./SlotPicker";
import { Button, Card, CardTitle, Choice, Field, Notice, Spinner, inputClass } from "./ui";

type Step = 1 | 2 | 3;
type Contacts = { firstName: string; lastName: string; phone: string; email: string };
const emptyContacts: Contacts = { firstName: "", lastName: "", phone: "", email: "" };
// The invoice buyer (Piotr 03.11.2026): the patient by default, or a company with its details.
type Invoice = { type: "person" | "company"; name: string; code: string; vatCode: string; address: string };
const emptyInvoice: Invoice = { type: "person", name: "", code: "", vatCode: "", address: "" };
type InvoiceErrors = Partial<Record<"invoiceName" | "invoiceCode" | "invoiceVatCode" | "invoiceAddress", string>>;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@.]{2,24}$/;
const COMPANY_CODE = /^\d{7,12}$/;
const VAT_CODE = /^[A-Z]{2}[A-Z0-9]{2,13}$/;

function invoiceInput(invoice: Invoice): InvoiceBuyerInput {
  const address = invoice.address.trim();
  if (invoice.type === "company") {
    const vatCode = invoice.vatCode.replace(/\s/g, "").toUpperCase();
    return {
      type: "company",
      name: invoice.name.trim(),
      code: invoice.code.replace(/\s/g, ""),
      ...(vatCode ? { vatCode } : {}),
      address,
    };
  }
  return address ? { type: "person", address } : { type: "person" };
}
const MAX_ITEMS = 10;

type CartLine = CartItem & { end: number; amountCents: number; durationMinutes: number };

const idOf = (slug: string) => Object.keys(SPECIALIST_SLUGS).find((key) => SPECIALIST_SLUGS[key] === slug) ?? "";

function Steps({ step, labels }: { step: Step; labels: readonly string[] }) {
  // Numbered circles, 16px (the site standard of 20.12.2026: no text under 16px). The current step is
  // graphite, as every chosen thing on the site. On the phone only the current step shows its name.
  return (
    <ol className="flex items-center gap-x-3 text-small whitespace-nowrap">
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const current = n === step;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={current ? "step" : undefined}>
            <span
              className={`inline-flex size-8 items-center justify-center rounded-full font-medium tabular-nums ${
                current ? "bg-graphite text-white" : n < step ? "bg-paper text-ink" : "bg-paper text-graphite"
              }`}
            >
              {n}
            </span>
            <span className={current ? "font-medium text-ink" : `sr-only sm:not-sr-only ${n < step ? "text-ink" : "text-graphite"}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function BookingContent({ scope }: { scope?: BookingScope }) {
  const [nearest, setNearest] = useState(scope?.nearest ?? false);
  const [showTeam, setShowTeam] = useState(!scope?.specialist);
  const root = useRef<HTMLDivElement>(null);
  const request = useRef<{ payload: string; id: string } | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  // In the panel the form outlives its closing: folded, it keeps the time, the step and the order (BookingPanel).
  const bridge = useFormBridge();
  const visible = bridge?.visible ?? true;
  const shown = useRef(visible);
  useEffect(() => {
    shown.current = visible;
  }, [visible]);
  // A form limited by `scope` is in the panel, or on a page of its own (PageBookingForm).
  const inPanel = bridge !== null;
  // The panel's fields have names of their own: a folded form and the form of /rezervacija can meet on one page.
  const ids = inPanel ? "visit" : "booking";
  /** The order for which a payment link has already been asked. */
  const started = useRef<string | null>(null);
  /** On the way to the bank or to the result: no «leave the page?» question. */
  const leaving = useRef(false);
  const { lang } = useLanguage();
  const c = bookingCopy[lang];
  const catalogue = useCatalogue();

  const [editType, setEditType] = useState(false);
  // Shown again after an answer on the page: a question left open by «Keisti» would stand over that answer.
  const [wasVisible, setWasVisible] = useState(visible);
  if (wasVisible !== visible) {
    setWasVisible(visible);
    if (visible && scope?.visitType) setEditType(false);
  }
  const [step, setStep] = useState<Step>(1);
  const [visitType, setVisitType] = useState<VisitType | null>(scope?.visitType ?? null);
  const [specialistId, setSpecialistId] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selecting, setSelecting] = useState(true);
  // The time in the address of the form's own page is gone: said above the calendar until another one is chosen.
  const [taken, setTaken] = useState(scope?.taken ?? false);
  const [contacts, setContacts] = useState<Contacts>(emptyContacts);
  const [accepted, setAccepted] = useState(false);
  const [invoice, setInvoice] = useState<Invoice>(emptyInvoice);
  const [errors, setErrors] = useState<Partial<Record<keyof Contacts | "terms", string>> & InvoiceErrors>({});
  const [order, setOrder] = useState<OrderView | null>(null);
  const [heldFor, setHeldFor] = useState<string | null>(null);
  const [busy, setBusy] = useState<"hold" | "pay" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [prefilled, setPrefilled] = useState(false);
  // The e-mail is proven by a code from the letter before the hold (Piotr 14.11.2026): a typo would
  // send the confirmation, the manage link and the invoice to a stranger. The code also signs the
  // patient in, so "Mano vizitai" opens after payment without typing the address again.
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [verify, setVerify] = useState<{
    phase: "idle" | "sending" | "code" | "checking";
    sentTo: string | null;
    code: string;
    error: string | null;
    continueAfter: boolean;
  }>({ phase: "idle", sentTo: null, code: "", error: null, continueAfter: false });
  // "Registruotis dar kartą" from the order page: ?specialistas=<slug>&paslauga=<service id>, and
  // the specialist's own page: ?specialistas=<slug> alone (16.11.2026) — applied once the catalogue
  // has arrived. (Read through the router: on a client-side navigation window.location still
  // shows the previous page when this mounts.)
  const searchParams = useSearchParams();
  const [preselect, setPreselect] = useState<{ specialist: string; service: string | null } | null>(() => {
    if (scope) return scope.specialist ? { specialist: scope.specialist, service: null } : null;
    const specialist = searchParams.get("specialistas");
    const service = searchParams.get("paslauga");
    return specialist ? { specialist, service } : null;
  });

  useEffect(() => {
    if (inPanel && visible && root.current) {
      root.current.closest("dialog")?.scrollTo(0, 0);
      root.current.focus({ preventScroll: true });
    }
  }, [step, inPanel, visible]);

  // The hold ends at the clinic system's `expiresAt`. One timer until that moment and none after it;
  // a tab that slept through it looks at the clock when it is shown again.
  const holdEnds = order?.expiresAt ?? null;
  useEffect(() => {
    if (holdEnds === null) return;
    const left = holdEnds - Date.now();
    if (left <= 0) return;
    const look = () => setNow(Date.now());
    const timer = setTimeout(look, left + 250);
    const onVisible = () => {
      if (document.visibilityState === "visible") look();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [holdEnds]);

  // A signed-in patient (Mano vizitai) gets the form filled in from the latest order (0.9.24);
  // without a session the request answers 403 and nothing changes.
  useEffect(() => {
    let active = true;
    api
      .me()
      .then((me) => {
        if (!active) return;
        setSessionEmail(me.email ? me.email.toLowerCase() : null);
        if (!me.profile) return;
        setContacts((prev) =>
          prev.firstName || prev.lastName || prev.phone || prev.email
            ? prev
            : { firstName: me.profile!.firstName, lastName: me.profile!.lastName, phone: me.profile!.phone, email: me.profile!.email },
        );
        setPrefilled(true);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const data = catalogue.status === "ready" ? catalogue.data : null;
  const services = useMemo(() => data?.catalogue.services ?? [], [data]);

  if (preselect && services.length) {
    // Adjusting state while rendering (the documented pattern): once, when the catalogue is here.
    const found = preselect.service ? services.find((s) => s.id === preselect.service) : undefined;
    const id = Object.keys(SPECIALIST_SLUGS).find((key) => SPECIALIST_SLUGS[key] === preselect.specialist);
    setPreselect(null);
    if (scope?.specialist && id) {
      setSpecialistId(id);
      // A free time pressed on the page (service pages): its visit is the order, the contacts come next.
      const { pick, visitType: type } = scope;
      const fits = pick && type && pick.start > now ? services.filter((s) => offers(s, id, type, scope)) : [];
      if (pick && fits.length === 1) {
        const [chosen] = fits;
        setCart([{ serviceId: chosen.id, specialistId: id, start: pick.start, end: pick.end,
          amountCents: chosen.amountCents!, durationMinutes: chosen.durationMinutes! }]);
        setSelecting(false);
        setStep(2);
      }
    } else if (found && id) {
      const type: VisitType = found.category === "consultation" ? "first_visit" : "returning";
      if (offers(found, id, type)) {
        setVisitType(type);
        setSpecialistId(id);
        setServiceId(found.id);
      }
    } else if (
      !preselect.service &&
      id &&
      services.some((service) => offers(service, id, "first_visit") || offers(service, id, "returning"))
    ) {
      // From the specialist's page: the person still answers first/returning, the specialist is chosen.
      setSpecialistId(id);
    }
  }

  const pairs = useMemo(() => {
    if (!visitType) return [];
    return specialists.flatMap((person) => {
      if (scope?.team && !scope.team.some((slug) => slug === person.slug)) return [];
      const specialistId = idOf(person.slug);
      if (!specialistId) return [];
      return services.filter((s) => offers(s, specialistId, visitType, scope))
        .map((service) => ({ service, specialistId, name: person.name }));
    });
  }, [services, visitType, scope]);
  const availableSpecialists = specialists.filter((person) => pairs.some((p) => p.specialistId === idOf(person.slug)));
  const serviceOptions = pairs.filter((p) => p.specialistId === specialistId).map((p) => p.service);
  const en = lang === "en";
  // A specialist change keeps a compatible service; a single option is taken at once.
  const service =
    serviceOptions.find((s) => s.id === serviceId) ?? (serviceOptions.length === 1 ? serviceOptions[0] : null);

  // A deep link can preselect both steps. A single compatible service is also
  // selected automatically. Record the first automatic resolution separately
  // from real changes, never during render or again on a catalogue refresh.
  const resolved = useRef({ specialist: false, service: false });
  const specialistReady = Boolean(!nearest && visitType && specialistId && serviceOptions.length);
  const serviceReady = Boolean(!nearest && service);
  useEffect(() => {
    if (specialistReady && !resolved.current.specialist) {
      resolved.current.specialist = true;
      trackBooking("booking_specialist_auto");
    }
    if (serviceReady && !resolved.current.service) {
      resolved.current.service = true;
      trackBooking("booking_service_auto");
    }
  }, [specialistReady, serviceReady]);

  // The answer given on the page itself (BookingStart) is a choice like one made here: counted once per form.
  const answered = useRef(Boolean(scope?.visitType));
  useEffect(() => {
    if (!answered.current) return;
    answered.current = false;
    trackBooking("booking_visit_type_selected");
  }, []);

  // So is a time pressed on the page, once it has become the order.
  const picked = useRef(Boolean(scope?.pick));
  useEffect(() => {
    if (!picked.current || !services.length) return;
    picked.current = false;
    if (cart.length) trackBooking("booking_slot_selected");
  }, [services.length, cart.length]);

  const total = cart.reduce((sum, line) => sum + line.amountCents, 0);
  const specialistName = (id: string) =>
    services.flatMap((s) => s.specialists).find((p) => p.id === id)?.name ?? "";
  const serviceLabel = (id: string) => {
    const found = services.find((s) => s.id === id);
    return found ? serviceName(found, lang) : id;
  };

  const chooseVisitType = (type: VisitType) => {
    setEditType(false);
    if (type === visitType) return;
    trackBooking("booking_visit_type_selected");
    setVisitType(type);
    setError(null);
    setTaken(false);
    setServiceId(null);
    setSlot(null);
    setCart([]);
    setSelecting(true);
    setOrder(null);
    setHeldFor(null);
  };

  function selectTime(choice: TimedPair) {
    const { service, specialistId, start, end } = choice;
    if (start <= Date.now()) {
      setError(c.slotsUnavailable);
      return;
    }
    if (nearest) {
      if (!resolved.current.specialist) trackBooking("booking_specialist_auto");
      if (!resolved.current.service) trackBooking("booking_service_auto");
      resolved.current = { specialist: true, service: true };
      setSpecialistId(specialistId);
      setServiceId(service.id);
    }
    trackBooking("booking_slot_selected");
    setSlot({ start, end });
    if (scope) {
      addToCart(choice);
      goTo(2);
    }
  }

  function addToCart(choice: TimedPair) {
    const { service, specialistId, start, end } = choice;
    const line: CartLine = {
      serviceId: service.id, specialistId, start, end,
      amountCents: service.amountCents!, durationMinutes: service.durationMinutes!,
    };
    setCart((prev) => [...prev.filter((l) => l.start !== line.start || l.specialistId !== line.specialistId), line]);
    setSlot(null);
    setSelecting(false);
    setError(null);
    setTaken(false);
  }
  const removeLine = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
    if (cart.length <= 1) setSelecting(true);
  };

  const emailSuggestion = useMemo(() => suggestEmail(contacts.email), [contacts.email]);

  const emailValue = contacts.email.trim().toLowerCase();
  const emailShape = EMAIL.test(emailValue);
  const emailVerified = emailShape && (verifiedEmail === emailValue || sessionEmail === emailValue);

  const sendCode = async (continueAfter: boolean) => {
    if (verify.phase === "sending" || verify.phase === "checking") return;
    if (!emailShape) {
      setErrors((prev) => ({ ...prev, email: contacts.email.trim() ? c.invalidEmail : c.required }));
      return;
    }
    setVerify((prev) => ({ ...prev, phase: "sending", error: null }));
    try {
      await api.requestCode(emailValue, lang);
      setVerify({ phase: "code", sentTo: emailValue, code: "", error: null, continueAfter });
    } catch (e) {
      setVerify((prev) => ({ ...prev, phase: "idle", error: errorText(e, lang) }));
    }
  };

  const confirmCode = async () => {
    const code = verify.code.replace(/\s+/g, "");
    if (!verify.sentTo || verify.phase !== "code" || verify.sentTo !== emailValue) return;
    if (!/^\d{6}$/.test(code)) {
      setVerify((prev) => ({ ...prev, error: c.emailCodeRequired }));
      return;
    }
    setVerify((prev) => ({ ...prev, phase: "checking", error: null }));
    try {
      const signedIn = await api.verifyCode(verify.sentTo, code);
      if (!mounted.current) return;
      const email = signedIn.email.toLowerCase();
      setVerifiedEmail(email);
      setSessionEmail(email);
      setErrors((prev) => ({ ...prev, email: undefined }));
      const goOn = verify.continueAfter;
      setVerify({ phase: "idle", sentTo: null, code: "", error: null, continueAfter: false });
      if (goOn) await toPayment(email);
    } catch (e) {
      setVerify((prev) => ({ ...prev, phase: "code", error: errorText(e, lang) }));
    }
  };

  const validateContacts = (): boolean => {
    const next: typeof errors = {};
    if (!contacts.firstName.trim()) next.firstName = c.required;
    if (!contacts.lastName.trim()) next.lastName = c.required;
    const digits = contacts.phone.replace(/[^\d]/g, "");
    if (!contacts.phone.trim()) next.phone = c.required;
    else if (digits.length < 7 || digits.length > 15) next.phone = c.invalidPhone;
    if (!contacts.email.trim()) next.email = c.required;
    else if (!EMAIL.test(contacts.email.trim())) next.email = c.invalidEmail;
    if (!accepted) next.terms = c.acceptRequired;
    if (invoice.type === "company") {
      if (!invoice.name.trim()) next.invoiceName = c.required;
      const code = invoice.code.replace(/\s/g, "");
      if (!code) next.invoiceCode = c.required;
      else if (!COMPANY_CODE.test(code)) next.invoiceCode = c.invalidCompanyCode;
      const vatCode = invoice.vatCode.replace(/\s/g, "").toUpperCase();
      if (vatCode && !VAT_CODE.test(vatCode)) next.invoiceVatCode = c.invalidVatCode;
      if (!invoice.address.trim()) next.invoiceAddress = c.required;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const payloadKey = JSON.stringify({
    visitType,
    lang,
    cart: cart.map((l) => [l.serviceId, l.specialistId, l.start]),
    contacts,
    invoice: invoiceInput(invoice),
  });

  const hold = async (): Promise<OrderView | null> => {
    if (!visitType || !cart.length || busy || !mounted.current || !data?.paymentsEnabled) return null;
    if (order && heldFor === payloadKey && order.expiresAt > Date.now() + 30_000) return order;
    setBusy("hold");
    setError(null);
    try {
      // A retry after a lost response must refer to the same hold.
      if (request.current?.payload !== payloadKey || (order && order.expiresAt <= Date.now())) {
        request.current = { payload: payloadKey, id: crypto.randomUUID() };
      }
      const held = await api.hold({
        requestId: request.current.id,
        visitType,
        locale: lang,
        patient: {
          firstName: contacts.firstName.trim(),
          lastName: contacts.lastName.trim(),
          phone: contacts.phone.trim(),
          email: contacts.email.trim(),
        },
        items: cart.map(({ serviceId, specialistId, start }) => ({ serviceId, specialistId, start })),
        acceptedTerms: true,
        invoice: invoiceInput(invoice),
      });
      if (!mounted.current) return null;
      if (held.status !== "held" || held.items.length !== cart.length ||
          held.items.some((item) => !cart.some((line) => line.start === item.start && line.serviceId === item.serviceId &&
            line.specialistId === item.specialistId && line.amountCents === item.amountCents &&
            line.durationMinutes === item.durationMinutes)) || held.totalCents !== total) {
        setError(en ? "The booking details changed. Please check the time and price again." :
          "Pasikeitė vizito duomenys. Dar kartą patikrinkite laiką ir kainą.");
        return null;
      }
      trackBooking("booking_order_created");
      setOrder(held);
      setHeldFor(payloadKey);
      return held;
    } catch (e) {
      setError(errorText(e, lang));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const toPayment = async (justVerified?: string) => {
    if (busy || !mounted.current || !validateContacts()) return;
    if (!emailVerified && justVerified !== emailValue) {
      // Everything else is fine: ask for the code now and carry on by itself once it is right.
      if (verify.phase === "code" && verify.sentTo === emailValue) {
        setVerify((prev) => ({ ...prev, continueAfter: true, error: prev.code ? prev.error : c.emailCodeRequired }));
      } else {
        await sendCode(true);
      }
      return;
    }
    const held = await hold();
    if (held) {
      setStep(3);
      if (!inPanel) window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  /** Drops everything typed and chosen: the panel's form is removed, the page's form starts again. */
  const wipe = () => {
    leaving.current = true;
    if (bridge) bridge.discard();
    else window.location.reload();
  };

  /**
   * What the clinic system says about an order whose payment was started earlier. True when it no longer
   * waits for the payment: a paid order goes to its result page (the form is gone, nobody is offered to pay
   * twice), an ended hold is shown as ended.
   */
  const settled = async (id: string) => {
    const brief = await api.status(id);
    if (!mounted.current) return true;
    if (brief.status === "held" || brief.status === "awaiting_payment") return false;
    if (brief.status === "paid" || brief.status === "paid_conflict") {
      leaving.current = true;
      bridge?.discard();
      window.location.replace(`/rezervacija/rezultatas?order=${id}`);
      return true;
    }
    setOrder((prev) => (prev && prev.id === id ? { ...prev, expiresAt: Math.min(prev.expiresAt, Date.now()) } : prev));
    setNow(Date.now());
    setBusy(null);
    return true;
  };

  const pay = async () => {
    const held = order && heldFor === payloadKey && order.expiresAt > Date.now() + 5_000 ? order : await hold();
    if (!held) return;
    setBusy("pay");
    setError(null);
    try {
      // Coming back to an order whose payment was already started (the panel was folded meanwhile, or
      // «back» from the bank): ask the system first.
      if (started.current === held.id && (await settled(held.id))) return;
      started.current = held.id;
      const { checkoutUrl } = await api.pay(held.id);
      if (!mounted.current) return;
      if (!checkoutUrl) throw new Error("Missing checkout link");
      if (!shown.current) {
        // Folded while the link was on its way: closing the form is not a wish to go to the bank.
        setBusy(null);
        return;
      }
      trackBooking("booking_payment_started");
      leaving.current = true;
      window.location.assign(checkoutUrl);
    } catch (e) {
      setError(errorText(e, lang));
      setBusy(null);
    }
  };

  const goTo = (next: Step) => {
    setStep(next);
    setError(null);
    if (!inPanel) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const expired = order !== null && heldFor === payloadKey && order.expiresAt <= now;
  const heldUntil = order !== null && heldFor === payloadKey ? order.expiresAt : null;

  // What the page around the panel may know: is there something to continue, which time, until when it is held.
  const firstStart = cart[0]?.start ?? null;
  const who = cart[0] ? specialistName(cart[0].specialistId) : "";
  const dirty = cart.length > 0 || step > 1 || order !== null;
  const report = bridge?.report;
  useEffect(() => {
    report?.({ dirty, busy: busy !== null, start: firstStart, who, heldUntil, expired, type: visitType });
  }, [report, dirty, busy, firstStart, who, heldUntil, expired, visitType]);

  // Consent withdrawn (here or in another tab) must not reload a page with an unfinished booking.
  useEffect(() => (dirty ? keepUnfinished() : undefined), [dirty]);

  // A reload or a closed tab loses the form, while the system keeps the time until the hold ends: ask first.
  const guard = heldUntil !== null && !expired;
  useEffect(() => {
    if (!guard) return;
    const ask = (event: BeforeUnloadEvent) => {
      const link = document.activeElement;
      const call = link instanceof HTMLAnchorElement && /^(tel|mailto):/.test(link.getAttribute("href") ?? "");
      if (!leaving.current && !call) event.preventDefault();
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [guard]);

  // «Back» from the bank can bring this page out of the browser's cache exactly as it was left, with the
  // contacts and the «pay» button. Before anything can be pressed: what became of the order, and is the
  // same person still signed in (someone else may sit at this tab after «Atsijungti»).
  const back = useRef<() => Promise<void>>(async () => undefined);
  useEffect(() => {
    back.current = async () => {
      leaving.current = false;
      setBusy(null);
      setNow(Date.now());
      try {
        if (order && started.current === order.id && (await settled(order.id))) return;
        const known = sessionEmail ?? verifiedEmail;
        if (!known) return;
        const me = await api.me();
        if (mounted.current && (me.email ?? "").toLowerCase() !== known) wipe();
      } catch {
        // Offline: the order is asked about again before any payment.
      }
    };
  });
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) void back.current();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // ---------------------------------------------------------------------------------------------

  if (catalogue.status === "unavailable" || catalogue.status === "error") {
    return (
      <Card className="max-w-[640px]">
        <CardTitle>{c.unavailableTitle}</CardTitle>
        <p className="mt-3 text-body text-graphite">{c.unavailableText}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={c.phoneHref} className="btn btn-dark">
            <Phone size={20} aria-hidden="true" />
            {c.phone}
          </a>
          <Link href="/registracija" className="btn bg-ground text-ink hover:bg-ground-hover">
            {c.toRequestForm}
          </Link>
        </div>
      </Card>
    );
  }

  if (data && !data.paymentsEnabled) return <Notice>{c.paymentsOff} <a className="link-action" href={c.phoneHref}>{c.phone}</a></Notice>;

  // «Manualinė terapija · Vardas Pavardė» on a service page's form: the visit itself keeps its official name above.
  const visitWho = (id: string) => [pageService(scope, lang), specialistName(id)].filter(Boolean).join(" · ");

  const summary = (
    <Card className="flex flex-col gap-4 min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle>{c.yourOrder}</CardTitle>
        {cart.length > 0 && (
          <span className="text-small text-graphite">{cart.length === 1 ? c.oneVisit : c.visits(cart.length)}</span>
        )}
      </div>
      {cart.length === 0 ? (
        <p className="text-small text-graphite">{c.emptyCart}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {cart.map((line, i) => (
            <li key={`${line.specialistId}-${line.start}`} className="rounded-2xl bg-white p-4 flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <p className="text-body font-medium text-ink">{serviceLabel(line.serviceId)}</p>
                <p className="text-small text-graphite">{visitWho(line.specialistId)}</p>
                <p className="text-small text-ink mt-1">{longDate(line.start, lang)}, {clockTime(line.start, lang)} · {durationLabel(line.durationMinutes, lang)}</p>
                <p className="text-small text-graphite">{money(line.amountCents, lang)}</p>
              </div>
              {step === 1 && (
                <button
                  type="button"
                  onClick={() => removeLine(i)}
                  aria-label={c.remove}
                  className="shrink-0 size-11 rounded-full hover:bg-ground inline-flex items-center justify-center text-graphite"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {cart.length > 0 && (
        <p className="flex items-baseline justify-between gap-3 border-t border-ground-hover pt-4 text-body">
          <span className="text-graphite">{c.total}</span>
          <strong className="text-h3-m font-medium tabular-nums">{money(total, lang)}</strong>
        </p>
      )}
      {step === 1 && (
        <div className="flex flex-col gap-3">
          {visitType === "returning" && cart.length > 0 && cart.length < MAX_ITEMS && !selecting && (
            <Button variant="ghost" onClick={() => setSelecting(true)}>
              <Plus size={20} aria-hidden="true" />
              {c.addAnother}
            </Button>
          )}
          {cart.length >= MAX_ITEMS && <p className="text-small text-graphite">{c.maxVisits(MAX_ITEMS)}</p>}
          <Button disabled={cart.length === 0} onClick={() => goTo(2)}>
            {c.next}
            <ArrowRight size={20} aria-hidden="true" />
          </Button>
        </div>
      )}
    </Card>
  );

  // In the panel, once the visit type is known: what was answered, with «Keisti», and how to look for a time.
  const visitTypeName =
    visitType === "first_visit" ? (en ? "First visit" : "Pirmasis vizitas") : en ? "Follow-up visit" : "Pakartotinis vizitas";
  const panelHead = scope && visitType && selecting && !editType && (
    <div className="flex flex-col gap-3">
      <p className="flex flex-wrap items-center justify-between gap-x-4 text-body font-medium">
        {visitTypeName}
        <button type="button" className="link-action inline-flex min-h-11 min-w-11 items-center justify-end text-small cursor-pointer" onClick={() => setEditType(true)}>
          {en ? "Change" : "Keisti"}
          <span className="sr-only">: {visitTypeName}</span>
        </button>
      </p>
      {pairs.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              [true, en ? "Earliest time" : "Artimiausias laikas"],
              [false, en ? "By specialist" : "Pagal specialistą"],
            ] as const
          ).map(([mode, label]) => (
            <Choice
              key={label}
              selected={nearest === mode}
              className="px-3 text-small sm:text-body text-center leading-tight"
              onClick={() => {
                if (nearest === mode) return;
                setNearest(mode);
                setShowTeam(true);
                setSlot(null);
                setError(null);
              }}
            >
              {label}
            </Choice>
          ))}
        </div>
      )}
    </div>
  );
  // In the panel the order is one block above the form and above the payment, not a card beside them.
  const panelOrder = scope && cart.length > 0 && (
    <ul className="flex flex-col gap-4 rounded-[20px] bg-ground p-4 text-small">
      {cart.map((line) => (
        <li key={`${line.specialistId}-${line.start}`}>
          <p className="flex items-baseline justify-between gap-4 text-body font-medium">
            {serviceLabel(line.serviceId)}
            <span className="whitespace-nowrap tabular-nums">{money(line.amountCents, lang)}</span>
          </p>
          <p>{visitWho(line.specialistId)}</p>
          <p className="tabular-nums">
            {longDate(line.start, lang)}, {clockTime(line.start, lang)} · {durationLabel(line.durationMinutes, lang)}
          </p>
        </li>
      ))}
      {cart.length > 1 && (
        <li className="flex items-baseline justify-between gap-4 text-body font-medium">
          {c.total}
          <span className="whitespace-nowrap tabular-nums">{money(total, lang)}</span>
        </li>
      )}
    </ul>
  );

  return (
    <div ref={root} tabIndex={-1} className="flex flex-col gap-4 focus:outline-none">
      <Steps step={step} labels={c.steps} />

      {/* In the panel everything is one column; the booking page keeps the order beside the steps. */}
      <div className={scope ? "flex flex-col gap-4" : "grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"}>
        <div className={scope ? "flex flex-col gap-4 min-w-0" : "flex flex-col gap-6 min-w-0"}>
          {step === 1 && (
            <>
              {taken && <Notice kind="error">{c.timeTaken}</Notice>}
              {!panelHead && (!scope || selecting) && <Card className="flex flex-col gap-4">
                {scope?.specialist && !showTeam && <p className="font-medium text-body">{specialists.find((p) => p.slug === scope.specialist)?.name}</p>}
                <CardTitle>{c.visitTypeQuestion}</CardTitle>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["first_visit", c.firstVisit, c.firstVisitHint],
                      ["returning", c.returning, scope?.visits || (scope?.service && scope.service !== "gydomasis-masazas")
                        ? en ? "Follow-up according to your plan" : "Tolesnis vizitas pagal gydymo planą"
                        : c.returningHint],
                    ] as const
                  ).map(([type, title, hint]) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={visitType === type}
                      onClick={() => chooseVisitType(type)}
                      className={`flex flex-col items-start gap-1 rounded-[20px] px-5 py-4 text-left transition-colors ${
                        visitType === type ? "bg-graphite text-white" : "bg-ground text-ink hover:bg-ground-hover"
                      }`}
                    >
                      <span className="text-body font-medium">{title}</span>
                      <span className={`text-small ${visitType === type ? "text-on-dark" : "text-graphite"}`}>{hint}</span>
                    </button>
                  ))}
                </div>
                {visitType === "first_visit" && <p className="text-small text-graphite max-w-[60ch]">{c.firstVisitNote}</p>}
              </Card>}

              {visitType && !editType && selecting && catalogue.status === "loading" && <Spinner label={c.loadingSlots} />}
              {visitType && !editType && selecting && data && !pairs.length && (
                <Card className="flex flex-col gap-5">
                  {panelHead}
                  <Notice>
                    {en ? "There are no bookable options for this visit. Please call us." : "Šiam vizitui registracija internetu negalima. Paskambinkite mums."}
                    {" "}<a className="link-action" href={c.phoneHref}>{c.phone}</a>
                  </Notice>
                </Card>
              )}
              {visitType && !editType && selecting && nearest && pairs.length > 0 && (
                <Card className="flex flex-col gap-5">
                  {panelHead}
                  <NearestTimes key={visitType} pairs={pairs} onPick={selectTime} />
                </Card>
              )}
              {visitType && !editType && selecting && !nearest && pairs.length > 0 && (
                <Card className="flex flex-col gap-6">
                  {panelHead}
                  {showTeam ? <div className="flex flex-col gap-4">
                    <CardTitle>{c.specialist}</CardTitle>
                    {/* Rows with a small arch: the name at 18px and the role at 16px fit on any phone
                        (the site standard of 20.12.2026 replaced the photo cards with 11–14px text). */}
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {availableSpecialists.map((person) => {
                        const id = idOf(person.slug);
                        const chosen = specialistId === id;
                        const role = bookingRole(id, lang) ?? (lang === "en" ? person.roleEn : person.role);
                        return (
                          <li key={person.slug}>
                            <button
                              type="button"
                              aria-pressed={chosen}
                              onClick={() => {
                                if (!chosen) {
                                  resolved.current.specialist = true;
                                  trackBooking("booking_specialist_selected");
                                }
                                setSpecialistId(id);
                                setSlot(null);
                              }}
                              className={`flex h-full w-full items-center gap-4 rounded-[20px] p-2 pr-4 text-left transition-colors ${
                                chosen ? "bg-graphite text-white" : "bg-ground text-ink hover:bg-ground-hover"
                              }`}
                            >
                              {person.photo && (
                                <Image
                                  src={person.photo}
                                  alt=""
                                  width={320}
                                  height={400}
                                  sizes="56px"
                                  className="w-14 shrink-0 aspect-[4/5] object-cover rounded-t-full"
                                />
                              )}
                              <span className="min-w-0">
                                <span className="block text-body font-medium leading-[1.3]">{person.name}</span>
                                <span className={`block text-small ${chosen ? "text-on-dark" : "text-graphite"}`}>{role}</span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div> : (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-body font-medium">{specialists.find((p) => p.slug === scope?.specialist)?.name}</p>
                      <button className="link-action text-small min-h-11 cursor-pointer" type="button" onClick={() => setShowTeam(true)}>
                        {en ? "Change specialist" : "Keisti specialistą"}
                      </button>
                    </div>
                  )}

                  {specialistId && (
                    <div className="flex flex-col gap-4">
                      <CardTitle>{c.service}</CardTitle>
                      {serviceOptions.length === 0 ? (
                        <Notice>{c.noServices}</Notice>
                      ) : (
                        <ul className="flex flex-col gap-2">
                          {serviceOptions.map((option) => {
                            const chosen = service?.id === option.id;
                            return (
                              <li key={option.id}>
                                <button
                                  type="button"
                                  aria-pressed={chosen}
                                  onClick={() => {
                                    if (!chosen) {
                                      resolved.current.service = true;
                                      trackBooking("booking_service_selected");
                                    }
                                    setServiceId(option.id);
                                    setSlot(null);
                                  }}
                                  className={`flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-[20px] px-5 py-3.5 text-left transition-colors ${
                                    chosen ? "bg-graphite text-white" : "bg-ground text-ink hover:bg-ground-hover"
                                  }`}
                                >
                                  <span className="text-body font-medium">{serviceName(option, lang)}</span>
                                  <span className={`text-small tabular-nums ${chosen ? "text-on-dark" : "text-graphite"}`}>
                                    {durationLabel(option.durationMinutes, lang)} · {money(option.amountCents ?? 0, lang)}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}

                  {specialistId && service && (
                    <div className="flex flex-col gap-4">
                      <CardTitle>{c.time}</CardTitle>
                      <SlotPicker
                        key={`${service.id}:${specialistId}`}
                        serviceId={service.id}
                        specialistId={specialistId}
                        lang={lang}
                        selected={slot}
                        onClear={() => setSlot(null)}
                        onPick={(next) => {
                          if (slot?.start !== next.start) selectTime({ service, specialistId, name: specialistName(specialistId), ...next });
                        }}
                      />
                      {slot && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
                          <p className="flex items-center gap-2 text-body text-ink">
                            <CalendarDays size={20} aria-hidden="true" />
                            {longDate(slot.start, lang)}, {clockTime(slot.start, lang)}
                          </p>
                          <Button onClick={() => addToCart({ service, specialistId, name: specialistName(specialistId), ...slot })}>
                            {c.addToOrder}
                            <ArrowRight size={20} aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              )}
              {error && <Notice kind="error">{error}</Notice>}
            </>
          )}

          {step === 2 && (
            <Card className="flex flex-col gap-5">
              {panelOrder}
              <div className="flex flex-col gap-2">
                <CardTitle>{c.contactsTitle}</CardTitle>
                <p className="text-small text-graphite">{c.contactsLead}</p>
              </div>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void toPayment();
                }}
                className="flex flex-col gap-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      ["firstName", c.firstName, "text", "given-name"],
                      ["lastName", c.lastName, "text", "family-name"],
                      ["phone", c.phoneLabel, "tel", "tel"],
                      ["email", c.email, "email", "email"],
                    ] as const
                  ).map(([key, label, type, autoComplete]) => (
                    <Field key={key} label={label} htmlFor={`${ids}-${key}`} error={errors[key]}>
                      <input
                        id={`${ids}-${key}`}
                        type={type}
                        autoComplete={autoComplete}
                        inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
                        disabled={busy !== null || verify.phase === "sending" || verify.phase === "checking"}
                        value={contacts[key]}
                        onChange={(e) => {
                          setContacts((prev) => ({ ...prev, [key]: e.target.value }));
                          if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
                          if (key === "email" && verify.phase !== "idle")
                            setVerify({ phase: "idle", sentTo: null, code: "", error: null, continueAfter: false });
                        }}
                        placeholder={type === "tel" ? "+370 …" : undefined}
                        className={inputClass(Boolean(errors[key]))}
                      />
                      {key === "email" && emailSuggestion && (
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-graphite">
                          <span>{c.emailHint(emailSuggestion.slice(emailSuggestion.lastIndexOf("@") + 1))}</span>
                          <button
                            type="button"
                            onClick={() => setContacts((prev) => ({ ...prev, email: emailSuggestion }))}
                            className="link-action inline-flex min-h-11 min-w-11 items-center"
                          >
                            {c.emailHintApply}
                          </button>
                        </p>
                      )}
                      {key === "email" && emailVerified && (
                        <p className="mt-1 flex items-center gap-1.5 text-small text-ink">
                          <Check size={16} aria-hidden="true" className="text-focus" />
                          {c.emailVerified}
                        </p>
                      )}
                      {key === "email" && !emailVerified && verify.phase !== "code" && verify.phase !== "checking" && (
                        <p className="mt-1 text-small text-graphite">{c.emailWillVerify}</p>
                      )}
                    </Field>
                  ))}
                </div>
                <p className="-mt-2 text-small text-graphite">{c.nameNote}</p>
                {!emailVerified && (verify.phase === "code" || verify.phase === "checking") && verify.sentTo && (
                  <div className="flex flex-col gap-3 rounded-2xl bg-ground p-4" role="group" aria-labelledby={`${ids}-code-lead`}>
                    <p id={`${ids}-code-lead`} className="text-small text-ink">
                      {c.emailCodeSent(verify.sentTo)}
                    </p>
                    <div className="flex flex-wrap items-end gap-3">
                      <Field label={c.codeLabel} htmlFor={`${ids}-email-code`} error={verify.error ?? undefined} className="w-[11rem]">
                        <input
                          id={`${ids}-email-code`}
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={7}
                          autoFocus
                          value={verify.code}
                          onChange={(e) => setVerify((prev) => ({ ...prev, code: e.target.value, error: null }))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void confirmCode();
                            }
                          }}
                          className={`${inputClass(Boolean(verify.error))} tracking-[0.2em]`}
                        />
                      </Field>
                      <Button type="button" onClick={() => void confirmCode()} disabled={verify.phase === "checking" || busy !== null}>
                        {c.emailVerifyButton}
                      </Button>
                      <button
                        type="button"
                        onClick={() => void sendCode(verify.continueAfter)}
                        disabled={verify.phase === "checking" || busy !== null}
                        className="link-action min-h-11 text-small font-medium"
                      >
                        {c.emailResend}
                      </button>
                    </div>
                  </div>
                )}
                {!emailVerified && verify.phase === "idle" && verify.error && <Notice kind="error">{verify.error}</Notice>}
                {prefilled && <p className="text-small text-graphite">{c.prefilled}</p>}
                <fieldset className="flex flex-col gap-3 rounded-2xl bg-ground p-4">
                  <legend className="sr-only">{c.invoiceTitle}</legend>
                  <div className="flex flex-col gap-1">
                    <span className="text-body font-medium text-ink">{c.invoiceTitle}</span>
                    <span className="text-small text-graphite">{c.invoiceLead}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["person", c.invoicePerson, c.invoicePersonHint],
                        ["company", c.invoiceCompany, null],
                      ] as const
                    ).map(([type, label, hint]) => (
                      <label
                        key={type}
                        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-small ${
                          invoice.type === type ? "bg-graphite text-white" : "bg-paper text-ink hover:bg-ground-hover"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${ids}-invoice-type`}
                          value={type}
                          checked={invoice.type === type}
                          onChange={() => {
                            setInvoice((prev) => ({ ...prev, type }));
                            setErrors((prev) => ({
                              ...prev,
                              invoiceName: undefined,
                              invoiceCode: undefined,
                              invoiceVatCode: undefined,
                              invoiceAddress: undefined,
                            }));
                          }}
                          className="sr-only"
                        />
                        <span className="font-medium">{label}</span>
                        {hint && (
                          <span className={`hidden sm:inline ${invoice.type === type ? "text-white/80" : "text-graphite"}`}>({hint})</span>
                        )}
                      </label>
                    ))}
                  </div>
                  {invoice.type === "company" ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          ["name", "invoiceName", c.invoiceCompanyName, "organization"],
                          ["code", "invoiceCode", c.invoiceCompanyCode, undefined],
                          ["vatCode", "invoiceVatCode", c.invoiceVatCode, undefined],
                          ["address", "invoiceAddress", c.invoiceAddress, "street-address"],
                        ] as const
                      ).map(([key, errorKey, label, autoComplete]) => (
                        <Field key={key} label={label} htmlFor={`${ids}-invoice-${key}`} error={errors[errorKey]}>
                          <input
                            id={`${ids}-invoice-${key}`}
                            type="text"
                            autoComplete={autoComplete}
                            inputMode={key === "code" ? "numeric" : undefined}
                            value={invoice[key]}
                            onChange={(e) => {
                              setInvoice((prev) => ({ ...prev, [key]: e.target.value }));
                              if (errors[errorKey]) setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
                            }}
                            className={inputClass(Boolean(errors[errorKey]))}
                          />
                        </Field>
                      ))}
                    </div>
                  ) : (
                    <Field label={c.invoicePersonAddress} htmlFor={`${ids}-invoice-address`}>
                      <input
                        id={`${ids}-invoice-address`}
                        type="text"
                        autoComplete="street-address"
                        value={invoice.address}
                        onChange={(e) => setInvoice((prev) => ({ ...prev, address: e.target.value }))}
                        className={inputClass(false)}
                      />
                    </Field>
                  )}
                </fieldset>
                <div className="flex items-start gap-3 text-small text-ink">
                  {/* The box stays 20 px; the label around it makes the target 44 px without moving the text. */}
                  <label htmlFor={`${ids}-terms`} className="-m-3 -mt-2 grid size-11 shrink-0 place-items-center cursor-pointer">
                    <input
                      id={`${ids}-terms`}
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => {
                        setAccepted(e.target.checked);
                        if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
                      }}
                      className="size-5 accent-graphite"
                    />
                  </label>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${ids}-terms`} className="cursor-pointer">
                      {c.acceptTermsTitle}
                    </label>
                    <ul className="flex flex-col pl-4 list-disc marker:text-graphite">
                      <li>
                        <Link href="/rezervacija/salygos" target="_blank" className="link-action inline-flex min-h-11 items-center">
                          {c.acceptTermsLink}
                        </Link>
                      </li>
                      <li>
                        <Link href="/privatumas" target="_blank" className="link-action inline-flex min-h-11 items-center">
                          {c.acceptPrivacyLink}
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
                {errors.terms && (
                  <p role="alert" className="text-small text-[#B3261E]">
                    {errors.terms}
                  </p>
                )}
                {error && <Notice kind="error">{error}</Notice>}
                <div className="flex flex-wrap gap-3 justify-between pt-2">
                  <Button variant="ghost" onClick={() => goTo(1)} disabled={busy !== null || verify.phase === "sending" || verify.phase === "checking"}>
                    <ArrowLeft size={20} aria-hidden="true" />
                    {c.back}
                  </Button>
                  <Button type="submit" disabled={busy !== null || verify.phase === "sending" || verify.phase === "checking"}>
                    {c.next}
                    <ArrowRight size={20} aria-hidden="true" />
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {step === 3 && order && (
            <Card className="flex flex-col gap-5">
              {panelOrder}
              <div className="flex flex-col gap-2">
                <CardTitle>{c.paymentTitle}</CardTitle>
                <p className="text-small text-graphite">{c.paymentLead}</p>
              </div>
              <dl className="grid grid-cols-1 gap-y-3 sm:grid-cols-[auto_1fr] sm:gap-x-6 sm:gap-y-2 text-body">
                <dt className="text-small sm:text-body text-graphite">{c.fullName}</dt>
                <dd className="text-ink">
                  {contacts.firstName} {contacts.lastName}
                </dd>
                <dt className="text-small sm:text-body text-graphite">{c.phoneLabel}</dt>
                <dd className="text-ink">{contacts.phone}</dd>
                <dt className="text-small sm:text-body text-graphite">{c.email}</dt>
                <dd className="text-ink break-words">{contacts.email}</dd>
                <dt className="text-small sm:text-body text-graphite">{c.invoiceSummary}</dt>
                <dd className="text-ink break-words">
                  {invoice.type === "company"
                    ? `${invoice.name.trim()} (${invoice.code.replace(/\s/g, "")})`
                    : `${contacts.firstName} ${contacts.lastName}`}
                </dd>
              </dl>
              {expired ? (
                <Notice kind="error">{c.holdExpired}</Notice>
              ) : (
                <Notice>{c.holdUntil(clockTime(order.expiresAt, lang))}</Notice>
              )}
              {data && !data.paymentsEnabled && <Notice kind="error">{c.paymentsOff}</Notice>}
              {error && <Notice kind="error">{error}</Notice>}
              <p className="text-small text-graphite">{c.payerNote}</p>
              <div className="flex flex-wrap gap-3 justify-between pt-2">
                <Button variant="ghost" onClick={() => goTo(expired ? 1 : 2)} disabled={busy !== null}>
                  <ArrowLeft size={20} aria-hidden="true" />
                  {c.back}
                </Button>
                <Button onClick={pay} disabled={busy !== null || expired || (data ? !data.paymentsEnabled : false)}>
                  {busy ? c.paying : c.payButton}
                </Button>
              </div>
            </Card>
          )}
        </div>

        {(!scope || (step === 1 && cart.length > 0)) && summary}
      </div>
    </div>
  );
}
