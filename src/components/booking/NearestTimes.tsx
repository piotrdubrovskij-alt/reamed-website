"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/lib/booking/client";
import { bookingCopy } from "@/lib/booking/copy";
import { addDays, clinicDay, clockTime, durationLabel, longDate, money, monthDay, serviceName, weekRange } from "@/lib/booking/format";
import { earliestByTariff, type Pair, type TimedPair } from "@/lib/booking/options";
import { WeekNav } from "./SlotPicker";
import { Button, Notice, Spinner } from "./ui";

type Results = { options: TimedPair[]; current: TimedPair[]; incomplete: boolean };
const WEEK = 7;

/** The earliest free time of every tariff among the given specialists, a week at a time. */
export default function NearestTimes({ pairs, onPick }: {
  pairs: Pair[];
  onPick: (choice: TimedPair) => void;
}) {
  const { lang } = useLanguage();
  const c = bookingCopy[lang];
  const en = lang === "en";
  const [today] = useState(() => clinicDay(Date.now()));
  const [from, setFrom] = useState(today);
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<Results | null>(null);
  const next = addDays(from, WEEK);
  const hasNext = next < addDays(today, 84);
  // Only for this open picker. Reuse next week's lookahead when paging into that week.
  const cache = useRef(new Map<string, { at: number; slots: TimedPair[] }>());

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function readWeek(list: Pair[], fromDay: string) {
      const toDay = addDays(fromDay, WEEK);
      const answers = await Promise.allSettled(list.map(async (pair) => {
        const serviceId = pair.service.id;
        const { specialistId } = pair;
        const key = [serviceId, specialistId, fromDay].join(":");
        const saved = cache.current.get(key);
        if (saved && Date.now() - saved.at < 30_000) return saved.slots;
        const data = await api.availability({ serviceId, specialistId, fromDay, toDay }, signal);
        if (data.status !== "ready") throw new Error("Availability unavailable");
        const slots = data.slots.filter((s) => Number.isFinite(s.start) && s.end > s.start &&
          clinicDay(s.start) >= fromDay && clinicDay(s.start) < toDay).map(({ start, end }) => ({ ...pair, start, end }));
        if (!signal.aborted) cache.current.set(key, { at: Date.now(), slots });
        return slots;
      }));
      return {
        slots: answers.flatMap((r) => r.status === "fulfilled" ? r.value : [])
          .filter((s) => s.start > Date.now()).sort((a, b) => a.start - b.start),
        incomplete: answers.some((r) => r.status === "rejected"),
      };
    }
    async function search() {
      const first = await readWeek(pairs, from);
      if (signal.aborted) return;
      const found = new Set(first.slots.map((s) => s.service.id));
      const missing = pairs.filter((pair) => !found.has(pair.service.id));
      const later = hasNext && missing.length && !first.incomplete ? await readWeek(missing, next) : null;
      if (signal.aborted) return;
      setResults({
        options: earliestByTariff([...first.slots, ...(later?.slots ?? [])]),
        current: first.slots,
        incomplete: first.incomplete || Boolean(later?.incomplete),
      });
    }
    void search();
    return () => controller.abort();
  }, [pairs, from, next, hasNext, attempt]);

  const changeWeek = (day: string) => {
    setResults(null);
    setFrom(day);
  };
  const facts = (pair: Pair) => (
    <>
      {serviceName(pair.service, lang)}
      <span className="block font-medium text-ink tabular-nums">
        {durationLabel(pair.service.durationMinutes, lang)} · {money(pair.service.amountCents!, lang)}
      </span>
    </>
  );

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <WeekNav
        label={weekRange(from, addDays(next, -1), lang)}
        lang={lang}
        onPrev={from > today ? () => changeWeek(addDays(from, -WEEK)) : undefined}
        onNext={hasNext ? () => changeWeek(next) : undefined}
      />
      {!results && <Spinner label={c.loadingSlots} />}
      {results?.incomplete && (
        <div className="flex flex-col gap-3">
          <Notice>{en ? "Some schedules could not be checked." : "Ne visų specialistų laikus pavyko patikrinti."}</Notice>
          <Button variant="ghost" className="self-start" onClick={() => { setResults(null); setAttempt((n) => n + 1); }}>
            {c.retry}
          </Button>
        </div>
      )}
      {results && !results.incomplete && !results.current.length && <Notice>{c.noSlotsWeek}</Notice>}
      {results && results.options.length > 0 && (
        <ul className="flex flex-col gap-2">
          {results.options.map((option) => (
            <li key={option.service.id}>
              <button
                type="button"
                data-nearest
                onClick={() => onPick(option)}
                className="flex w-full items-center justify-between gap-4 rounded-[20px] bg-ground px-5 py-4 text-left transition-colors hover:bg-ground-hover"
              >
                <span className="flex flex-col gap-1">
                  {clinicDay(option.start) >= next && <span className="text-small text-graphite">{c.nextWeek}</span>}
                  <span className="text-lead-m sm:text-lead font-medium tabular-nums">
                    {longDate(option.start, lang)}, {clockTime(option.start, lang)}
                  </span>
                  <span className="text-body">{option.name}</span>
                  <span className="text-small text-graphite">{facts(option)}</span>
                </span>
                <ArrowRight size={20} className="shrink-0" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {results && results.current.length > 0 && (
        <details className="group">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-2 min-h-11 text-small link-action [&::-webkit-details-marker]:hidden">
            {en ? "All times this week" : "Visi šios savaitės laikai"}
            <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <div className="mt-2 flex flex-col gap-6">
            {pairs.map((pair) => {
              const slots = results.current.filter((s) => s.service.id === pair.service.id && s.specialistId === pair.specialistId);
              if (!slots.length) return null;
              return (
                <div key={pair.service.id + pair.specialistId}>
                  <p className="text-body font-medium">{pair.name}</p>
                  <p className="text-small text-graphite">{facts(pair)}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {slots.map((slot) => (
                      <li key={slot.start}>
                        <button
                          type="button"
                          onClick={() => onPick(slot)}
                          className="min-h-11 px-4 rounded-full bg-ground text-small font-medium tabular-nums transition-colors hover:bg-ground-hover"
                        >
                          {monthDay(clinicDay(slot.start), lang)}, {clockTime(slot.start, lang)}
                          <span className="sr-only">, {pair.name}, {serviceName(pair.service, lang)}, {money(pair.service.amountCents!, lang)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </details>
      )}
    </div>
  );
}
