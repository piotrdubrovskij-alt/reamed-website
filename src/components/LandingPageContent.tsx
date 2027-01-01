import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { ArchPhoto, Dots, FaqSection, Phrases, ReviewsSection, dot, h2, prose, twoCols } from "@/components/g/PageBlocks";
import { PageBookingLink } from "@/components/booking/PageBooking";
import LandingNearest from "@/components/LandingNearest";
import LandingTeam from "@/components/LandingTeam";
import { LandingTimesProvider } from "@/components/LandingTimes";
import { SPECIALIST_NAMES } from "@/components/reviews/format";
import type { LandingPage } from "@/content/landings/types";
import { formatPrice } from "@/data/prices";
import { getReviewById } from "@/data/reviews";
import { translations } from "@/lib/translations";

// Ad landing page (/vizitas/<slug>): the blocks of the service pages in another order. First what, how much and
// where with the photo, then the people with their free times, and only then the explanations.
// The first screen follows the home page: the photo whole (3:2), edge to edge on the phone, 55% on a computer.

const t = translations.lt;

export default function LandingPageContent({ page }: { page: LandingPage }) {
  const { hero, helps, visit, about, final } = page;
  const first = page.team.specialists
    .map((p) => p.visits.first_visit.price)
    .reduce((a, b) => (b.price < a.price ? b : a));
  const reviews = page.reviews.flatMap((id) => getReviewById(id) ?? []);

  return (
    <LandingTimesProvider specialists={page.team.specialists}>
      <section aria-labelledby="h1" className="bg-ground">
        <div className="wrap desk:grid desk:grid-cols-[45fr_55fr] desk:items-center desk:gap-10 lg:gap-16 desk:py-12">
          <div className="flex flex-col gap-[18px] pt-6 desk:gap-7 desk:pt-0">
            <h1 id="h1" className="text-h1-m desk:text-h1 text-balance">
              {hero.h1}
            </h1>
            <p className="text-lead-m desk:text-lead max-w-[52ch]">{hero.lead}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
              <PageBookingLink className="btn btn-dark" />
              <a href={t.contact.phoneHref} className="link-action inline-flex items-center gap-2.5 min-h-11 text-body">
                <Phone size={20} aria-hidden="true" />
                Skambinti
              </a>
            </div>
            {hero.nearest && <LandingNearest specialists={page.team.specialists} />}
            <ul className="flex flex-col gap-2">
              {[
                `Pirmasis vizitas nuo ${formatPrice(first.price, "lt")}, ${first.duration!.lt}`,
                "Siuntimo nereikia",
                t.contact.address,
              ].map((fact) => (
                <li key={fact} className={`${dot} before:bg-mint`}>
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <figure className="mt-6 -mx-gutter md:-mx-gutter-md desk:mx-0 desk:mt-0">
            <Image
              src={hero.photo.src}
              alt={hero.photo.alt}
              width={hero.photo.width}
              height={hero.photo.height}
              priority
              quality={90}
              sizes="(min-width: 1440px) 686px, (min-width: 821px) 55vw, 100vw"
              className="block w-full h-auto"
            />
            {hero.photo.note && (
              <figcaption className="px-gutter md:px-gutter-md desk:px-0 py-3 desk:pb-0 text-small text-graphite">{hero.photo.note}</figcaption>
            )}
          </figure>
        </div>
      </section>

      <LandingTeam title={page.team.title} specialists={page.team.specialists} />

      <section aria-labelledby="padeda-h" className="bg-paper section-y">
        <div className={`wrap ${twoCols}`}>
          <div>
            <h2 id="padeda-h" className={h2}>
              {helps.title}
            </h2>
            <ArchPhoto photo={helps.photo} />
          </div>
          <div className="desk:mt-3">
            <Dots items={helps.items} />
          </div>
        </div>
      </section>

      <section aria-labelledby="vizitas-h" className="bg-ground section-y">
        <div className="wrap">
          <h2 id="vizitas-h" className={`${h2} mb-10 desk:mb-14`}>
            {visit.title}
          </h2>
          <Phrases items={visit.steps} photo={visit.photo} />
          <p className={`mt-10 ${prose}`}>{visit.note}</p>
        </div>
      </section>

      <section aria-labelledby="apie-h" className="bg-paper section-y">
        <div className={`wrap ${twoCols}`}>
          <h2 id="apie-h" className={h2}>
            {about.title}
          </h2>
          <p className={prose}>{about.text}</p>
        </div>
      </section>

      <ReviewsSection reviews={reviews} />

      <FaqSection faq={page.faq} />

      <section aria-labelledby="laikas-h" className="bg-ground section-y">
        <div className={`wrap ${twoCols}`}>
          <h2 id="laikas-h" className={h2}>
            {final.title}
          </h2>
          <div className="flex flex-col gap-10 max-w-[640px]">
            <ul className="flex flex-col gap-6">
              {page.team.specialists.map(({ slug, role }) => (
                <li key={slug} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <p>
                    <span className="block text-body desk:text-lead font-medium">{SPECIALIST_NAMES[slug]}</span>
                    <span className="block text-small text-graphite">{role}</span>
                  </p>
                  <PageBookingLink specialist={slug} className="btn btn-dark shrink-0" />
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 text-body">
              <p className="flex items-start gap-2.5">
                <MapPin size={20} aria-hidden="true" className="mt-1 shrink-0" />
                <span>
                  <Link className="link-action" href="/kontaktai#rasti-h">
                    {t.contact.address}
                  </Link>
                  <span className="block mt-1 text-small text-graphite">{final.directions}</span>
                </span>
              </p>
              <a href={t.contact.phoneHref} className="link-action self-start inline-flex items-center gap-2.5 min-h-11">
                <Phone size={20} aria-hidden="true" />
                {t.contact.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </LandingTimesProvider>
  );
}
