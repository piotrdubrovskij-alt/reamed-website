"use client";

import type { ReactNode } from "react";
import Link from "next/link";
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

// Every area opens the same way: a short list of topics, no text, no second link and no booking button
// (Piotr 24.12.2026). One booking line stands under the whole block.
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
            <div className="px-6 py-3 desk:p-0">
              <SectionTopics section={area} ownPage short />
            </div>
          ),
        }))}
      />
      <p className="wrap mt-8 desk:mt-10 text-body">
        {t.areas.unsure}{" "}
        <Link href="/rezervacija" className="link-action font-medium">
          {t.areas.register}
        </Link>
      </p>
    </section>
  );
}
