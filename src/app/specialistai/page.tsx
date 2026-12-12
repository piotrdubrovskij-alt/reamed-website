import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HubPageContent from "@/components/HubPageContent";

export const metadata: Metadata = pageMetadata({
  path: "/specialistai",
  title: "Kineziterapeutai Vilniuje | ReaMed",
  description:
    "Susipažinkite su ReaMed kineziterapeutais Vilniuje. Pasirinkite specialistą pagal savo poreikius ir registruokitės vizitui internetu.",
});

export default function SpecialistaiPage() {
  return (
    <>
      <Header />
      <main>
        <HubPageContent kind="specialists" />
      </main>
      <Footer />
    </>
  );
}
