"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

const desk = "(min-width: 51.3125rem)";
function onDesk(change: () => void) {
  const query = window.matchMedia(desk);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

// One panel per row in the HTML. A list already inside a column stays an accordion.
export default function AreaList({ id, title, rows, end, onChange }: {
  id: string;
  title?: string;
  rows: { key: string; label: string; content: ReactNode }[];
  end?: ReactNode;
  onChange?: () => void;
}) {
  const wide = useSyncExternalStore(onDesk, () => window.matchMedia(desk).matches, () => false);
  const columns = Boolean(title) && wide;
  const [picked, setPicked] = useState<number | null>(null);
  const current = columns ? picked ?? 0 : picked;
  const grid = "wrap desk:grid desk:grid-cols-[5fr_7fr] desk:grid-rows-[auto_repeat(var(--areas),auto)_1fr] desk:gap-x-[72px] desk:gap-y-2";

  return (
    <div id={id} style={{ "--areas": rows.length } as CSSProperties} className={title ? grid : undefined}>
      {title && (
        <h2 id={`${id}-h`} className="text-h2 text-balance mb-8 desk:mb-7 desk:col-start-1 desk:row-start-1">
          {title}
        </h2>
      )}
      {rows.map(({ key, label, content }, i) => {
        const open = i === current;
        const initial = title && picked === null && i === 0;
        const toggle = `${id}-${key}-toggle`;
        const panel = `${id}-${key}-panel`;
        const closed = title ? "bg-ground hover:bg-ground-hover" : "hover:text-focus";
        return (
          <div className="contents" key={key}>
            <button
              type="button"
              id={toggle}
              aria-expanded={open}
              aria-controls={panel}
              onClick={(event) => {
                const button = event.currentTarget;
                if (columns && open) return;
                setPicked(open ? null : i);
                onChange?.();
                // Opening a row below a long list collapses everything above the new selection.
                if (!columns) requestAnimationFrame(() => button.scrollIntoView({
                  block: !open && button.getBoundingClientRect().top > window.innerHeight / 3 ? "start" : "nearest",
                  behavior: "instant",
                }));
              }}
              style={{ "--row": i + 2 } as CSSProperties}
              className={`flex w-full items-center justify-between gap-3 min-h-13 rounded-full text-left text-body font-medium cursor-pointer transition-colors duration-200 scroll-mt-2
                ${title ? "px-6 desk:col-start-1 desk:row-start-(--row)" : "px-4"}
                ${title && i ? "mt-2 desk:mt-0" : ""}
                ${open && title ? "bg-graphite text-white" : `${closed} text-ink ${initial ? "desk:bg-graphite desk:text-white" : ""}`}`}
            >
              <span className={open && !title ? "link-action" : undefined}>{label}</span>
              <ChevronDown size={20} aria-hidden="true" className={`shrink-0 transition-transform motion-reduce:transition-none ${title ? "desk:hidden" : ""} ${open ? "rotate-180" : ""}`} />
              {title && <ChevronRight size={20} aria-hidden="true" className="shrink-0 hidden desk:block" />}
            </button>
            <div
              id={panel}
              role="region"
              aria-labelledby={toggle}
              className={`${open ? "" : initial ? "hidden desk:block" : "hidden"}
                ${title ? "desk:col-start-2 desk:row-start-1 desk:row-end-[-1] desk:self-start desk:bg-ground desk:p-10" : ""}`}
            >
              {title && <h3 className="hidden desk:block text-h3 mb-6">{label}</h3>}
              {content}
            </div>
          </div>
        );
      })}
      {end && <div className={title ? "desk:col-start-1" : undefined}>{end}</div>}
    </div>
  );
}
