import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingHeading from "@/components/booking/BookingHeading";
import { PageBookingProvider } from "@/components/booking/PageBooking";
import PageBookingForm from "@/components/booking/PageBookingForm";
import { Card, CardTitle } from "@/components/booking/ui";
import { SPECIALIST_NAMES } from "@/components/reviews/format";
import { getLandingPage, landingForm, landingPages, landingScope } from "@/content/landings";
import { pageMetadata } from "@/lib/seo";
import { translations } from "@/lib/translations";

// The booking form of an ad landing page as a page: where its buttons lead in a new tab, in a browser without modal
// dialogs, before the script of the landing page is ready, and without JavaScript. Only the people and visits of that
// landing page (/rezervacija lists everyone). noindex, follow, like the landing page itself; not in the sitemap.
export const dynamicParams = false;

export function generateStaticParams() {
  return landingPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getLandingPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    path: landingForm(page),
    title: `Registracija vizitui | ${page.hero.h1} | ReaMed`,
    description: page.meta.description,
    noindex: true,
  });
}

const { contact } = translations.lt;

export default async function LandingFormRoute({ params }: { params: Promise<{ slug: string }> }) {
  const page = getLandingPage((await params).slug);
  if (!page) notFound();
  return (
    <PageBookingProvider scope={landingScope(page)} form={landingForm(page)}>
      <Header />
      <main className="bg-ground">
        <div className="wrap pt-10 pb-16 md:pt-14 md:pb-24">
          <BookingHeading kind="booking" />
          <div id="registracija" className="max-w-[820px]">
            <noscript>
              <Card className="flex flex-col gap-4">
                <CardTitle>Registracija internetu veikia tik su JavaScript</CardTitle>
                <p className="text-body">
                  Įjunkite JavaScript naršyklėje ir atverkite puslapį iš naujo arba paskambinkite, užregistruosime jus telefonu.
                  Pasakykite, pas ką norite atvykti: {page.team.specialists.map((p) => SPECIALIST_NAMES[p.slug]).join(" arba ")}.
                </p>
                <a href={contact.phoneHref} className="btn btn-dark self-start">
                  <Phone size={20} aria-hidden="true" />
                  {contact.phone}
                </a>
              </Card>
            </noscript>
            {/* useSearchParams (what was pressed on the landing page) needs the boundary. */}
            <Suspense fallback={null}>
              <PageBookingForm />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </PageBookingProvider>
  );
}
