import Link from "next/link";
import { MapPin } from "lucide-react";
import OperationPicker from "@/components/OperationPicker";
import { translations } from "@/lib/translations";
import { servicePhotos } from "@/lib/procedure-photos";
import type { ServicePage } from "@/content/services/types";
import { pickerLinks, recoveryPicker } from "@/content/operation-picker";
import { formatPrice, getPricedService } from "@/data/prices";
import { getReviews } from "@/data/reviews";
import { PriceRow } from "@/components/prices/PriceLines";
import { About, LimitsSection, LinkRow, MethodsSection, PriceSection, conditionLinks } from "@/components/service/ServiceSections";
import {
  ArchPhoto,
  Dots,
  FaqSection,
  PageHero,
  Phrases,
  ReviewsSection,
  SourcesSection,
  TeamSection,
  dot,
  h2,
  prose,
  twoCols,
} from "@/components/g/PageBlocks";

// The older service page (/paslaugos/<slug>), mockup G: the same blocks as the problem pages, in the order a person
// choosing a service asks: what it is, what it helps with, how a visit goes, methods and time, price,
// when it does not fit, who does it, questions, sources. Server component, Lithuanian only for now.
// A service moves to the unified page (service/UnifiedServicePage) as soon as its data has `unified`; when the last one
// has moved, this file goes.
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
      id="specialistai"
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
  const picked = page.picker ? pickerLinks : new Set<string>();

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
        {page.picker && <OperationPicker picker={recoveryPicker} />}
        <div className={page.picker ? "mt-16 desk:mt-24" : undefined}>
          <About page={page} />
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
            <LinkRow title="Plačiau apie būkles" links={conditionLinks(page, picked)} />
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
          {page.visitNote && <p className={`mt-10 ${prose}`}>{page.visitNote}</p>}
        </div>
      </section>

      <MethodsSection page={page} band="bg-ground" />
      <PriceSection page={page} band="bg-paper" />

      <LimitsSection page={page} />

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
                name={[v.label, priced.duration?.lt.replaceAll(" ", "\u00a0")]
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
            const facts = [priced.duration?.lt, formatPrice(priced.price, "lt")].filter(Boolean).join(", ");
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
