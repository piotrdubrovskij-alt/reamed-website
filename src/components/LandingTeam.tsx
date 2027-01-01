"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageBookingLink, usePageBooking } from "@/components/booking/PageBooking";
import { TYPES, WEEKS, useLandingTimes } from "@/components/LandingTimes";
import { PriceRow } from "@/components/prices/PriceLines";
import { SPECIALIST_NAMES, specialistPhoto } from "@/components/reviews/format";
import type { LandingSpecialist } from "@/content/landings/types";
import { formatPrice } from "@/data/prices";
import { clockTime, longDate, money } from "@/lib/booking/format";

// The people of an ad landing page: photo, a few words, both prices and the earliest free time, read live from
// the clinic system for the chosen kind of visit. Pressing the time opens the form at the contacts with that
// time taken; «Rinktis laiką» opens the calendar of the same person. The section is Lithuanian, like the page.

export default function LandingTeam({ title, specialists }: { title: string; specialists: LandingSpecialist[] }) {
  const page = usePageBooking();
  const { type, offered, nearest, failed, loaded } = useLandingTimes();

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

        <ul className="mt-10 desk:mt-14 grid gap-14 lg:grid-cols-2 lg:gap-16">
          {specialists.map((person) => {
            const { slug } = person;
            const key = `${slug}:${type}`;
            const time = nearest[key];
            const gone = failed || (loaded && !offered.has(key));
            return (
              <li key={slug} className="grid grid-cols-[112px_1fr] sm:grid-cols-[200px_1fr] gap-x-5 sm:gap-x-8 gap-y-5 content-start">
                <Image
                  src={specialistPhoto(slug)}
                  alt=""
                  width={640}
                  height={800}
                  sizes="(min-width: 640px) 200px, 112px"
                  className="w-full aspect-[5/6] object-cover object-top rounded-t-full sm:row-span-2"
                />
                <div className="self-end sm:self-start">
                  <h3 className="text-h3-m desk:text-h3 font-medium">
                    <Link href={`/specialistai/${slug}`} className="hover:underline hover:decoration-mint hover:decoration-2 hover:underline-offset-[5px]">
                      {SPECIALIST_NAMES[slug]}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-small text-on-dark">{person.role}</p>
                </div>
                <div className="col-span-2 sm:col-span-1 sm:col-start-2 flex flex-col gap-5">
                  <p className="text-body">{person.text}</p>
                  <ul className="flex flex-col gap-2">
                    {TYPES.map(([visit, label]) => {
                      const { price } = person.visits[visit];
                      const live = offered.get(`${slug}:${visit}`);
                      return (
                        <li key={visit}>
                          <PriceRow
                            name={
                              <>
                                {label}
                                <span className="block text-small font-normal text-on-dark">
                                  {live ? `iki ${live.minutes} min` : price.duration?.lt}
                                </span>
                              </>
                            }
                            price={live ? money(live.amountCents, "lt") : formatPrice(price.price, "lt")}
                            dots="text-white/55"
                          />
                        </li>
                      );
                    })}
                  </ul>
                  <div aria-live="polite" className="min-h-[84px] flex flex-col justify-center">
                    {typeof time === "object" ? (
                      <PageBookingLink
                        specialist={slug}
                        visitType={type}
                        pick={time}
                        className="flex items-center justify-between gap-4 rounded-[20px] bg-paper px-5 py-3.5 text-ink no-underline transition-colors hover:bg-white"
                      >
                        <span data-nearest-time>
                          <span className="block text-small text-graphite">Artimiausias laikas</span>
                          <span className="block text-body font-medium tabular-nums">
                            {longDate(time.start, "lt")}, {clockTime(time.start, "lt")}
                          </span>
                        </span>
                        <ArrowRight size={20} aria-hidden="true" className="shrink-0" />
                      </PageBookingLink>
                    ) : (
                      <p className="text-small text-on-dark">
                        {time === "none"
                          ? `Per artimiausias ${WEEKS} savaites laisvų laikų internetu nėra. Paskambinkite mums.`
                          : time === "error" || gone
                            ? "Laisvų laikų šiuo metu parodyti nepavyko. Bandykite dar kartą arba paskambinkite."
                            : "Ieškome artimiausio laiko…"}
                      </p>
                    )}
                  </div>
                  <PageBookingLink specialist={slug} visitType={type} className="btn btn-mint w-full sm:w-auto sm:self-start" />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
