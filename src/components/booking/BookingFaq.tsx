"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { FaqSection } from "@/components/g/PageBlocks";
import { FAQ, faqTitle } from "@/content/faq/practical";

// Under the booking form: what the first visit is (Piotr 06.12.2026), the same answer as on /kainos.
export default function BookingFaq() {
  const { lang } = useLanguage();
  return <FaqSection faq={FAQ.rezervacija.map((f) => f[lang])} title={faqTitle[lang]} />;
}
