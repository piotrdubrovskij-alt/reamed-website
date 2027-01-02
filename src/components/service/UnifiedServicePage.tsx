import Image from "next/image";
import Link from "next/link";
import ClinicMap from "@/components/ClinicMap";
import {
  ArchPhoto,
  Dots,
  FaqSection,
  Phrases,
  ReviewsSection,
  SourcesSection,
  dot,
  h2,
  prose,
  twoCols,
} from "@/components/g/PageBlocks";
import type { UnifiedPage } from "@/content/services";
import { GOOGLE_REVIEWS } from "@/data/google-reviews";
import { getReviewById } from "@/data/reviews";
import { INLINE_LINK } from "@/lib/inline-links";
import { servicePhotos } from "@/lib/procedure-photos";
import { languageCodes } from "@/lib/specialist-schema";
import { getSpecialistBySlug } from "@/lib/specialists";
import { translations } from "@/lib/translations";
import RatingBadge from "./RatingBadge";
import ServiceActions from "./ServiceActions";
import { About, LimitsSection, LinkRow, MethodsSection, PriceSection, conditionLinks } from "./ServiceSections";
import ServiceSpecialists from "./ServiceSpecialists";
import ServiceTimes from "./ServiceTimes";

// The unified service page (Piotr, 01.01.2027): one page for Google Ads and for search. First what a person ready to book
// needs: the rating, the answer, two buttons, four facts, the symptoms, the people with their free times, the first visit,
// reviews. Then the whole clinical text a careful reader and Google look for: what it is, methods and time, prices, when it
// does not fit, questions, sources, the reviewer, the way to the clinic and links. Everything comes from the service's data
// (src/content/services/<slug>.ts, `unified`): moving another service here needs no new component.
// Rendered inside PageBookingProvider (app/paslaugos/[slug]): every booking button offers only the page's people.

const t = translations.lt;

export default function UnifiedServicePage({ page }: { page: UnifiedPage }) {
  const { photo, facts, callout, triage, people, reviews } = page.unified;
  const photos = servicePhotos(page.slug);
  const linked = new Set(page.helps.items.flatMap((item) => [...item.matchAll(INLINE_LINK)].map((m) => m[2])));

  return (
    <ServiceTimes>
      {/* Phone: the words and the buttons first, the photo after them. Computer: two columns, the photo whole (3:2). */}
      <section aria-labelledby="h1" className="bg-ground">
        <div className="wrap flex flex-col gap-10 pt-3 pb-14 desk:grid desk:grid-cols-[45fr_55fr] desk:items-center desk:gap-10 lg:gap-16 desk:py-12">
          <div className="flex flex-col gap-4 desk:gap-5">
            <RatingBadge href="#atsiliepimai" className="self-start" />
            <h1 id="h1" className="text-h1-m desk:text-h1 text-balance">
              {page.hero.h1}
            </h1>
            <p className="text-lead-m desk:text-lead max-w-[52ch] text-pretty">{page.hero.lead}</p>
            <ServiceActions />
            <ul className="mt-2 flex flex-col gap-2 text-pretty">
              {facts.map((fact) => (
                <li key={fact} className={`${dot} before:bg-mint`}>
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="eager"
            fetchPriority="high"
            quality={90}
            sizes="(min-width: 1440px) 686px, (min-width: 821px) 55vw, 100vw"
            className="block w-full h-auto rounded-[20px] desk:rounded-[24px]"
          />
        </div>
      </section>

      {/* Complaints in the patient's words, each leading to its page in «Ką gydome», and what this treatment is not. */}
      <section aria-labelledby="padeda-h" className="bg-paper section-y">
        <div className={`wrap ${twoCols}`}>
          <div>
            <h2 id="padeda-h" className={h2}>
              {page.helps.title ?? "Kam tai padeda?"}
            </h2>
            {page.helps.note && <p className="mt-4 text-small text-graphite max-w-[36ch]">{page.helps.note}</p>}
            <ArchPhoto photo={photos.arch} />
          </div>
          <div className="desk:mt-3 flex flex-col gap-10 desk:gap-12">
            <Dots items={page.helps.items} />
            <p className="rounded-[24px] bg-ground px-6 py-6 desk:px-8 desk:py-7 text-body text-pretty">{callout}</p>
          </div>
        </div>
      </section>

      <ServiceSpecialists
        title={page.team.title}
        triage={triage}
        people={people.map((person) => {
          const { license, languages } = getSpecialistBySlug(person.slug)!;
          return { ...person, license: license!, languages: languageCodes(languages!).join(", ").toUpperCase() };
        })}
      />

      <section aria-labelledby="vizitas-h" className="bg-ground section-y">
        <div className="wrap">
          <h2 id="vizitas-h" className={`${h2} mb-10 desk:mb-14`}>
            Kaip vyksta pirmasis vizitas?
          </h2>
          <Phrases items={page.visit} photo={photos.round} />
          {page.visitNote && <p className={`mt-10 ${prose}`}>{page.visitNote}</p>}
        </div>
      </section>

      <ReviewsSection
        reviews={reviews.flatMap((id) => getReviewById(id) ?? [])}
        band="bg-paper"
        badge={<RatingBadge href={GOOGLE_REVIEWS.url} className="mt-4" />}
      />

      <section aria-labelledby="kas-tai-h" className="bg-ground section-y">
        <About page={page} />
      </section>
      <MethodsSection page={page} band="bg-paper" />
      <PriceSection page={page} band="bg-ground" />
      <LimitsSection page={page} card />

      <FaqSection faq={page.faq} />
      <SourcesSection sources={page.sources} reviewed={page.reviewed} licence />

      <section aria-labelledby="rasti-h" className="bg-ground section-y">
        <div className={`wrap ${twoCols}`}>
          <div>
            <h2 id="rasti-h" className={h2}>
              {t.footer.findUs}
            </h2>
            <p className="mt-6 text-lead font-medium">{t.contact.address}</p>
            <p className="mt-1 text-body">Įėjimas pro duris Nr. 7, pirmame aukšte, be laiptų.</p>
            <p className="mt-3 flex flex-col items-start text-body">
              <a href={t.contact.phoneHref} className="link-action inline-flex items-center min-h-11">
                {t.contact.phone}
              </a>
              <Link href="/kontaktai#rasti-h" className="link-action inline-flex items-center min-h-11">
                Įėjimo nuotrauka ir automobilių stovėjimas
              </Link>
            </p>
          </div>
          <ClinicMap label="Maršrutas" title="Maršrutas į kliniką Google Maps" />
        </div>
        <div className="wrap mt-14 desk:mt-20 flex flex-col gap-10">
          <LinkRow as="h2" title="Kitos paslaugos" links={page.related} />
          {/* A section's own page goes by its heading here: «Kaklo skausmas», not «Kaklas». */}
          <LinkRow
            as="h2"
            title="Plačiau apie būkles"
            links={conditionLinks(page, linked, (c) => (c.slug === c.section ? c.hero.h1 : c.navTitle))}
          />
        </div>
      </section>
    </ServiceTimes>
  );
}
