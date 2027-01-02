import { BookingLink, BookingStart } from "@/components/booking/BookingPanel";
import type { BookingScope } from "@/lib/booking/options";
import Image from "next/image";
import type { ProcedurePhoto } from "@/lib/procedure-photos";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ChevronDown, Phone, TriangleAlert } from "lucide-react";
import LinkedText from "@/components/g/LinkedText";
import { sourceHref, type Source } from "@/content/conditions/types";
import type { Review, SpecialistSlug } from "@/data/reviews";
import { GOOGLE_REVIEWS } from "@/data/google-reviews";
import { getSpecialistBySlug } from "@/lib/specialists";
import { translations } from "@/lib/translations";
import { SPECIALIST_NAMES, firstSentences, specialistPhoto } from "@/components/reviews/format";
import { RatingValue, ReviewsCount } from "@/components/reviews/rating";

// Blocks shared by the problem pages (ConditionPageContent) and the service pages (UnifiedServicePage, ServicePageContent):
// mockup G, docs/design/redesign-g/nugaros-skausmas.html. Sections change background instead of lines or cards.
// Server components: the text is Lithuanian only until /en and /ru exist.

const t = translations.lt;

export const h2 = "text-h2 text-balance";
export const twoCols = "grid gap-10 desk:grid-cols-[5fr_7fr] desk:gap-[72px] desk:items-start";
/** Running text of an article (standard G): 18 / 1.55 and a line of 55 to 65 characters, measured on the text
 *  itself. `62ch` gave about 80: `ch` is the width of «0», and Onest's letters are narrower. */
export const prose = "text-body max-w-[500px]";
export const dot =
  "flex gap-4 items-baseline text-body leading-[1.45] before:content-[''] before:shrink-0 before:size-3 before:rounded-full before:translate-y-[-2px]";

/** An item may hold links to problem pages: [words](/ka-gydome/slug). */
export function Dots({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="grid gap-x-10 gap-y-5.5 sm:grid-cols-2 content-start">
      {items.map((item) => (
        <li key={item} className={`${dot} ${dark ? "before:bg-graphite" : "before:bg-mint"}`}>
          <span>
            <LinkedText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** First screen: back link, title, direct answer, booking. No specialist photo here (Piotr, 07.11.2026):
 *  the circle read like a passport photo. If a photo comes back, it is an arch as on the home page.
 *  One button: it opens the booking panel on this page with the earliest times of the page's team.
 *  Problem pages (`booking="start"`) show the form's first question here instead of the button; the page with
 *  the operation picker (`booking="none"`) shows it under the picker.
 *  With `facts`, from 1024 px the title and text stand left, prices and the button right; the phone order stays. */
export function PageHero({
  back,
  h1,
  lead,
  note,
  scope,
  facts,
  picker = false,
  booking = "button",
}: {
  back: { href: string; label: string };
  h1: string;
  lead: string;
  /** Who can be booked from this page (src/lib/booking/options.ts). */
  scope: BookingScope;
  /** Price lines and the address between the text and the button (service pages with `hero.firstVisit`). */
  facts?: ReactNode;
  /** A link down to the operation picker (#operacijos). */
  picker?: boolean;
  /** «Rinktis laiką», or the first question of the form itself (BookingStart), or neither. */
  booking?: "button" | "start" | "none";
  /** Optional words under the booking button (service pages). Other pages leave it out and look as before. */
  note?: ReactNode;
}) {
  const stack = "flex flex-col gap-6 desk:gap-7";
  return (
    <section aria-labelledby="h1" className="bg-ground">
      <div className="wrap pt-8 pb-16 desk:pt-14 desk:pb-24">
        <div
          className={`${stack} ${facts ? "lg:grid lg:grid-cols-2 lg:items-end lg:gap-x-[72px]" : "desk:max-w-[800px]"}`}
        >
          <div className={stack}>
            <Link
              href={back.href}
              className="self-start inline-flex items-center min-h-11 text-small font-medium text-graphite no-underline hover:text-ink"
            >
              ← {back.label}
            </Link>
            <h1 id="h1" className="text-h1-m desk:text-h1 text-balance">
              {h1}
            </h1>
            <p className={`text-lead-m desk:text-lead ${booking === "button" ? "max-w-[52ch]" : "max-w-[440px] desk:max-w-[400px]"}`}>{lead}</p>
          </div>
          <div className={stack}>
            {facts}
            {booking === "start" && <BookingStart scope={{ ...scope, nearest: true }} />}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {booking === "button" && (
                <BookingLink
                  scope={{ ...scope, nearest: true }}
                  className="btn btn-dark w-full sm:w-auto"
                />
              )}
              <a
                href={t.contact.phoneHref}
                className="link-action inline-flex items-center gap-2.5 min-h-11 text-body"
              >
                <Phone size={20} aria-hidden="true" />
                {t.contact.phone}
              </a>
              {picker && (
                <a
                  href="#operacijos"
                  className="link-action inline-flex items-center gap-2 min-h-11 text-body"
                >
                  Rasti savo temą
                  <ArrowDown size={16} aria-hidden="true" />
                </a>
              )}
            </div>
            {note}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Phrases with bold opening words next to a round procedure photo ("Kaip vertiname", "Kaip vyksta vizitas"). */
export function Phrases({ items, photo }: { items: { lead: string; text: string }[]; photo: ProcedurePhoto }) {
  return (
    <div className="grid gap-10 desk:grid-cols-[7fr_5fr] desk:gap-18 desk:items-center">
      <div className="flex flex-col gap-4.5 max-w-[34ch] desk:max-w-none">
        {items.map((s) => (
          <p key={s.lead} className="text-h3-m desk:text-h3 font-medium leading-[1.15] tracking-[-0.02em]">
            {s.lead} <span className="font-normal text-graphite">{s.text}</span>
          </p>
        ))}
      </div>
      <div className="w-[80vw] max-w-[480px] justify-self-end aspect-square rounded-full overflow-hidden desk:w-full">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={1200}
          height={1200}
          sizes="(min-width: 821px) 480px, 80vw"
          className="size-full object-cover"
        />
      </div>
    </div>
  );
}

/** The arched procedure photo under a left-column heading (desktop only). */
export function ArchPhoto({ photo }: { photo: ProcedurePhoto }) {
  return (
    <div className="hidden desk:block mt-12 w-full max-w-[440px] aspect-[11/13] rounded-t-full overflow-hidden">
      <Image
        src={photo.src}
        alt={photo.alt}
        width={1200}
        height={1200}
        sizes="440px"
        className="size-full object-cover"
      />
    </div>
  );
}

/** A long block folded into one row (Piotr, 25.12.2026): the row is the section's heading, a press opens the rest.
 *  <details> works without script, and the folded text stays in the HTML for search. */
function Disclosure({ id, title, icon, band, children }: { id: string; title: string; icon?: ReactNode; band: "bg-paper" | "bg-ground"; children: ReactNode }) {
  return (
    <details className={`group rounded-[24px] ${band} px-6 desk:px-8`}>
      <summary className="flex items-center justify-between gap-4 min-h-16 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          {icon}
          <h2 id={id} className="text-body desk:text-lead font-medium">
            {title}
          </h2>
        </span>
        <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pt-3 pb-8">{children}</div>
    </details>
  );
}

/** Red flags on the problem pages: one row, the signs and where to go open under it. */
export function UrgentSection({ id, title, note, items }: { id: string; title: string; note: string; items: string[] }) {
  return (
    <section aria-labelledby={id} className="bg-ground-hover py-8 desk:py-10">
      <div className="wrap">
        <Disclosure id={id} title={title} band="bg-paper" icon={<TriangleAlert size={20} aria-hidden="true" className="shrink-0" />}>
          {note && <p className={`mb-6 ${prose}`}>{note}</p>}
          <Dots items={items} dark />
        </Disclosure>
      </div>
    </section>
  );
}

/** "When it does not fit" on the service pages: dark dots on the darker ground. */
export function WarningSection({ id, title, note, items, card = false }: {
  id: string;
  title: string;
  note: string;
  items: string[];
  /** A paper card on the same ground as the section above it (unified service pages). */
  card?: boolean;
}) {
  if (card) {
    return (
      <section aria-labelledby={id} className="bg-ground pb-section md:pb-section-md">
        <div className="wrap">
          <div className="rounded-[24px] desk:rounded-[28px] bg-paper px-6 py-8 desk:p-12 grid gap-7 desk:grid-cols-[5fr_7fr] desk:gap-14">
            <div>
              <h2 id={id} className="flex items-start gap-3 text-h3-m desk:text-h3 text-balance">
                <TriangleAlert size={24} aria-hidden="true" className="mt-0.5 desk:mt-1.5 shrink-0" />
                {title}
              </h2>
              <p className="mt-4 text-body max-w-[500px]">{note}</p>
            </div>
            <Dots items={items} dark />
          </div>
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby={id} className="bg-ground-hover py-16 desk:py-24">
      <div className={`wrap ${twoCols}`}>
        <div>
          <h2 id={id} className="text-h3-m desk:text-h3 text-balance">
            {title}
          </h2>
          {note && <p className="mt-4 text-small text-graphite max-w-[36ch]">{note}</p>}
        </div>
        <Dots items={items} dark />
      </div>
    </section>
  );
}

/** Who works with it: graphite block with arched photos. */
export function TeamSection({
  id,
  title,
  specialists,
  note,
  catalogLink = false,
  scope,
  lead,
}: {
  /** #specialistai on the service pages: «Rinktis laiką» in the header leads down to it. */
  id?: string;
  title: string;
  specialists: SpecialistSlug[];
  note?: string;
  /** "Pasirinkti kineziterapeutą" → /specialistai under the photos (service pages). */
  catalogLink?: boolean;
  /** «Rinktis laiką» under each specialist opens the booking panel with that person and this page's visits. */
  scope: BookingScope;
  /** Paragraphs under the title, as on the home page; the specialists then show their short line, not the role. */
  lead?: string[];
}) {
  return (
    <section id={id} aria-labelledby="komanda-h" className="bg-graphite text-white section-y [--focus-ring:var(--color-mint)]">
      <div className="wrap">
        <div className="mb-10 desk:mb-14">
          <h2 id="komanda-h" className={`${h2} text-mint`}>
            {title}
          </h2>
          {lead && (
            <div className="mt-4 flex flex-col gap-3 max-w-[52ch] text-lead-m desk:text-lead text-on-dark">
              {lead.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-4 md:gap-6">
          {specialists.map((slug) => {
            const p = getSpecialistBySlug(slug);
            if (!p) return null;
            return (
              <li key={slug}>
                <Link href={`/specialistai/${slug}`} className="group flex flex-col gap-1.5 no-underline">
                  <Image
                    src={specialistPhoto(slug)}
                    alt=""
                    width={640}
                    height={800}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="w-full aspect-[5/6] object-cover object-top rounded-t-full mb-3"
                  />
                  <span className="text-body md:text-lead font-medium group-hover:underline group-hover:decoration-mint group-hover:decoration-2 group-hover:underline-offset-[5px]">
                    {SPECIALIST_NAMES[slug]}
                  </span>
                  <span className="text-small text-on-dark">
                    {lead ? p.tagline : p.role}
                  </span>
                </Link>
                <BookingLink
                  scope={{ ...scope, specialist: slug }}
                  className="link-action mt-1 inline-flex items-center min-h-11 text-small"
                />
              </li>
            );
          })}
        </ul>
        {note && <p className="mt-10 max-w-[62ch] text-on-dark">{note}</p>}
        {catalogLink && (
          <Link href="/specialistai" className="link-action mt-6 inline-flex items-center min-h-11 text-body">
            Pasirinkti kineziterapeutą
          </Link>
        )}
      </div>
    </section>
  );
}

/** Questions: <details> works without script and stays in the HTML for search. */
export function FaqSection({
  faq,
  title = "Dažniausi klausimai",
  band = "bg-paper",
}: {
  faq: readonly { q: string; a: string | string[] }[];
  title?: string;
  /** Background of the band: bg-paper (default) or bg-ground where the band above is paper. */
  band?: "bg-paper" | "bg-ground";
}) {
  return (
    <section aria-labelledby="duk-h" className={`${band} section-y`}>
      <div className={`wrap ${twoCols}`}>
        <h2 id="duk-h" className={h2}>
          {title}
        </h2>
        <div className="flex flex-col gap-2">
          {faq.map((f) => (
            <details key={f.q} className={`group rounded-[24px] ${band === "bg-paper" ? "bg-ground" : "bg-paper"} px-6 desk:px-8 open:pb-6`}>
              <summary className="flex items-center justify-between gap-4 min-h-16 py-3 text-body desk:text-lead font-medium cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              {[f.a].flat().map((p) => (
                <p key={p} className={`${prose} [p+&]:mt-4`}>
                  {p}
                </p>
              ))}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Reviews: only when at least two match the page's tag. */
export function ReviewsSection({
  reviews,
  band = "bg-ground",
  badge,
}: {
  reviews: Review[];
  band?: "bg-paper" | "bg-ground";
  /** The rating with its stars (unified service pages) instead of the plain link to the Google listing. */
  badge?: ReactNode;
}) {
  if (reviews.length < 2) return null;
  return (
    <section id="atsiliepimai" aria-labelledby="atsiliepimai-h" className={`${band} section-y`}>
      <div className="wrap grid gap-10 desk:grid-cols-[4fr_8fr] desk:gap-[72px] desk:items-start">
        <div>
          <h2 id="atsiliepimai-h" className={h2}>
            Atsiliepimai
          </h2>
          {badge ?? (
            <a href={GOOGLE_REVIEWS.url} target="_blank" rel="noopener noreferrer" className="link-action mt-5 inline-flex items-center min-h-11 text-small">
              <ReviewsCount lang="lt" quoted={false} />, <RatingValue lang="lt" />
            </a>
          )}
        </div>
        <div className="flex flex-col gap-12">
          {/* As on the home page: the first sentences verbatim, author, then who it is about. */}
          {reviews.slice(0, 2).map((r) => {
            const about = r.specialists[0] ? getSpecialistBySlug(r.specialists[0]) : undefined;
            return (
              <figure key={r.id} className="m-0">
                <blockquote lang={r.lang} className="m-0 text-lead-m desk:text-lead leading-[1.45] max-w-[46ch]">
                  <p>{firstSentences(r.text, 3)}</p>
                </blockquote>
                <figcaption className="mt-3.5 flex flex-wrap items-center gap-x-2 text-small text-graphite">
                  <span className="font-medium text-ink">{r.author}</span>
                  {about && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        apie
                        <Link
                          href={`/specialistai/${about.slug}`}
                          className="inline-flex items-center gap-2 min-h-11 underline underline-offset-[3px] hover:text-ink"
                        >
                          <Image
                            src={specialistPhoto(r.specialists[0])}
                            alt=""
                            width={28}
                            height={28}
                            className="size-7 rounded-full object-cover object-[50%_18%]"
                          />
                          {about.nameAccusative ?? about.name.split(" ")[0]}
                        </Link>
                      </span>
                    </>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Sources folded into one row (DOI, or the page link when there is none), the reviewer (only once a specialist has approved the text), related pages. */
export function SourcesSection({
  sources,
  reviewed,
  related = [],
  neighbours = [],
  licence = false,
}: {
  sources: Source[];
  reviewed: { by: SpecialistSlug; date: string } | null;
  /** The reviewer with a portrait and the licence number (unified service pages). */
  licence?: boolean;
  related?: { href: string; label: string }[];
  /** Other pages of the same section (problem pages only). */
  neighbours?: { href: string; label: string }[];
}) {
  const reviewer = reviewed ? getSpecialistBySlug(reviewed.by) : undefined;
  return (
    // On a unified page the questions stand right above on the same background: their own bottom padding is the gap.
    <section aria-labelledby="saltiniai-h" className={`bg-paper pb-16 desk:pb-20 ${licence ? "" : "pt-16 desk:pt-20"}`}>
      <div className="wrap">
        <Disclosure id="saltiniai-h" title="Šaltiniai" band="bg-ground">
          <ol className="flex flex-col gap-3 max-w-[760px] text-small list-decimal pl-5 marker:text-graphite">
            {sources.map((s) => (
              <li key={sourceHref(s)}>
                {s.authors} {s.title}
                {s.journal ? (
                  <>
                    {/[.?!]$/.test(s.title) ? "" : "."}{" "}
                    <i>{s.journal}</i>
                    {s.year ? `, ${s.year}` : ""}.
                  </>
                ) : (
                  <>
                    {s.year ? `, ${s.year}` : ""}
                    {/[.?!]$/.test(s.year ? "" : s.title) ? "" : "."}
                  </>
                )}{" "}
                <a
                  href={sourceHref(s)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`link-action ${s.doi ? "break-all" : "whitespace-nowrap"}`}
                >
                  {s.doi ? `doi:${s.doi}` : new URL(sourceHref(s)).hostname.replace(/^www\./, "")}
                </a>
              </li>
            ))}
          </ol>
        </Disclosure>
        {licence && reviewer && reviewed && (
          <div className="mt-6 flex items-center gap-4">
            <Image
              src={specialistPhoto(reviewed.by)}
              alt=""
              width={64}
              height={64}
              className="size-16 shrink-0 rounded-full object-cover object-[50%_18%]"
            />
            <p className="text-small text-graphite max-w-[640px] text-pretty">
              Medicininį turinį peržiūrėjo{" "}
              <Link href={`/specialistai/${reviewer.slug}`} className="link-action text-ink">
                {reviewer.name}
              </Link>
              , {reviewer.role.toLowerCase()} (licencija {reviewer.license}). Peržiūrėta <span className="whitespace-nowrap">{reviewed.date}</span>.
            </p>
          </div>
        )}
        {!licence && reviewer && reviewed && (
          <p className="mt-4 text-small text-graphite">
            Peržiūrėjo{" "}
            <Link href={`/specialistai/${reviewer.slug}`} className="link-action text-ink">
              {reviewer.name}
            </Link>
            , {reviewer.role.toLowerCase()}, {reviewed.date}
          </p>
        )}
        {(neighbours.length > 0 || related.length > 0) && (
          <div className="mt-10 flex flex-col gap-10">
            {neighbours.length > 0 && (
              <div>
                <h2 className="text-body font-medium">Kitos šio skyriaus temos</h2>
                <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-1">
                  {neighbours.map((r) => (
                    <li key={r.href}>
                      <Link href={r.href} className="link-action inline-flex items-center min-h-11 text-body">
                        {r.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <h2 className="text-body font-medium">Susiję puslapiai</h2>
                <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-1">
                  {related.map((r) => (
                    <li key={r.href}>
                      <Link href={r.href} className="link-action inline-flex items-center min-h-11 text-body">
                        {r.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
