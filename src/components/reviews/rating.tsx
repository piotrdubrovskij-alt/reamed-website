"use client";

import { useSyncExternalStore } from "react";
import { Star } from "lucide-react";
import { GOOGLE_REVIEWS } from "@/data/google-reviews";
import { formatRating, reviewsCountLabel } from "./format";

// The one place that shows the Google rating and the number of reviews, on every page alike. The HTML carries the last
// numbers checked by hand; once the page is ready it asks the site's own server for today's (/api/google-rating, which
// reads them from Google once a day), one time for the whole visit. No answer: the numbers stay as they are.

type Rating = { rating: number; count: number };
type Lang = "lt" | "en";

let shown: Rating = GOOGLE_REVIEWS;
let asked = false;
const listeners = new Set<() => void>();

async function ask() {
  asked = true;
  try {
    const res = await fetch("/api/google-rating", { priority: "low" });
    const { rating, count } = (await res.json()) as Rating;
    if (!res.ok || !(rating >= 1 && rating <= 5) || !(count >= 1)) return;
    if (rating === shown.rating && count === shown.count) return;
    shown = { rating, count };
    listeners.forEach((listener) => listener());
  } catch {
    // Offline or the server is restarting: the last known numbers are already on the page.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!asked) void ask();
  return () => void listeners.delete(listener);
}

const useRating = () =>
  useSyncExternalStore(
    subscribe,
    () => shown,
    () => GOOGLE_REVIEWS,
  );

/** «5,0» */
export function RatingValue({ lang }: { lang: Lang }) {
  return formatRating(useRating().rating, lang);
}

/** «58 atsiliepimai „Google“»; `quoted: false` → «58 atsiliepimai Google» */
export function ReviewsCount({ lang, quoted }: { lang: Lang; quoted?: boolean }) {
  return reviewsCountLabel(useRating().count, lang, { quoted });
}

/** Five stars, filled up to the rating: a rating that changes by itself must not keep five full stars for ever. */
export function RatingStars({ lang, size, className = "" }: { lang: Lang; size: number; className?: string }) {
  const { rating } = useRating();
  const value = formatRating(rating, lang);
  return (
    <span role="img" aria-label={lang === "lt" ? `${value} iš 5 žvaigždučių` : `${value} out of 5 stars`} className={`flex shrink-0 ${className}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(rating) ? "fill-current" : undefined} aria-hidden="true" />
      ))}
    </span>
  );
}
