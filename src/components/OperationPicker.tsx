"use client";

import type { PickerTopic, recoveryPicker } from "@/content/operation-picker";
import { useLanguage } from "@/contexts/LanguageContext";
import AreaList from "./AreaList";
import TopicRow from "./TopicRow";

type Props = { picker: typeof recoveryPicker; compact?: boolean };

export default function OperationPicker({ picker, compact = false }: Props) {
  const { lang } = useLanguage();
  const en = lang === "en";

  function topics(items: PickerTopic[], general = false) {
    return (
      <ul className={`py-2 ${compact ? general ? "px-4" : "pl-6 pr-4" : "px-4 desk:px-0"}`}>
        {items.map(({ slug, title, operation }) => (
          <li key={slug} data-topic={slug} data-operation={operation ? slug : undefined}>
            <TopicRow slug={slug} title={title} />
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
