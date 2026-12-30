"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { getSpecialistBySlug } from "@/lib/specialists";
import { priceGroups, specialistVisit } from "@/data/prices";
import { Service } from "@/components/prices/PriceLines";
import { FaqSection } from "@/components/g/PageBlocks";
import { FAQ, faqTitle } from "@/content/faq/practical";
import { SERVICE_LINK_NAMES, type LinkedService } from "@/lib/specialist-services";

// Price lines whose name links to their service page. Only kineziterapija has its own line;
// the other services are linked below the notes, without a price of their own.
const PRICE_LINKS: Partial<Record<string, LinkedService>> = { kineziterapija: "kineziterapija" };
const MORE_SERVICES: LinkedService[] = ["manualine-terapija", "sporto-reabilitacija", "pooperacine-reabilitacija"];

const content = {
  lt: {
    title: "Kainos",
    lead: "Pirmasis vizitas mūsų klinikoje visada prasideda nuo konsultacijos.",
    book: "Registruotis vizitui",
    about: "Apie Piotrą",
    notesTitle: "Paketai ir apmokėjimas",
    moreTitle: "Plačiau apie paslaugas",
    notes: [
      // Package and cancellation terms: decision of 04–05.11.2026, updated to the patient document
      // redakcija 2026-11-22 (Piotr 2026-11-21; klinika-system docs/DECISIONS.md).
      {
        title: "Galiojimas",
        text: "5 vizitų paketas galioja 45 dienas, 10 vizitų paketas – 90 dienų nuo pirkimo dienos. Paketas vardinis, skirtas vienai paslaugai, bet ne konkrečiam specialistui. Paketai įsigyjami klinikoje.",
      },
      {
        title: "Pasibaigus galiojimui",
        text: "Paketas pratęsiamas, kai vizitą atšaukia klinika arba nėra laisvų laikų, o susirgus – vieną kartą iki 14 dienų. Pasibaigus galiojimui ar nutraukus paketą, įvykę vizitai perskaičiuojami pagal vienkartinio vizito kainą, galiojusią pirkimo dieną (ne daugiau, nei sumokėjote už paketą), o likutis lieka jūsų sąskaitoje ir gali būti naudojamas bet kurioms ReaMed paslaugoms pagal tos dienos kainas. Paprašius likutį grąžiname, išskyrus dovanų kuponu apmokėtą dalį.",
      },
      {
        title: "Atšaukimas ir perkėlimas",
        text: "Vizitą nemokamai pakeisti ar atšaukti galima, kol iki jo liko ne mažiau kaip 12 valandų. Vėliau perkelti galima tik per administraciją, mokestis 20 € (susirgus ir pateikus gydytojo pažymą – nemokamai); perkeltas vizitas turi įvykti per 30 dienų. Vėlesnis atšaukimas ar neatvykimas prilygsta įvykusiam vizitui: iš paketo jis nurašomas, už vienkartinį vizitą pinigai negrąžinami.",
      },
      {
        title: "Apmokėjimas ir draudimas",
        text: "ReaMed yra privati klinika: visos paslaugos mokamos, gydytojo siuntimo nereikia, su ligonių kasomis nedirbame. Mokėti galima grynaisiais, banko kortele, pavedimu, internetu per „Paysera“ arba ReaMed dovanų kuponu. Jei turite sveikatos draudimą, po vizito išrašome sąskaitą faktūrą, kurią pateikiate savo draudimo bendrovei; draudikas gali prašyti gydytojo siuntimo, todėl sąlygas verta pasitikrinti iš anksto.",
      },
    ],
  },
  en: {
    title: "Prices",
    lead: "Our first visit always starts with a consultation.",
    book: "Book a visit",
    about: "About Piotr",
    notesTitle: "Packages and payment",
    moreTitle: "More about our services",
    notes: [
      {
        title: "Validity",
        text: "A 5-visit package is valid for 45 days and a 10-visit package for 90 days from the date of purchase. A package is personal and tied to one service, not to a particular specialist. Packages are bought at the clinic.",
      },
      {
        title: "After expiry",
        text: "A package is extended when the clinic cancels a visit or there are no free times, and once by up to 14 days if you are ill. When it expires or you end it, visits already used are recalculated at the single-visit price valid on the date of purchase (never more than you paid for the package), and the remainder stays on your account for any ReaMed service at that day's prices. On request we refund the remainder, except any part paid with a gift voucher.",
      },
      {
        title: "Cancelling and rescheduling",
        text: "You can change or cancel a visit free of charge up to 12 hours before it. Later, rescheduling is possible only through the administration and costs €20 (free if you are ill and bring a doctor's certificate); the rescheduled visit must take place within 30 days. A later cancellation or a no-show counts as a visit that took place: it is deducted from the package, and a single visit is not refunded.",
      },
      {
        title: "Payment and insurance",
        text: "ReaMed is a private clinic: all services are paid, no doctor's referral is needed, and we do not work with the state health insurance fund. You can pay in cash, by bank card, by bank transfer, online through Paysera or with a ReaMed gift voucher. If you have health insurance, after the visit we issue an invoice that you submit to your insurance company; the insurer may ask for a doctor's referral, so check its terms in advance.",
      },
    ],
  },
} as const;

const groupTitle = "text-lead desk:text-h3-m font-medium tracking-[-0.01em] leading-[1.2]";
const rule = "border-b-2 border-dashed border-rule";

// The price list as a till receipt (mockup G, docs/design/redesign-g/kainos.html).
// Desktop: intro, Piotr and the notes on the left, the receipt across all three rows on the right.
export default function KainosContent() {
  const { lang } = useLanguage();
  const c = content[lang];
  const piotr = getSpecialistBySlug(specialistVisit.slug);

  return (
    // overflow-x: clip keeps the full-bleed band from adding a horizontal scroll.
    // 68.8125rem = 1101px; in rem so Tailwind sorts it after `desk:` (a px value would lose).
    <>
      <div className="overflow-x-clip pb-26 desk:pb-42 tabular-nums">
        <div className="wrap flex flex-col desk:grid desk:grid-cols-[minmax(0,1fr)_560px] desk:grid-rows-[auto_auto_1fr] desk:gap-x-14 min-[68.8125rem]:grid-cols-[minmax(0,1fr)_640px] min-[68.8125rem]:gap-x-24">
          {/* Graphite band: the intro cell stretched past both screen edges. */}
          <div className="relative z-0 pt-12 pb-26 text-center text-white desk:col-start-1 desk:row-start-1 desk:pt-24 desk:pb-30 desk:text-left [--focus-ring:var(--color-mint)] before:absolute before:inset-y-0 before:-inset-x-[100vmax] before:-z-10 before:bg-graphite">
            <h1 id="kainos-h" className="text-h1-m desk:text-display text-balance text-mint">
              {c.title}
            </h1>
            <p className="mt-5 mx-auto max-w-[28ch] text-lead-m desk:mt-7 desk:mx-0 desk:text-lead-l">{c.lead}</p>
            <Link href="/rezervacija" className="btn btn-mint mt-7 desk:mt-10">
              {c.book}
            </Link>
          </div>

          <article
            aria-labelledby="kainos-h"
            className="receipt-edges relative z-10 -mt-16 bg-white px-5 pt-12 pb-10 desk:col-start-2 desk:row-start-1 desk:row-span-3 desk:self-start desk:mt-24 desk:px-14 desk:pt-15 desk:pb-14"
          >
            <div className={`pb-9 ${rule}`}>
              <Image
                src="/brand/reamed-wordmark-graphite.svg"
                alt="ReaMed"
                width={132}
                height={27}
                className="mx-auto w-[112px] desk:w-[132px] h-auto"
              />
            </div>

            {priceGroups.map((group, i) => (
              <section
                key={group.id}
                aria-labelledby={`price-${group.id}`}
                className={`pt-7.5 desk:pt-9 ${i < priceGroups.length - 1 ? `pb-8.5 desk:pb-10 ${rule}` : "pb-2"}`}
              >
                <h2 id={`price-${group.id}`} className={groupTitle}>
                  {group.title[lang]}
                </h2>
                <ul className="mt-5.5 flex flex-col gap-6.5">
                  {group.services.map((service) => (
                    <li key={service.name.lt}>
                      <Service
                        service={service}
                        lang={lang}
                        href={service.id && PRICE_LINKS[service.id] ? `/paslaugos/${PRICE_LINKS[service.id]}` : undefined}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <Link href="/rezervacija" className="btn btn-dark mt-8 flex w-full">
              {c.book}
            </Link>
          </article>

          {/* Piotr's own slip: mint-light, the same edges; on desktop it climbs 56px onto the band. */}
          <section
            aria-labelledby="price-piotr"
            className="receipt-edges relative z-10 mt-10 bg-mint-light px-5 pt-10 pb-8.5 desk:col-start-1 desk:row-start-2 desk:self-start desk:max-w-[480px] desk:-mt-14 desk:px-10 desk:pt-11 desk:pb-10"
          >
            <div className="flex items-center gap-4">
              {piotr?.photo && (
                <Image
                  src={piotr.photo}
                  alt=""
                  width={64}
                  height={64}
                  className="size-14 desk:size-16 shrink-0 rounded-full object-cover object-[50%_16%]"
                />
              )}
              <div>
                <h2 id="price-piotr" className={groupTitle}>
                  {piotr?.name}
                </h2>
                <p className="mt-0.5 text-small">{lang === "en" ? piotr?.roleEn : piotr?.role}</p>
              </div>
            </div>
            <div className="mt-7">
              <Service service={specialistVisit.consultation} lang={lang} onMint />
            </div>
            <div className="mt-5">
              <Service service={specialistVisit.service} lang={lang} onMint />
            </div>
            <Link
              href={`/specialistai/${specialistVisit.slug}`}
              className="link-action decoration-ink inline-flex items-center min-h-11 mt-2 text-small"
            >
              {c.about}
            </Link>
          </section>

          <section
            aria-labelledby="price-notes"
            className="pt-14 flex flex-col gap-7 desk:col-start-1 desk:row-start-3 desk:pt-16 desk:gap-9 desk:max-w-[440px]"
          >
            <h2 id="price-notes" className="text-h3">
              {c.notesTitle}
            </h2>
            {c.notes.map((note) => (
              <div key={note.title}>
                <h3 className="text-body font-medium leading-[1.4]">{note.title}</h3>
                <p className="mt-1.5 text-body">{note.text}</p>
              </div>
            ))}
          </section>

          <section aria-labelledby="price-more" className="pt-12 desk:col-start-1 desk:row-start-4 desk:pt-14 desk:max-w-[440px]">
            <h2 id="price-more" className="text-h3">
              {c.moreTitle}
            </h2>
            <ul className="mt-3 flex flex-col">
              {MORE_SERVICES.map((s) => (
                <li key={s}>
                  <Link href={`/paslaugos/${s}`} className="link-action inline-flex items-center min-h-11 text-body">
                    {SERVICE_LINK_NAMES[s][lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      {/* Insurance, ligonių kasos and the first visit as questions (Piotr 06.12.2026), read by Google Maps' "Ask". */}
      <FaqSection faq={FAQ.kainos.map((f) => f[lang])} title={faqTitle[lang]} />
    </>
  );
}
