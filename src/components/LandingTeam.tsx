"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageBookingLink, usePageBooking } from "@/components/booking/PageBooking";
import { PriceRow } from "@/components/prices/PriceLines";
import { SPECIALIST_NAMES, specialistPhoto } from "@/components/reviews/format";
import type { LandingSpecialist } from "@/content/landings/types";
import { formatPrice } from "@/data/prices";
import { api } from "@/lib/booking/client";
import { CLINIC_TZ, addDays, clinicDay, clockTime, money, specialistIdOf } from "@/lib/booking/format";
import { offers } from "@/lib/booking/options";
import type { VisitType } from "@/lib/booking/types";
import { useCatalogue } from "@/lib/booking/useCatalogue";

// The people of an ad landing page: photo, a few words, both prices and the earliest free time, read live from
// the clinic system for the chosen kind of visit. Pressing the time opens the form at the contacts with that
// time taken; «Rinktis laiką» opens the calendar of the same person. The section is Lithuanian, like the page.

const WEEKS = 6;
const TYPES = [
  ["first_visit", "Pirmasis vizitas"],
  ["returning", "Pakartotinis vizitas"],
] as const;

const dateFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("lt-LT", { timeZone: CLINIC_TZ, ...options });
const dayMonth = dateFormat({ month: "long", day: "numeric" });
const weekday = dateFormat({ weekday: "long" });

type Nearest = { start: number; end: number } | "none" | "error";

async function findNearest(serviceId: string, specialistId: string, signal: AbortSignal): Promise<Nearest> {
  let fromDay = clinicDay(Date.now());
  for (let week = 0; week < WEEKS; week++) {
    const toDay = addDays(fromDay, 7);
    const data = await api.availability({ serviceId, specialistId, fromDay, toDay }, signal);
    if (data.status !== "ready") return "error";
    const [slot] = data.slots
      .filter((s) => Number.isFinite(s.start) && s.end > s.start && s.start > Date.now())
      .sort((a, b) => a.start - b.start);
    if (slot) return { start: slot.start, end: slot.end };
    fromDay = toDay;
  }
  return "none";
}

type Offered = { id: string; specialistId: string; amountCents: number; minutes: number };

export default function LandingTeam({ title, specialists }: { title: string; specialists: LandingSpecialist[] }) {
  const page = usePageBooking();
  const scope = page?.scope;
  const type: VisitType = page?.answer ?? "first_visit";
  const catalogue = useCatalogue();
  const services = catalogue.status === "ready" && catalogue.data.paymentsEnabled ? catalogue.data.catalogue.services : null;
  const failed = catalogue.status !== "loading" && !services;

  /** The catalogue's service of each person and visit; missing when the system does not offer it. */
  const offered = useMemo(() => {
    const map = new Map<string, Offered>();
    for (const { slug } of specialists) {
      const specialistId = specialistIdOf(slug);
      for (const [visit] of TYPES) {
        const s = services?.find((service) => offers(service, specialistId, visit, scope));
        if (s) map.set(`${slug}:${visit}`, { id: s.id, specialistId, amountCents: s.amountCents!, minutes: s.durationMinutes! });
      }
    }
    return map;
  }, [services, specialists, scope]);

  const [nearest, setNearest] = useState<Record<string, Nearest>>({});
  useEffect(() => {
    const controller = new AbortController();
    for (const { slug } of specialists) {
      const key = `${slug}:${type}`;
      const service = offered.get(key);
      if (!service) continue;
      findNearest(service.id, service.specialistId, controller.signal)
        .catch((): Nearest => "error")
        .then((found) => {
          if (!controller.signal.aborted) setNearest((prev) => ({ ...prev, [key]: found }));
        });
    }
    return () => controller.abort();
  }, [offered, specialists, type]);

  return (
    <section id="specialistai" aria-labelledby="komanda-h" className="bg-graphite text-white section-y [--focus-ring:var(--color-mint)]">
      <div className="wrap">
        <h2 id="komanda-h" className="text-h2 text-balance text-mint">
          {title}
        </h2>
        <div role="group" aria-label="Vizito tipas" className="mt-6 grid grid-cols-2 gap-2 sm:flex">
          {TYPES.map(([visit, label]) => (
            <button
              key={visit}
              type="button"
              aria-pressed={type === visit}
              onClick={() => page?.setAnswer(visit)}
              className={`btn px-4 sm:px-7 text-small sm:text-body cursor-pointer ${type === visit ? "btn-mint" : "bg-ink text-white"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <ul className="mt-10 desk:mt-14 grid gap-16 lg:grid-cols-2">
          {specialists.map((person) => {
            const { slug } = person;
            const key = `${slug}:${type}`;
            const time = nearest[key];
            const gone = failed || (services !== null && !offered.has(key));
            return (
              <li
                key={slug}
                className="grid grid-cols-[minmax(0,184px)_minmax(134px,1fr)] sm:grid-cols-[240px_1fr] gap-x-4 sm:gap-x-8 gap-y-5 content-start"
              >
                {/* The portrait a quarter larger than its arch: the face, not the waist. */}
                <div className="aspect-[5/6] overflow-hidden rounded-t-full sm:row-span-2">
                  <Image
                    src={specialistPhoto(slug)}
                    alt=""
                    width={640}
                    height={800}
                    sizes="(min-width: 640px) 300px, 230px"
                    className="max-w-none w-[125%] h-auto -ml-[12.5%]"
                  />
                </div>
                <div className="self-end">
                  <h3 className="text-h3-m desk:text-h3 font-medium">
                    <Link href={`/specialistai/${slug}`} className="hover:underline hover:decoration-mint hover:decoration-2 hover:underline-offset-[5px]">
                      {SPECIALIST_NAMES[slug]}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-small text-on-dark">{person.role}</p>
                </div>
                <p className="col-span-2 sm:col-span-1 text-body">{person.text}</p>
                <div className="col-span-2 flex flex-col gap-5">
                  <ul className="flex flex-col gap-3">
                    {TYPES.map(([visit, label]) => {
                      const { price } = person.visits[visit];
                      const live = offered.get(`${slug}:${visit}`);
                      return (
                        <li key={visit}>
                          <PriceRow
                            large
                            name={label}
                            price={live ? money(live.amountCents, "lt") : formatPrice(price.price, "lt")}
                            dots="text-white/55"
                          />
                          <p className="text-small text-on-dark">{live ? `iki ${live.minutes} min` : price.duration?.lt}</p>
                        </li>
                      );
                    })}
                  </ul>
                  <div aria-live="polite" className="min-h-[116px] flex flex-col justify-center">
                    {typeof time === "object" ? (
                      <PageBookingLink
                        specialist={slug}
                        visitType={type}
                        pick={time}
                        className="flex items-center justify-between gap-4 rounded-[24px] bg-mint px-5 py-4 text-ink no-underline transition-colors hover:bg-mint-light"
                      >
                        <span data-nearest-time>
                          <span className="block text-small">Artimiausias laikas</span>
                          <span className="block text-h3 font-medium first-letter:uppercase">
                            {dayMonth.format(time.start)}, {clockTime(time.start, "lt")}
                          </span>
                          <span className="block text-small">{weekday.format(time.start)}</span>
                        </span>
                        <ArrowRight size={24} aria-hidden="true" className="shrink-0" />
                      </PageBookingLink>
                    ) : (
                      <p className="text-small text-on-dark">
                        {time === "none"
                          ? `Per artimiausias ${WEEKS} savaites laisvų laikų internetu nėra. Paskambinkite mums.`
                          : time === "error" || gone
                            ? "Laisvų laikų šiuo metu parodyti nepavyko. Bandykite dar kartą arba paskambinkite."
                            : (
                              <>
                                <span className="noscript:hidden">Ieškome artimiausio laiko…</span>
                                <noscript>Dėl laisvų laikų paskambinkite mums.</noscript>
                              </>
                            )}
                      </p>
                    )}
                  </div>
                  <PageBookingLink specialist={slug} visitType={type} className="btn bg-paper text-ink hover:bg-white w-full sm:w-auto sm:self-start" />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
