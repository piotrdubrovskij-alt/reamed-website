"use client";

import { useEffect, useRef, useState } from "react";

/** A review in full, folded to four lines with «Skaityti daugiau». The button shows only when something is folded;
 * without JavaScript nothing is. */
export default function ReviewText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(true);

  useEffect(() => {
    const p = ref.current!;
    const size = new ResizeObserver(() => setCut(p.scrollHeight > p.clientHeight + 1));
    size.observe(p);
    return () => size.disconnect();
  }, []);

  return (
    <>
      <p ref={ref} className={open ? undefined : "line-clamp-4 noscript:line-clamp-none"}>
        {text}
      </p>
      {(open || cut) && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="link-action mt-1 inline-flex items-center min-h-11 text-small cursor-pointer noscript:hidden"
        >
          {open ? "Rodyti mažiau" : "Skaityti daugiau"}
        </button>
      )}
    </>
  );
}
