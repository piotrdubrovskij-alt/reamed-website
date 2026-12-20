"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AreaList from "@/components/AreaList";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionTopics from "@/components/SectionTopics";
import { SECTIONS, type Section } from "@/content/sections";

// The first section also takes fractures, which its short name in the plan's table does not say.
function areaLabel(area: Section, lang: "lt" | "en") {
  return area.slug === "atsistatymas-po-operaciju"
    ? lang === "lt" ? "Po operacijų ir lūžių" : "After surgery and fractures"
    : area.name[lang];
}

function AreaActions() {
  const { t } = useLanguage();
  return (
    <div>
      <Link href="/rezervacija" className="btn btn-dark text-body">
        {t.areas.register}
      </Link>
    </div>
  );
}

// The section's own page: the first thing after the text, a full-width mint row with an arrow.
function AreaPageLink({ area }: { area: Section }) {
  const { lang, t } = useLanguage();
  if (!area.hasPage) return null;
  return (
    <Link
      href={`/ka-gydome/${area.slug}`}
      className="flex items-center justify-between gap-4 min-h-13 rounded-[20px] bg-mint-light px-5 py-3 text-body font-medium text-ink transition-colors duration-200 hover:bg-mint"
    >
      <span>{lang === "lt" && area.pageTitle ? area.pageTitle : t.areas.more}</span>
      <ArrowRight size={20} aria-hidden="true" className="shrink-0" />
    </Link>
  );
}

function AreaBody({ area }: { area: Section }) {
  const { lang } = useLanguage();
  return (
    <>
      <p className="max-w-[46ch]">{area.text[lang]}</p>
      <AreaPageLink area={area} />
      {lang === "lt" && <SectionTopics topics={area.topics} />}
    </>
  );
}

export default function AreasSection({ children }: { children: ReactNode }) {
  const { lang, t } = useLanguage();
  return (
    <section id="ka-gydome" aria-labelledby="area-h" className="bg-paper section-y">
      <AreaList
        id="area"
        title={t.areas.title}
        rows={SECTIONS.map((area) => ({
          key: area.slug,
          label: areaLabel(area, lang),
          content: area.slug === "atsistatymas-po-operaciju" ? (
            <div className="py-2 desk:py-0">{children}</div>
          ) : (
            <div className="flex flex-col gap-5 px-6 py-4 desk:p-0 desk:gap-6">
              <AreaBody area={area} />
              <AreaActions />
            </div>
          ),
        }))}
      />
    </section>
  );
}
