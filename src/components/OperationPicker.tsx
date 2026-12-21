"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PickerTopic, recoveryPicker } from "@/content/operation-picker";
import { useLanguage } from "@/contexts/LanguageContext";
import AreaList from "./AreaList";

type Props = { picker: typeof recoveryPicker; compact?: boolean };

export default function OperationPicker({ picker, compact = false }: Props) {
  const { lang } = useLanguage();
  const en = lang === "en";

  function topics(items: PickerTopic[], general = false) {
    return (
      <ul className={`py-2 ${compact ? general ? "px-4" : "pl-6 pr-4" : "px-4 desk:px-0"}`}>
        {items.map(({ slug, title, operation }) => (
          <li key={slug} data-topic={slug} data-operation={operation ? slug : undefined}>
            <Link
              href={`/ka-gydome/${slug}`}
              prefetch={false}
              hrefLang="lt"
              title={en ? "Article in Lithuanian" : undefined}
              className="flex w-full min-h-11 items-center justify-between gap-3 py-2 text-body hover:text-focus"
            >
              <span className="wrap-anywhere">{title[lang]}</span>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-graphite" />
            </Link>
          </li>
        ))}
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
