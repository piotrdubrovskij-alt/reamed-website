import { specialistVisit } from "@/data/prices";
import type { Language } from "@/lib/translations";
import type { CatalogueService } from "./types";

/** Every visit time is shown in the clinic's own time, whatever the visitor's device says. */
export const CLINIC_TZ = "Europe/Vilnius";

const localeOf = (lang: Language) => (lang === "en" ? "en-GB" : "lt-LT");

export function money(cents: number, lang: Language): string {
  return new Intl.NumberFormat(localeOf(lang), {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function clockTime(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    timeZone: CLINIC_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(ms);
}

export function longDate(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    timeZone: CLINIC_TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(ms);
}

export function shortDate(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    timeZone: CLINIC_TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(ms);
}

/** "lapkričio 15 d. 17:00" — a deadline or another single instant, without the weekday. */
export function dateTimeWhen(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    timeZone: CLINIC_TZ,
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(ms);
}

export function visitWhen(start: number, end: number, lang: Language): string {
  return `${longDate(start, lang)}, ${clockTime(start, lang)}–${clockTime(end, lang)}`;
}

/** The clinic's calendar day (YYYY-MM-DD) that an instant falls on. */
export function clinicDay(ms: number): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(ms);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Noon in the clinic's day, safe for formatting the weekday and date of a calendar day. */
export function dayInstant(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d, 12);
}

/** Short weekday and the day number, for the day tabs ("Pr" / "9"). */
export function dayLabel(day: string, lang: Language): { weekday: string; day: string } {
  const ms = dayInstant(day);
  const locale = localeOf(lang);
  return {
    weekday: new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "short" }).format(ms).replace(/\.$/, ""),
    day: new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric" }).format(ms),
  };
}

/** "lapkričio 9 d." / "9 November", for a calendar day. */
export function monthDay(day: string, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), { timeZone: "UTC", month: "long", day: "numeric" }).format(
    dayInstant(day),
  );
}

/** A week as one short label: «gruodžio 20–26 d.»; both dates when it runs into another month. */
export function weekRange(from: string, to: string, lang: Language): string {
  if (from.slice(0, 7) !== to.slice(0, 7)) return `${monthDay(from, lang)} – ${monthDay(to, lang)}`;
  const first = String(Number(from.slice(8)));
  return lang === "en" ? `${first}–${monthDay(to, lang)}` : monthDay(to, lang).replace(/\d+/, `${first}–$&`);
}

/** Clinic system specialist ids → site specialist slugs. */
export const SPECIALIST_SLUGS: Record<string, string> = {
  "rm-piotr": "piotr-dubrovskij",
  "rm-kotryna": "kotryna-kairyte",
  "rm-erikas": "erikas-jatkauskas",
  "rm-mangirdas": "mangirdas-kazacenko",
};
export const specialistIdOf = (slug: string) => Object.keys(SPECIALIST_SLUGS).find((id) => SPECIALIST_SLUGS[id] === slug)!;

/** Short roles under the photos on the booking page (Piotr 02.11.2026), by clinic system id. */
const BOOKING_ROLES: Record<string, Record<Language, string>> = {
  "rm-piotr": { lt: "Kineziterapeutas, osteopatas", en: "Physiotherapist, osteopath" },
  "rm-kotryna": { lt: "Kineziterapeutė", en: "Physiotherapist" },
  "rm-erikas": { lt: "Kineziterapeutas, masažuotojas", en: "Physiotherapist, massage therapist" },
  "rm-mangirdas": { lt: "Kineziterapeutas, manualinis terapeutas", en: "Physiotherapist, manual therapist" },
};

export function bookingRole(specialistId: string, lang: Language): string | undefined {
  return BOOKING_ROLES[specialistId]?.[lang];
}

/** The catalogue names are Lithuanian; the English ones live here, by service id. */
const SERVICE_NAMES_EN: Record<string, string> = {
  "reamed-consultation": "Initial consultation, assessment and plan",
  "reamed-kinesiotherapy": "Physiotherapy",
  "reamed-complex": "Complex rehabilitation",
  "reamed-extended": "Complex rehabilitation, extended",
  "reamed-piotr-consultation": specialistVisit.consultation.name.en,
  "reamed-piotr-individual": specialistVisit.service.name.en,
  "reamed-massage-30": "Massage",
  "reamed-massage-60": "Massage",
};

export function serviceName(service: Pick<CatalogueService, "id" | "name">, lang: Language): string {
  return lang === "en" ? SERVICE_NAMES_EN[service.id] ?? service.name : service.name;
}

export function durationLabel(minutes: number | null, lang: Language): string {
  if (minutes === null) return "";
  return lang === "en" ? `up to ${minutes} min` : `iki ${minutes} min.`;
}

export const CATEGORY_LABELS: Record<Language, Record<CatalogueService["category"], string>> = {
  lt: { consultation: "Konsultacija", kinesiotherapy: "Kineziterapija", massage: "Masažas" },
  en: { consultation: "Consultation", kinesiotherapy: "Physiotherapy", massage: "Massage" },
};
