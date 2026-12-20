"use client";

import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import type { PickerTopic, recoveryPicker } from "@/content/operation-picker";
import { useLanguage } from "@/contexts/LanguageContext";
import AreaList from "./AreaList";

type Props = { picker: typeof recoveryPicker; compact?: boolean };

export default function OperationPicker({ picker, compact = false }: Props) {
  const { lang, t } = useLanguage();
  const en = lang === "en";
  const call = en ? "Call" : "Skambinti";

  function topics(items: PickerTopic[], general = false) {
    return (
      <ul className={`py-2 ${compact ? general ? "px-4" : "pl-6 pr-4" : "px-4 desk:px-0"}`}>
        {items.map((topic) => {
          const article = "slug" in topic;
          const title = topic.title[lang];
          return (
            <li
              key={article ? topic.slug : topic.title.lt}
              className="flex items-center justify-between gap-3 text-body"
              data-topic={article ? topic.slug : "contact"}
              data-operation={article && topic.operation ? topic.slug : undefined}
            >
              {article ? (
                <Link
                  href={`/ka-gydome/${topic.slug}`}
                  prefetch={false}
                  hrefLang="lt"
                  title={en ? "Article in Lithuanian" : undefined}
                  className="flex w-full min-h-11 items-center justify-between gap-3 py-2 hover:text-focus"
                >
                  <span className="wrap-anywhere">{title}</span>
                  <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-graphite" />
                </Link>
              ) : (
                <>
                  <span className="wrap-anywhere py-2">{title}</span>
                  <a
                    href={t.contact.phoneHref}
                    aria-label={`${call}, ${title}, ${t.contact.phone}`}
                    className="link-action inline-flex shrink-0 items-center gap-2 min-h-11 text-small"
                  >
                    <Phone size={16} aria-hidden="true" />
                    {call}
                  </a>
                </>
              )}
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
        content: topics(items),
      }))}
      end={topics(picker.general, true)}
    />
  );
}
