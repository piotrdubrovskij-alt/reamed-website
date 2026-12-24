"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Section } from "@/content/sections";
import { TOPIC_NAMES_EN } from "@/content/topic-names-en";
import TopicRow from "./TopicRow";

type Props = {
  section: Section;
  /** Start with the section's own page: on the home page nothing else leads to it. */
  ownPage?: boolean;
  /** Show the section's main topics (`top`) and open the rest with a button. The rest stays in the HTML as links. */
  short?: boolean;
  columns?: boolean;
};

// What a section holds (src/content/sections.ts), as one list of rows: the home page, /ka-gydome and the section's page.
export default function SectionTopics({ section, ownPage = false, short = false, columns = false }: Props) {
  const { t } = useLanguage();
  const [all, setAll] = useState(false);
  const id = useId();

  const topics = section.topics.filter((x): x is { title: string; page: string } => Boolean(x.page));
  const main = short && section.top ? section.top.flatMap((page) => topics.find((x) => x.page === page) ?? []) : topics;
  const rows = [
    ...(ownPage && section.hasPage ? [{ page: section.slug, title: section.pageTitle ?? section.name.lt }] : []),
    ...main,
    ...topics.filter((x) => !main.includes(x)),
  ];
  const shown = rows.length - (topics.length - main.length);

  return (
    <div>
      <ul id={id} className={columns ? "grid gap-x-10 md:grid-cols-2" : undefined}>
        {rows.map(({ page, title }, i) => (
          <li key={title} hidden={i >= shown && !all}>
            <TopicRow slug={page} title={{ lt: title, en: TOPIC_NAMES_EN[page] ?? title }} />
          </li>
        ))}
      </ul>
      {shown < rows.length && (
        <button
          type="button"
          aria-expanded={all}
          aria-controls={id}
          onClick={() => setAll(!all)}
          className="flex min-h-12 items-center gap-2 py-2 text-left text-body font-medium text-focus cursor-pointer"
        >
          {all ? t.areas.less : `${t.areas.all} (${rows.length})`}
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 transition-transform motion-reduce:transition-none ${all ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
}
