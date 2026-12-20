import Link from "next/link";
import { MapPin } from "lucide-react";
import OperationPicker from "@/components/OperationPicker";
import { translations } from "@/lib/translations";
import { servicePhotos } from "@/lib/procedure-photos";
import type { ServicePage } from "@/content/services/types";
import { getConditionPage, operationAreas } from "@/content/conditions";
import { formatPrice, getPricedService } from "@/data/prices";
import LinkedText from "@/components/g/LinkedText";
import { getReviews } from "@/data/reviews";
import { PriceRow, Service } from "@/components/prices/PriceLines";
import {
  ArchPhoto,
  Dots,
  FaqSection,
  PageHero,
  Phrases,
  ReviewsSection,
  SourcesSection,
  TeamSection,
  WarningSection,
  dot,
  h2,
  twoCols,
} from "@/components/g/PageBlocks";

// Service page (/paslaugos/<slug>), mockup G: the same blocks as the problem pages, in the order a person
// choosing a service asks: what it is, what it helps with, how a visit goes, methods and time, price,
// when it does not fit, who does it, questions, sources. Server component, Lithuanian only for now.
// Three optional things come from the page's data (src/content/services/types.ts): `hero.firstVisit` (the first
// screen says what the first visit gives, with prices and the address), `team.first` (the team right after the
// first screen) and `picker` (the operation picker above «Kas tai yra»).

export default function ServicePageContent({ page }: { page: ServicePage }) {
  const photos = servicePhotos(page.slug);
  const scope = { team: page.team.specialists, service: page.slug };
  const { firstVisit } = page.hero;
  const { first } = page.team;
  const team = (
    <TeamSection
      title={first?.title ?? page.team.title}
      lead={first?.lead}
      note={first ? undefined : page.team.note}
      specialists={page.team.specialists}
      scope={scope}
      catalogLink
    />
  );
  const reviews = page.reviews ? getReviews({ service: page.reviews }) : [];
  // The picker already links to every operation: «Plačiau apie būkles» and «Susiję puslapiai» do not repeat them.
  const areas = page.picker ? operationAreas() : null;
  const picked = new Set(
    areas?.flatMap((a) =>
      a.groups.flatMap((g) =>
        g.topics.map((topic) => `/ka-gydome/${topic.slug}`),
      ),
    ),
  );
  const conditions = page.helps.pages.flatMap((slug) => {
    const p = picked.has(`/ka-gydome/${slug}`)
      ? undefined
      : getConditionPage(slug);
    return p ? [p] : [];
  });
  const prices = page.price.lines.map(getPricedService);

  return (
    <>
      {/* «← Paslaugos» goes to the services block on the home page, as the menu does (Piotr, 07.11.2026). */}
      <PageHero
        back={{ href: "/#paslaugos", label: "Paslaugos" }}
        h1={page.hero.h1}
        lead={firstVisit ?? page.hero.lead}
        scope={scope}
        facts={
          firstVisit && <VisitFacts choices={page.hero.visitChoices ?? []} />
        }
        picker={page.picker}
        note={!firstVisit && <HeroNote hero={page.hero} />}
      />
      {first && team}

      {/* The operation picker, then what it is: one paper band, as a section page with its topics. */}
      <section aria-labelledby="kas-tai-h" className="bg-paper section-y">
        {areas && <OperationPicker areas={areas} />}
        <div className={`wrap ${twoCols} ${areas ? "mt-16 desk:mt-24" : ""}`}>
          <h2 id="kas-tai-h" className={h2}>
            {page.about.title ?? "Kas tai yra"}
          </h2>
          <div className="flex flex-col gap-5 max-w-[62ch]">
            {firstVisit && <p>{page.hero.lead}</p>}
            {page.about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {page.about.list && (
              <>
                <p>{page.about.list.intro}</p>
                <ul className="flex flex-col gap-2.5 pl-1">
                  {page.about.list.items.map((item) => (
                    <li key={item} className={`${dot} before:bg-mint`}>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* What it helps with: complaints in plain words, then the problem pages from «Ką gydome». */}
      <section aria-labelledby="padeda-h" className="bg-ground section-y">
        <div className={`wrap ${twoCols}`}>
          <div>
            <h2 id="padeda-h" className={h2}>
              Kam tai padeda?
            </h2>
            {page.helps.note && <p className="mt-4 text-small text-graphite max-w-[36ch]">{page.helps.note}</p>}
            <ArchPhoto photo={photos.arch} />
          </div>
          <div className="desk:mt-3 flex flex-col gap-12">
            <Dots items={page.helps.items} />
            {conditions.length > 0 && (
              <div>
                <h3 className="text-body font-medium">Plačiau apie būkles</h3>
                <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-1">
                  {conditions.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/ka-gydome/${c.slug}`} className="link-action inline-flex items-center min-h-11 text-body">
                        {c.navTitle}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How a visit goes */}
      <section aria-labelledby="vizitas-h" className="bg-paper section-y">
        <div className="wrap">
          <h2 id="vizitas-h" className={`${h2} mb-10 desk:mb-14`}>
            Kaip vyksta vizitas
          </h2>
          <Phrases items={page.visit} photo={photos.round} />
          {page.visitNote && <p className="mt-10 max-w-[62ch]">{page.visitNote}</p>}
        </div>
      </section>

      {/* Methods and time */}
      <section aria-labelledby="taikome-h" className="bg-ground section-y">
        <div className={`wrap ${twoCols}`}>
          <h2 id="taikome-h" className={h2}>
            Ką taikome ir kiek tai trunka
          </h2>
          <div className="flex flex-col gap-6 max-w-[62ch]">
            {page.methods.intro && <p>{page.methods.intro}</p>}
            <ul className="flex flex-col gap-5">
              {page.methods.items.map((item) => (
                <li key={item.title} className={`${dot} before:bg-mint`}>
                  <span>
                    <b className="font-medium">{item.title}</b> {item.text}
                  </span>
                </li>
              ))}
            </ul>
            {page.methods.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {page.methods.example && (
              <div className="mt-2 rounded-[24px] bg-paper px-6 py-6 desk:px-8 desk:py-7">
                <h3 className="text-body desk:text-lead font-medium">{page.methods.example.q}</h3>
                <p className="mt-3">
                  <LinkedText text={page.methods.example.text} />
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Price: the same lines and numbers as /kainos (src/data/prices.ts). */}
      <section aria-labelledby="kaina-h" className="bg-paper section-y">
        <div className={`wrap ${twoCols}`}>
          <div>
            <h2 id="kaina-h" className={h2}>
              Kaina
            </h2>
            <p className="mt-4 text-small text-graphite max-w-[36ch]">
              Privati klinika: siuntimo nereikia, eilių nėra.{" "}
              <Link href="/kainos" className="link-action">
                Visos kainos ir paketų sąlygos
              </Link>
            </p>
          </div>
          <div className="flex flex-col gap-8 max-w-[640px]">
            <ul className="flex flex-col gap-8">
              {prices.map((s) => (
                <li key={s.id}>
                  <Service service={s} lang="lt" />
                </li>
              ))}
            </ul>
            {page.price.note && <p className="text-small text-graphite max-w-[62ch]">{page.price.note}</p>}
          </div>
        </div>
      </section>

      {/* When it does not fit */}
      <WarningSection
        id="netinka-h"
        title={page.limits.title ?? "Kada šis gydymas netinka?"}
        note={page.limits.note ?? "Tokiais atvejais pirmiausia reikia gydytojo. Jei abejojate, paskambinkite: patarsime, kur kreiptis."}
        items={page.limits.items}
      />

      {!first && team}

      <FaqSection faq={page.faq} />

      <ReviewsSection reviews={reviews} />

      <SourcesSection
        sources={page.sources}
        reviewed={page.reviewed}
        related={page.related.filter((r) => !picked.has(r.href))}
      />
    </>
  );
}

// Between the text and the button: the visits as receipt lines (name and duration, dots, price from prices.ts), then where.
function VisitFacts({
  choices,
}: {
  choices: NonNullable<ServicePage["hero"]["visitChoices"]>;
}) {
  return (
    <div className="flex flex-col gap-4 max-w-[640px]">
      <ul className="flex flex-col gap-2">
        {choices.map((v) => {
          const priced = getPricedService(v.price);
          return (
            <li key={v.label}>
              <PriceRow
                name={[v.label, priced.duration?.replace(" ", "\u00a0")]
                  .filter(Boolean)
                  .join(", ")}
                price={formatPrice(priced.price, "lt")}
              />
            </li>
          );
        })}
      </ul>
      <p className="flex items-start gap-2.5 text-small">
        <MapPin size={20} aria-hidden="true" className="mt-px shrink-0" />
        <span>
          <Link className="link-action" href="/kontaktai#rasti-h">
            {translations.lt.contact.address}
          </Link>
          . Privati klinika, siuntimo nereikia.
        </span>
      </p>
    </div>
  );
}

// Under the booking button: which visit to book (name, duration and price from prices.ts), or one plain line.
function HeroNote({ hero }: { hero: ServicePage["hero"] }) {
  if (!hero.visitChoices && !hero.bookingNote) return null;
  return (
    <div className="flex flex-col gap-3 max-w-[62ch]">
      {hero.visitChoices && (
        <ul className="flex flex-col gap-2.5">
          {hero.visitChoices.map((v) => {
            const priced = getPricedService(v.price);
            const facts = [priced.duration, formatPrice(priced.price, "lt")].filter(Boolean).join(", ");
            return (
              <li key={v.label} className={`${dot} before:bg-mint`}>
                <span>
                  <b className="font-medium">{v.label}</b>{" "}
                  <span className="whitespace-nowrap">({facts})</span>
                  {v.text && `: ${v.text}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {hero.bookingNote && <p className="text-body text-graphite">{hero.bookingNote}</p>}
    </div>
  );
}
