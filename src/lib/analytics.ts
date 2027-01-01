/**
 * Google Analytics 4 and Google Ads conversions, only with the visitor's consent (decision Piotr 16.11.2026).
 *
 * Basic consent mode: until the visitor presses «Sutinku» nothing is loaded from Google and no cookie is set.
 * After consent the Google tag loads with analytics and ad measurement on and ad personalisation off
 * (a clinic site: no remarketing, no Google signals). The GA4 property «Reamed.lt - GA4» is linked to
 * Google Ads 564-428-8303, and the Ads conversions are imported from its key events.
 *
 * Events we send ourselves (page views and events use only the anonymous section):
 * - page_view — one per page: the section of the site, never the page inside it. The booking form counts as
 *   «/rezervacija» once per form, also when it opens in the panel on another page (the GA4 funnel reads that
 *   exact path). The result, the order, the account and the rules keep their own fixed paths below it,
 *   without a query, so they are not a form opening and the Paysera return report still finds them.
 *   In the GA4 stream «page changes based on browser history events» must stay off: these views are manual.
 * - booking_* — booking link clicks and progress, without any form values or IDs;
 * - phone_click, email_click — any tel: / mailto: link on the site (ConsentBanner listens on the document);
 * - generate_lead — the /registracija and /kontaktai forms after the server accepted them;
 * - purchase — a booking the clinic system reports as paid (order id, sum, EUR; no names, no services);
 * - voucher_purchase — a paid gift voucher (order id, sum, EUR).
 * Never send names, e-mails, phone numbers or anything a patient typed.
 */

import { arrivalQuery, isApprovedAd } from "@/lib/booking/ad-attribution";

export const GA_MEASUREMENT_ID = "G-MLXMMHFZZY";

export type Consent = "granted" | "denied";

const STORAGE_KEY = "reamed-consent";
const TRACKED_PREFIX = "reamed-tracked-";
/** Ask again after a year, as the Lithuanian regulator recommends for cookie consent. */
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export const CONSENT_OPEN_EVENT = "reamed-consent-open";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** The stored choice, or null when the visitor has not answered (or answered more than a year ago). */
export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { choice?: unknown; at?: unknown };
    if (saved.choice !== "granted" && saved.choice !== "denied") return null;
    const at = typeof saved.at === "string" ? Date.parse(saved.at) : NaN;
    if (!Number.isFinite(at) || Date.now() - at > CONSENT_MAX_AGE_MS) return null;
    return saved.choice;
  } catch {
    return null;
  }
}

function saveConsent(choice: Consent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
  } catch {
    // Private mode or storage switched off: the choice holds for this page only.
  }
}

let tagLoaded = false;
/** Consent was withdrawn while a booking was unfinished: this document sends nothing more, whatever is pressed later. */
let silenced = false;
/** Booking forms on this page with something to lose (a chosen time, the contacts step, a held order). */
let unfinished = 0;
const sections = new Set(["ka-gydome", "paslaugos", "specialistai", "kainos", "rezervacija", "kontaktai"]);
const FORM_PATH = "/rezervacija";
// The result, the order by its link, the account and the rules are not the form. A fixed list of their
// paths, never the query: the real addresses carry an order number or a signed link.
const afterForm = new Set(["rezultatas", "uzsakymas", "mano-vizitai", "salygos"]);
/** The form open in the panel now: the page it is on and its number in this tab. Kept in memory only. */
let formOn: { path: string; form: number } | null = null;
/** The form whose view has been counted: once per form, however often the panel is folded and opened. */
let formViewed: number | null = null;

const inForm = () => formOn !== null && formOn.path === window.location.pathname;

function safePath() {
  if (inForm()) return FORM_PATH;
  const [, section, child] = window.location.pathname.split("/");
  // «paslauga»: the form of a service page on a page of its own. It counts as the form, and the service is not named.
  if (section === "rezervacija" && child && child !== "paslauga") return afterForm.has(child) ? `${FORM_PATH}/${child}` : "/";
  return "/" + (sections.has(section) ? section : "");
}

function safeContext() {
  return {
    page_location: window.location.origin + safePath(),
    page_referrer: "",
    page_title: "ReaMed",
  };
}

// AI assistants that sign their links or send a referrer. Only these names are passed on.
const assistants = new Map([
  ["chatgpt.com", "chatgpt.com"],
  ["chat.openai.com", "chatgpt.com"],
  ["perplexity.ai", "perplexity.ai"],
  ["www.perplexity.ai", "perplexity.ai"],
  ["copilot.microsoft.com", "copilot.microsoft.com"],
  ["gemini.google.com", "gemini.google.com"],
  ["claude.ai", "claude.ai"],
]);

// Translate known arrival signals to constants, never forwarding a query, click ID,
// search term, campaign, arbitrary hostname or referrer path. No new storage.
function entrySource() {
  const params = arrivalQuery();
  const sources = params.getAll("utm_source");
  const media = params.getAll("utm_medium");
  const otherClick = ["fbclid", "msclkid", "ttclid", "yclid"].some((key) => params.has(key));
  // An assistant's own label (ChatGPT adds utm_source=chatgpt.com) stays what it is: the source by its
  // fixed name, the medium only if the link said «ai-assistant». Nothing is guessed.
  const assistant = sources.length === 1 ? assistants.get(sources[0].toLowerCase()) : undefined;
  if (assistant && !otherClick && (!media.length || (media.length === 1 && media[0].toLowerCase() === "ai-assistant"))) {
    return { campaign_source: assistant, ...(media.length ? { campaign_medium: "ai-assistant" } : {}) };
  }
  if (sources.length > 1 || media.length > 1 || (sources.length && sources[0].toLowerCase() !== "google") ||
      otherClick) return {};
  const medium = media[0]?.toLowerCase();
  const google = { campaign_source: "google" };
  if (sources.length && medium === "gbp") return { ...google, campaign_medium: "gbp" };
  if (isApprovedAd(params) || (sources.length && medium === "cpc") ||
      ["gclid", "gbraid", "wbraid"].some((key) => Boolean(params.get(key)))) {
    return { ...google, campaign_medium: "cpc" };
  }
  if (sources.length && medium === "organic") return { ...google, campaign_medium: "organic" };
  if (media.length || !document.referrer) return {};
  try {
    const { origin, protocol, hostname } = new URL(document.referrer);
    if (["https://www.google.com", "https://google.com", "https://www.google.lt", "https://google.lt"].includes(origin)) {
      return { ...google, campaign_medium: "organic", page_referrer: origin };
    }
    // A visit from an assistant without a label: only its host, GA4 names the source itself.
    const host = protocol === "https:" ? assistants.get(hostname) : undefined;
    if (host) return { page_referrer: "https://" + host };
  } catch {
    // Unknown referrers stay empty.
  }
  return {};
}

// The first view follows consent. The app router reports subsequent path changes.
// Enhanced Measurement history and form listeners must be checked separately in GA4.
export function trackPageView(entry = false) {
  if (!tagLoaded || !window.gtag || readConsent() !== "granted") return;
  try {
    const context = safeContext();
    window.gtag("set", context);
    window.gtag("event", "page_view", { ...context, ...(entry ? entrySource() : {}), send_to: GA_MEASUREMENT_ID });
    // Consent given elsewhere while the panel is open: this first view is already the view of the form.
    if (formOn && inForm()) formViewed = formOn.form;
  } catch {
    // Navigation must still work when the tag is blocked.
  }
}

/** Loads the Google tag. Call only after consent. True when this call was the first one with consent in this document. */
export function loadGoogleTag(): boolean {
  if (tagLoaded || silenced || typeof window === "undefined" || readConsent() !== "granted") return false;
  tagLoaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag.js reads the arguments object itself, so this must stay a plain function, not an arrow with an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const gtag = window.gtag;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("set", safeContext());
  gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  trackPageView(true);
  // Local review may inspect the queue but must never contact Google.
  if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return true;
  const script = document.createElement("script");
  script.referrerPolicy = "no-referrer";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
  return true;
}

export function acceptConsent() {
  saveConsent("granted");
  loadGoogleTag();
}

/** «Nesutinku», also later from «Slapukų nustatymai»: removes Google's cookies and stops the tag. */
export function declineConsent() {
  saveConsent("denied");
  stopAnalytics();
}

/**
 * A booking form with something to lose is on this page (BookingContent, on /rezervacija and in the panel).
 * Returns the function that takes the mark back.
 */
export function keepUnfinished() {
  unfinished += 1;
  let kept = true;
  return () => {
    if (kept) unfinished -= 1;
    kept = false;
  };
}

/**
 * The tag was loaded in this document and consent is withdrawn. Normally the page reloads, which removes the
 * tag from memory. With an unfinished booking the page stays (a reload would lose the form, and the clinic
 * system would keep the held time): Google's own switch `ga-disable-<ID>` and the denied consent stop the tag,
 * and this document sends and loads nothing more until the next ordinary page load, even if consent is given
 * again meanwhile. So no second tag and no repeated views.
 */
export function stopAnalytics() {
  const loaded = tagLoaded;
  tagLoaded = false;
  try {
    if (loaded) (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    window.gtag?.("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  } finally {
    clearGoogleCookies();
    if (loaded) {
      if (unfinished > 0) silenced = true;
      else window.location.reload();
    }
  }
}

function clearGoogleCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => /^(_ga|_gid|_gat|_gcl_)/.test(n));
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

/**
 * The booking form is on the screen in the panel of this page (BookingPanel, after the dialog opened; a
 * click alone is `booking_click`). From now on the events of the form carry «/rezervacija», and the view
 * of the form goes out once per form: folding and opening the same form again adds nothing. Without
 * consent nothing is sent; the view follows if consent comes while this form is still in use.
 */
export function enterForm(form: number) {
  formOn = { path: window.location.pathname, form };
  if (!tagLoaded || !window.gtag || readConsent() !== "granted") return;
  try {
    const context = safeContext();
    window.gtag("set", context);
    if (formViewed === form) return;
    formViewed = form;
    window.gtag("event", "page_view", { ...context, send_to: GA_MEASUREMENT_ID });
  } catch {
    // The tag is blocked: the booking goes on without it.
  }
}

/** The panel is folded or gone: events belong to the page again. No view: the page did not change. */
export function leaveForm() {
  if (formOn === null) return;
  formOn = null;
  if (!tagLoaded || !window.gtag || readConsent() !== "granted") return;
  try {
    window.gtag("set", safeContext());
  } catch {
    // The tag is blocked: nothing to correct.
  }
}

/** Opens the consent banner again (footer «Slapukų nustatymai», privacy policy). */
export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

/** Booking steps are ordinary GA4 events. Only the existing paid purchase is a sale. */
type BookingEvent =
  | "booking_click"
  | "booking_visit_type_selected"
  | "booking_specialist_selected"
  | "booking_specialist_auto"
  | "booking_service_selected"
  | "booking_service_auto"
  | "booking_slot_selected"
  | "booking_order_created"
  | "booking_payment_started"
  | "booking_payment_retry";

/** Count only the action. Never pass the actual choice, form, order ID, link or appointment. */
export function trackBooking(event: BookingEvent) {
  track(event);
}

/** Covers both languages, nested icons and prefilled links. No order, terms or management links. */
export function isBookingLink(href: string, base: string): boolean {
  if (!href || href.startsWith("#") || href.startsWith("?")) return false;
  try {
    const url = new URL(href, base);
    return url.origin === new URL(base).origin && /^\/rezervacija(\/paslauga\/[^/]+)?\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

type Payment = { transaction_id: string; value: number; currency: string };
type Action = BookingEvent | "phone_click" | "email_click" | "generate_lead";

/** Only known events and their approved fields. Recheck even if another tab changed consent. */
function send(name: Action | "purchase" | "voucher_purchase", fields: Record<string, string | number>) {
  try {
    if (!tagLoaded || !window.gtag || readConsent() !== "granted") return false;
    window.gtag("event", name, { ...fields, send_to: GA_MEASUREMENT_ID, ...safeContext() });
    return true;
  } catch {
    return false; // An extension blocking the tag must never block a booking.
  }
}

export function track(name: Action, params?: { form_name: "kontaktai_klausimas" | "registracija" }) {
  send(name, params && name === "generate_lead" ? { form_name: params.form_name } : {});
}

/** The existing paid order metric is distinct from a confirmed calendar slot. */
export function trackOnce(key: string, name: "purchase" | "voucher_purchase", payment: Payment) {
  if (!tagLoaded || readConsent() !== "granted") return;
  try {
    if (window.localStorage.getItem(TRACKED_PREFIX + key)) return;
  } catch {
    // GA4 also deduplicates by transaction_id.
  }
  const { transaction_id, value, currency } = payment;
  if (!send(name, { transaction_id, value, currency })) return;
  try {
    window.localStorage.setItem(TRACKED_PREFIX + key, "1");
  } catch {
    // The payment remains valid without local storage.
  }
}
