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
import { bookingForm, bookingScope, unifiedPages } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { translations } from "@/lib/translations";

// The booking form of a unified service page (/paslaugos/<slug>) as a page: where its buttons lead in a new tab, in a
// browser without modal dialogs, before the script of the service page is ready, and without JavaScript. Only the people
// and visits of that service page (/rezervacija lists everyone). noindex, follow; not in the sitemap. It lives here and
// not under /paslaugos, where every page is for search (Piotr, 01.01.2027).
export const dynamicParams = false;

export function generateStaticParams() {
  return unifiedPages.map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };
const getPage = async ({ params }: Params) => {
  const { slug } = await params;
  return unifiedPages.find((p) => p.slug === slug);
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const page = await getPage(props);
  if (!page) return {};
  return pageMetadata({
    path: bookingForm(page),
    title: `Registracija vizitui | ${page.hero.h1} | ReaMed`,
    description: page.meta.description,
    noindex: true,
  });
}

const { contact } = translations.lt;

export default async function ServiceFormRoute(props: Params) {
  const page = await getPage(props);
  if (!page) notFound();
  return (
    <PageBookingProvider scope={bookingScope(page)} form={bookingForm(page)}>
      <Header />
      <main className="bg-ground">
        <div className="wrap pt-10 pb-16 md:pt-14 md:pb-24">
          <BookingHeading kind="booking" scope={bookingScope(page)} />
          <div id="registracija" className="max-w-[820px]">
            <noscript>
              <Card className="flex flex-col gap-4">
                <CardTitle>Registracija internetu veikia tik su JavaScript</CardTitle>
                <p className="text-body">
                  Įjunkite JavaScript naršyklėje ir atverkite puslapį iš naujo arba paskambinkite, užregistruosime jus telefonu.
                  Pasakykite, pas ką norite atvykti: {page.unified.people.map((p) => SPECIALIST_NAMES[p.slug]).join(" arba ")}.
                </p>
                <a href={contact.phoneHref} className="btn btn-dark self-start">
                  <Phone size={20} aria-hidden="true" />
                  {contact.phone}
                </a>
              </Card>
            </noscript>
            {/* useSearchParams (what was pressed on the service page) needs the boundary. */}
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
