"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Phone } from "lucide-react";
import type { PickerTopic, recoveryPicker } from "@/content/operation-picker";
import { useLanguage } from "@/contexts/LanguageContext";
import AreaList from "./AreaList";
import { BookingLink } from "./booking/BookingPanel";

type Props = { picker: typeof recoveryPicker; compact?: boolean };

export default function OperationPicker({ picker, compact = false }: Props) {
  const { lang, t } = useLanguage();
  const en = lang === "en";
  const [active, setActive] = useState<string | null>(null);

  function topics(items: PickerTopic[], group: string) {
    return (
      <ul className={`py-2 ${compact ? group === "bendra" ? "px-4" : "pl-6 pr-4" : "px-4 desk:px-0"}`}>
        {items.map((topic, i) => {
          const id = `tema-${group}-${i}`;
          const selected = id === active;
          const article = "slug" in topic;
          const title = topic.title[lang];
          return (
            <li
              key={id}
              className="scroll-mt-2"
              data-topic={article ? topic.slug : "contact"}
              data-operation={article && topic.operation ? topic.slug : undefined}
            >
              <button
                type="button"
                aria-expanded={selected}
                aria-controls={id}
                onClick={(event) => {
                  const button = event.currentTarget;
                  setActive(selected ? null : id);
                  if (!selected) requestAnimationFrame(() => button.parentElement?.scrollIntoView({ block: "nearest", behavior: "instant" }));
                }}
                className={`flex w-full min-h-11 items-center justify-between gap-3 py-2 text-body text-left cursor-pointer hover:text-focus ${selected ? "font-medium" : ""}`}
              >
                <span>{title}</span>
                <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-graphite ${selected ? "rotate-180" : ""}`} />
              </button>
              <div id={id} hidden={!selected}>
                {article ? (
                  <div className="flex flex-wrap items-center gap-x-6 pb-3">
                    {selected && (
                      <BookingLink
                        scope={{ team: topic.team, service: topic.operation ? "pooperacine-reabilitacija" : "kineziterapija", nearest: true }}
                        context={title}
                      />
                    )}
                    <Link href={`/ka-gydome/${topic.slug}`} prefetch={false} className="link-action inline-flex items-center min-h-11 text-small">
                      {en ? "Read in Lithuanian" : "Plačiau"}<span className="sr-only">: {title}</span>
                    </Link>
                  </div>
                ) : (
                  <div className="pb-3 text-small">
                    <a href={t.contact.phoneHref} className="link-action inline-flex flex-wrap items-center gap-x-2 py-2 min-h-11">
                      <Phone size={16} aria-hidden="true" />
                      {en ? "Ask about a visit" : "Pasitikslinti dėl vizito"}
                      <span className="whitespace-nowrap">{t.contact.phone}</span>
                      <span className="sr-only">, {title}</span>
                    </a>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <AreaList
      id="operacijos"
      title={compact ? undefined : en ? "Choose a body area" : "Pasirinkite kūno sritį"}
      rows={picker.areas.map(({ label, topics: items }, i) => ({
        key: String(i),
        label: label[lang],
        content: topics(items, String(i)),
      }))}
      onChange={() => setActive(null)}
      end={topics(picker.general, "bendra")}
    />
  );
}
