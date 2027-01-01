import { Star } from "lucide-react";
import { formatRating, reviewsCountLabel } from "@/components/reviews/format";
import { GOOGLE_REVIEWS } from "@/data/reviews";
import { translations } from "@/lib/translations";

/** The clinic's Google rating, from src/data/reviews.ts: five stars, «5,0», how many reviews. On the first screen it leads
 * down to the reviews, beside them to the Google listing itself. */
export default function RatingBadge({ href, className = "" }: { href: "#atsiliepimai" | typeof GOOGLE_REVIEWS.url; className?: string }) {
  return (
    <a
      href={href}
      {...(href !== "#atsiliepimai" && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex items-center gap-2 min-h-11 text-small text-graphite hover:text-ink ${className}`}
    >
      <span role="img" aria-label={translations.lt.reviews.stars} className="flex shrink-0 gap-0.5 text-ink">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={16} className="fill-current" aria-hidden="true" />
        ))}
      </span>
      <span>
        <b className="font-semibold text-ink">{formatRating(GOOGLE_REVIEWS.rating, "lt")}</b> · {reviewsCountLabel(GOOGLE_REVIEWS.count, "lt")}
      </span>
    </a>
  );
}
