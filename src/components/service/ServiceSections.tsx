import Link from "next/link";
import LinkedText from "@/components/g/LinkedText";
import { WarningSection, dot, h2, prose, twoCols } from "@/components/g/PageBlocks";
import { Service } from "@/components/prices/PriceLines";
import { getConditionPage } from "@/content/conditions";
import type { ConditionPage } from "@/content/conditions/types";
import type { ServicePage } from "@/content/services/types";
import { getPricedService } from "@/data/prices";

// The clinical part of a service page, the same on the unified page and on the older one (ServicePageContent): what the
// treatment is, methods and time, price, when it does not fit, links to the problem pages. Server components, Lithuanian
// only for now.

type Band = "bg-paper" | "bg-ground";

/** What it is: the page's own paragraphs. */
export function About({ page }: { page: ServicePage }) {
  const { title, paragraphs, list } = page.about;
  return (
    <div className={`wrap ${twoCols}`}>
      <h2 id="kas-tai-h" className={h2}>
        {title ?? "Kas tai yra"}
      </h2>
      <div className={`flex flex-col gap-5 ${prose}`}>
        {page.hero.firstVisit && <p>{page.hero.lead}</p>}
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {list && (
          <>
            <p>{list.intro}</p>
            <ul className="flex flex-col gap-2.5 pl-1">
              {list.items.map((item) => (
                <li key={item} className={`${dot} before:bg-mint`}>
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/** Methods and time. */
export function MethodsSection({ page, band }: { page: ServicePage; band: Band }) {
  const { intro, items, paragraphs, example } = page.methods;
  return (
    <section aria-labelledby="taikome-h" className={`${band} section-y`}>
      <div className={`wrap ${twoCols}`}>
        <h2 id="taikome-h" className={h2}>
          Ką taikome ir kiek tai trunka
        </h2>
        <div className={`flex flex-col gap-6 ${prose}`}>
          {intro && <p>{intro}</p>}
          <ul className="flex flex-col gap-5">
            {items.map((item) => (
              <li key={item.title} className={`${dot} before:bg-mint`}>
                <span>
                  <b className="font-medium">{item.title}</b> {item.text}
                </span>
              </li>
            ))}
          </ul>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {example && (
            <div className={`mt-2 rounded-[24px] ${band === "bg-paper" ? "bg-ground" : "bg-paper"} px-6 py-6 desk:px-8 desk:py-7`}>
              <h3 className="text-body desk:text-lead font-medium">{example.q}</h3>
              <p className="mt-3">
                <LinkedText text={example.text} />
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Price: the same lines and numbers as /kainos (src/data/prices.ts). */
export function PriceSection({ page, band }: { page: ServicePage; band: Band }) {
  const prices = page.price.lines.map(getPricedService);
  return (
    <section aria-labelledby="kaina-h" className={`${band} section-y`}>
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
  );
}

/** When it does not fit. */
export function LimitsSection({ page, card }: { page: ServicePage; card?: boolean }) {
  const { title, note, items } = page.limits;
  return (
    <WarningSection
      id="netinka-h"
      card={card}
      title={title ?? "Kada šis gydymas netinka?"}
      note={note ?? "Tokiais atvejais pirmiausia reikia gydytojo. Jei abejojate, paskambinkite: patarsime, kur kreiptis."}
      items={items}
    />
  );
}

/** A heading and a row of links under it; nothing when there are none. */
export function LinkRow({ title, as: Heading = "h3", links }: { title: string; as?: "h2" | "h3"; links: { href: string; label: string }[] }) {
  if (!links.length) return null;
  return (
    <div>
      <Heading className="text-body font-medium">{title}</Heading>
      <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="link-action inline-flex items-center min-h-11 text-body">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** «Plačiau apie būkles»: the problem pages named in `helps.pages`, without those the page already links to. */
export function conditionLinks(page: ServicePage, linked: Set<string>, label = (c: ConditionPage) => c.navTitle) {
  return page.helps.pages.flatMap((slug) => {
    const href = `/ka-gydome/${slug}`;
    const condition = linked.has(href) ? undefined : getConditionPage(slug);
    return condition ? [{ href, label: label(condition) }] : [];
  });
}
