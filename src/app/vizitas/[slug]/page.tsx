import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LandingPageContent from "@/components/LandingPageContent";
import { PageBookingProvider } from "@/components/booking/PageBooking";
import { getLandingPage, landingForm, landingPages, landingScope } from "@/content/landings";
import { pageMetadata } from "@/lib/seo";

// Landing pages for Google Ads (src/content/landings): noindex, follow, open to AdsBot, not in the menu or sitemap.
export const dynamicParams = false;

export function generateStaticParams() {
  return landingPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getLandingPage((await params).slug);
  if (!page) return {};
  return pageMetadata({ path: `/vizitas/${page.slug}`, ...page.meta, noindex: true });
}

export default async function LandingRoute({ params }: { params: Promise<{ slug: string }> }) {
  const page = getLandingPage((await params).slug);
  if (!page) notFound();
  return (
    <PageBookingProvider scope={landingScope(page)} form={landingForm(page)}>
      <Header />
      <main>
        <LandingPageContent page={page} />
      </main>
      <Footer />
    </PageBookingProvider>
  );
}
