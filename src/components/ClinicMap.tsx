import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

/** The clinic's point (schema.org geo in layout.tsx). */
const CLINIC = "54.6900422,25.2899553";
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${CLINIC}`;

/** The static OSM map (scripts/build-map.*) as the way to a route, on /kontaktai and the unified service pages.
 * Nothing loads from Google or OSM until it is pressed. */
export default function ClinicMap({ label, title }: { label: string; title: string }) {
  return (
    <a
      href={DIRECTIONS}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={title}
      className="relative block h-[200px] desk:h-[260px] overflow-hidden rounded-[24px] desk:rounded-[28px] bg-paper"
    >
      <Image src="/map/reamed-map.svg" alt="" fill unoptimized sizes="(min-width: 821px) 40vw, 100vw" className="object-cover" />
      <span className="absolute left-3 bottom-3 max-[360px]:bottom-8 inline-flex items-center gap-1.5 min-h-10 px-4 rounded-full bg-graphite text-white text-small font-medium">
        {label}
        <ArrowUpRight size={16} aria-hidden="true" />
      </span>
      {/* OSM attribution is required; 13px is the one exception to the type scale. */}
      <span className="absolute right-0 bottom-0 px-1.5 py-0.5 bg-white/75 text-ink text-[13px] leading-normal">
        © OpenStreetMap
      </span>
    </a>
  );
}
