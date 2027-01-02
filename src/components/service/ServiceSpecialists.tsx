"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { PageBookingLink } from "@/components/booking/PageBooking";
import { PriceRow } from "@/components/prices/PriceLines";
import { SPECIALIST_NAMES, specialistPhoto } from "@/components/reviews/format";
import type { ServiceSpecialist } from "@/content/services/types";
import { formatPrice } from "@/data/prices";
import { clockTime, money } from "@/lib/booking/format";
import { translations } from "@/lib/translations";
import { dayMonth, weekday } from "./dates";
import { WEEKS, useServiceTimes } from "./ServiceTimes";

// The people of a unified service page: whom to choose, then a card for each with the licence, both prices and the
// earliest free time of a first visit, read live from the clinic system. Pressing the time opens the form at the contacts
// with that person, first visit and time taken. A first visit is what every button here means; the one link for people who
// have already been to the clinic says so (Piotr, 01.01.2027: no switch above the cards, a new patient could book the
// shorter follow-up by mistake). With one person there is nobody to compare and the guidance is left out.

const { contact } = translations.lt;

/** The licence number and languages come from src/lib/specialists.ts on the server: that file is not for the browser. */
export type Person = ServiceSpecialist & { license: string; languages: string };

export default function ServiceSpecialists({ title, triage, people }: { title: string; triage?: string[]; people: Person[] }) {
  const several = people.length > 1;
  return (
    <section id="specialistai" aria-labelledby="komanda-h" className="bg-graphite text-white section-y [--focus-ring:var(--color-mint)]">
      <div className="wrap">
        <h2 id="komanda-h" className="text-h2 text-balance text-mint">
          {title}
        </h2>
        {several && triage && (
          <div className="mt-6 flex flex-col gap-3 max-w-[640px] text-body text-pretty">
            {triage.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}

        {/* On a computer the rows of both cards (who, about, prices, time) share their heights. */}
        <ul className={`mt-10 desk:mt-14 grid gap-x-16 gap-y-16 ${several ? "lg:grid-cols-2 lg:gap-y-6" : "max-w-[640px]"}`}>
          {people.map((person) => (
            <li key={person.slug} className={`grid gap-y-6 content-start ${several ? "lg:row-span-4 lg:grid-rows-subgrid" : ""}`}>
              <Card person={person} />
            </li>
          ))}
        </ul>

        <div className="mt-12 desk:mt-14 flex flex-col gap-3 max-w-[640px] text-small text-on-dark">
          <p>
            Vizitas patvirtinamas apmokėjus internetu („Paysera“). Laiką galite nemokamai pakeisti ar atšaukti likus bent 12 val.
            Išrašome sąskaitą sveikatos draudimui.
          </p>
          <p>
            Registruojate artimąjį ar turite klausimų? Skambinkite{" "}
            <a href={contact.phoneHref} className="link-action whitespace-nowrap text-white">
              {contact.phone}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

function Card({ person }: { person: Person }) {
  const { slug } = person;
  const time = useServiceTimes().nearest(slug);
  return (
    <>
      <div className="grid grid-cols-[minmax(0,184px)_minmax(120px,1fr)] sm:grid-cols-[200px_1fr] items-end gap-x-4 sm:gap-x-8">
        {/* The portrait a quarter larger than its arch: the face, not the waist. */}
        <div className="aspect-[5/6] overflow-hidden rounded-t-full">
          <Image
            src={specialistPhoto(slug)}
            alt=""
            width={640}
            height={800}
            sizes="(min-width: 640px) 250px, 230px"
            className="max-w-none w-[125%] h-auto -ml-[12.5%]"
          />
        </div>
        <h3 className="text-h3-m desk:text-h3 font-medium">
          {/* A finger needs 44 px: the padding is taken back by the margin, so nothing moves. */}
          <Link
            href={`/specialistai/${slug}`}
            className="inline-block py-2 -my-2 hover:underline hover:decoration-mint hover:decoration-2 hover:underline-offset-[5px]"
          >
            {SPECIALIST_NAMES[slug]}
          </Link>
        </h3>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-body font-medium">{person.role}</p>
        <p className="text-small text-on-dark">
          <span className="whitespace-nowrap">Licencija {person.license}</span> ·{" "}
          <span className="whitespace-nowrap">Kalbos: {person.languages}</span>
        </p>
        <p className="mt-1 text-body">{person.text}</p>
      </div>

      <div className="flex flex-col gap-1">
        <ul className="flex flex-col gap-3">
          <Price label="Pirmasis vizitas" person={person} visit="first_visit" />
          <Price label="Pakartotinis vizitas" person={person} visit="returning" />
        </ul>
        {person.priceNote && (
          <details className="group">
            <summary className="link-action flex w-fit items-center gap-2 min-h-11 text-small cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              {person.priceNote.label}
              <ChevronDown size={16} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pt-2 pb-3 flex flex-col gap-3 text-small text-on-dark text-pretty">
              {person.priceNote.answer.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </details>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {/* The answer takes the place kept for it: nothing under it moves. */}
        <div aria-live="polite" className="min-h-[134px] max-[349px]:min-h-[157px] grid">
          {typeof time === "object" ? (
            <PageBookingLink
              specialist={slug}
              visitType="first_visit"
              pick={time}
              className="flex items-center justify-between gap-4 rounded-[24px] bg-mint px-5 py-4 text-ink no-underline transition-colors hover:bg-mint-light"
            >
              <span data-nearest-time>
                <span className="block text-small">Artimiausias laikas pirmajam vizitui</span>
                <span className="block text-h3-m min-[390px]:text-h3 font-medium first-letter:uppercase">
                  {dayMonth.format(time.start)}, {clockTime(time.start, "lt")}
                </span>
                <span className="block text-small">{weekday.format(time.start)}</span>
              </span>
              <ArrowRight size={24} aria-hidden="true" className="shrink-0" />
            </PageBookingLink>
          ) : (
            <p className="flex items-center rounded-[24px] bg-ink/35 px-5 py-4 text-small">
              {time === "none" ? (
                `Per artimiausias ${WEEKS} savaites laisvų laikų internetu nėra. Paskambinkite mums.`
              ) : time === "error" ? (
                "Laisvų laikų šiuo metu parodyti nepavyko. Bandykite dar kartą arba paskambinkite."
              ) : (
                <>
                  <span className="noscript:hidden">Ieškome artimiausio laiko…</span>
                  <noscript>Dėl laisvų laikų paskambinkite mums.</noscript>
                </>
              )}
            </p>
          )}
        </div>
        <PageBookingLink
          specialist={slug}
          visitType="first_visit"
          className="btn bg-paper text-ink hover:bg-white w-full sm:w-auto sm:self-start"
        >
          Žiūrėti kitus laikus
        </PageBookingLink>
        <p className="flex flex-wrap items-center gap-x-2 text-small">
          Jau lankėtės ReaMed?
          <PageBookingLink specialist={slug} visitType="returning" className="link-action inline-flex items-center min-h-11">
            Registruotis pakartotiniam vizitui
          </PageBookingLink>
        </p>
      </div>
    </>
  );
}

/** «Pakartotinis vizitas … 70 €», under it the length and the package. The price is the catalogue's own once it has loaded. */
function Price({ label, person, visit }: { label: string; person: Person; visit: keyof Person["visits"] }) {
  const live = useServiceTimes().offered(person.slug, visit);
  const { price, duration, packs } = person.visits[visit].price;
  const length = live ? `iki ${live.minutes} min` : duration!.lt;
  const pack = packs
    ? `su ${packs.map((p) => p.count).join(" ar ")} vizitų paketu ${packs.map((p) => formatPrice(p.unit, "lt")).join(" arba ")}`
    : "paketai netaikomi";
  return (
    <li>
      <PriceRow large name={label} price={live ? money(live.amountCents, "lt") : formatPrice(price, "lt")} dots="text-white/55" />
      <p className="text-small text-on-dark text-pretty">{visit === "returning" ? `${length}, ${pack}` : length}</p>
    </li>
  );
}
