"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/** One topic of «Ką gydome»: the same row with an arrow in every section and in the operation picker. */
export default function TopicRow({ slug, title }: { slug: string; title: { lt: string; en: string } }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  return (
    <Link
      href={`/ka-gydome/${slug}`}
      prefetch={false}
      hrefLang="lt"
      title={en ? "Article in Lithuanian" : undefined}
      className="flex h-full w-full min-h-12 items-center justify-between gap-3 border-b border-rule py-2 text-body hover:text-focus"
    >
      <span className="wrap-anywhere">{title[lang]}</span>
      <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-graphite" />
    </Link>
  );
}
