"use client";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { BookingProvider, BookingResume } from "@/components/booking/BookingPanel";
import ConsentBanner from "@/components/ConsentBanner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <BookingProvider>
        {children}
        {/* One dock at the bottom: the unfinished booking above the cookie question, never one over the other. */}
        <div data-dock className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-2 p-3 desk:p-6 pointer-events-none">
          <BookingResume />
          <ConsentBanner />
        </div>
      </BookingProvider>
    </LanguageProvider>
  );
}
