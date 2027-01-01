import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServicePageContent from "@/components/ServicePageContent";
import { PageBookingProvider } from "@/components/booking/PageBooking";
import UnifiedServicePage from "@/components/service/UnifiedServicePage";
import { bookingForm, bookingScope, getServicePage, isUnified, servicePages } from "@/content/services";
import type { ServicePage } from "@/content/services/types";
import { serviceJsonLd } from "@/lib/service-schema";
import { pageMetadata } from "@/lib/seo";

// Service pages from src/content/services. A page with `unified` is one page for Google Ads and for search
// (UnifiedServicePage); the others keep the older look (ServicePageContent) until their data gets it.
export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) return {};
  return pageMetadata({ path: `/paslaugos/${page.slug}`, ...page.meta });
}

export default async function ServicePageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(page)).replace(/</g, "\\u003c") }}
      />
      <ServiceBody page={page} />
    </>
  );
}

function ServiceBody({ page }: { page: ServicePage }) {
  const unified = isUnified(page);
  const body = (
    <>
      <Header />
      <main>{unified ? <UnifiedServicePage page={page} /> : <ServicePageContent page={page} />}</main>
      <Footer />
    </>
  );
  return unified ? (
    <PageBookingProvider scope={bookingScope(page)} form={bookingForm(page)}>
      {body}
    </PageBookingProvider>
  ) : (
    body
  );
}
