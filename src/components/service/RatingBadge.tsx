import { RatingStars, RatingValue, ReviewsCount } from "@/components/reviews/rating";
import type { GOOGLE_REVIEWS } from "@/data/google-reviews";

/** The clinic's Google rating: five stars, «5,0», how many reviews. On the first screen it leads down to the reviews,
 * beside them to the Google listing itself. */
export default function RatingBadge({ href, className = "" }: { href: "#atsiliepimai" | typeof GOOGLE_REVIEWS.url; className?: string }) {
  return (
    <a
      href={href}
      {...(href !== "#atsiliepimai" && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex items-center gap-2 min-h-11 text-small text-graphite hover:text-ink ${className}`}
    >
      <RatingStars lang="lt" size={16} className="gap-0.5 text-ink" />
      <span>
        <b className="font-semibold text-ink">
          <RatingValue lang="lt" />
        </b>{" "}
        · <ReviewsCount lang="lt" />
      </span>
    </a>
  );
}
