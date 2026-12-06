import type { Metadata } from "next";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { FAQ, faqJsonLd } from "@/content/faq/practical";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import KainosContent from "@/components/KainosContent";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/kainos",
    title: "Kineziterapijos kaina Vilniuje: vizitai ir paketai | ReaMed",
    description:
      "ReaMed klinikos kainos: pirmasis vizitas, kineziterapija, kompleksinė reabilitacija, masažas, fizioterapija. Paketai 5 ir 10 kartų.",
  }),
};

export default function KainosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(`${SITE_URL}/kainos`, FAQ.kainos)).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main>
        <KainosContent />
      </main>
      <Footer />
    </>
  );
}
