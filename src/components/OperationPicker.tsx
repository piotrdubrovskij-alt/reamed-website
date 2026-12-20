"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { OperationArea } from "@/content/conditions";
import { BookingLink } from "./booking/BookingPanel";

// «Po kokios operacijos ar lūžio?»: the same principle as «Ką gydome» on the home page (AreasSection, mockup G).
// Phone: a row opens its topics under itself. From 821px: rows on the left, the picked area's card on the right.
// One markup for both, so every topic, its «Plačiau» link and its booking link are in the server HTML once.
// The areas come from operationAreas() in src/content/conditions; the page passes them in.

const DESK = "(min-width: 51.3125rem)";
function onDesk(change: () => void) {
  const query = window.matchMedia(DESK);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

const row =
  "flex w-full items-center justify-between gap-4 min-h-13 px-6 rounded-full text-left text-body font-medium cursor-pointer transition-colors duration-200";

export default function OperationPicker({ areas }: { areas: OperationArea[] }) {
  const desk = useSyncExternalStore(onDesk, () => window.matchMedia(DESK).matches, () => false);
  const [picked, setPicked] = useState<number | null>(null);
  // Nothing picked yet: all closed on the phone, the first area on the desktop. The `desk:` classes of the
  // first area say the same in CSS, so the server HTML already looks right before React starts.
  const current = desk ? (picked ?? 0) : picked;
  const untouched = picked === null;

  return (
    <div
      id="operacijos"
      style={{ "--areas": areas.length } as CSSProperties}
      className="wrap desk:grid desk:grid-cols-[5fr_7fr] desk:grid-rows-[auto_repeat(var(--areas),auto)_1fr] desk:gap-x-[72px] desk:gap-y-2"
    >
      <h2 id="operacijos-h" className="text-h2 text-balance mb-8 desk:mb-7 desk:col-start-1 desk:row-start-1">
        Po kokios operacijos ar lūžio?
      </h2>
      {areas.map((area, i) => {
        const open = current === i;
        const first = i === 0 && untouched;
        const toggleId = `operacijos-${i}-toggle`;
        const panelId = `operacijos-${i}-panel`;
        return (
          <div key={area.label} className="contents">
            <button
              type="button"
              id={toggleId}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setPicked(open && !desk ? null : i)}
              style={{ "--row": i + 2 } as CSSProperties}
              className={`${row} desk:col-start-1 desk:row-start-(--row) ${i ? "mt-2 desk:mt-0" : ""} ${
                open ? "bg-graphite text-white" : `bg-ground text-ink hover:bg-ground-hover ${first ? "desk:bg-graphite desk:text-white" : ""}`
              }`}
            >
              {area.label}
              <ChevronDown
                size={20}
                aria-hidden="true"
                className={`shrink-0 desk:hidden transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              />
              <ChevronRight size={20} aria-hidden="true" className="shrink-0 hidden desk:block" />
            </button>
            {/* Phone: the height animates through grid rows; a closed panel is invisible, so it takes no focus. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={toggleId}
              className={`grid transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none desk:transition-none desk:col-start-2 desk:row-start-1 desk:row-end-[-1] desk:self-start ${
                open ? "grid-rows-[1fr] visible" : `grid-rows-[0fr] invisible ${first ? "desk:grid-rows-[1fr] desk:visible" : "desk:hidden"}`
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-6 px-6 pt-4 pb-5 desk:bg-ground desk:p-10">
                  <h3 className="hidden desk:block text-h3">{area.label}</h3>
                  {area.groups.map((group) => (
                    <div key={group.title ?? area.label}>
                      {group.title && <h4 className="mb-1 text-small text-graphite">{group.title}</h4>}
                      <ul className="flex flex-col gap-2 desk:gap-1">
                        {group.topics.map((topic) => (
                          <li
                            key={topic.slug}
                            data-operation={topic.slug}
                            className="xl:flex xl:items-baseline xl:justify-between xl:gap-x-8"
                          >
                            <p className="text-body font-medium">{topic.title}</p>
                            <p className="flex shrink-0 gap-x-6 text-small">
                              <BookingLink
                                scope={{ team: topic.team, service: "pooperacine-reabilitacija", nearest: true }}
                                context={topic.title}
                              />
                              <Link
                                href={`/ka-gydome/${topic.slug}`}
                                prefetch={false}
                                className="link-action inline-flex items-center min-h-11"
                              >
                                Plačiau<span className="sr-only">: {topic.title}</span>
                              </Link>
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
