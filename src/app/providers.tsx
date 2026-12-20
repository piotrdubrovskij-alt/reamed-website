"use client";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { BookingProvider } from "@/components/booking/BookingPanel";
import ConsentBanner from "@/components/ConsentBanner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <BookingProvider>
        {children}
        <ConsentBanner />
      </BookingProvider>
    </LanguageProvider>
  );
}
