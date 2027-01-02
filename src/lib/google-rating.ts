/**
 * The clinic's rating and number of reviews, read from its own Google Business Profile once a day (Piotr 02.01.2027).
 * This is the one official source whose numbers may be kept: the Business Profile API allows 30 days, the Places API
 * forbids storing them at all (developers.google.com/my-business/content/policies, …/places/web-service/policies).
 *
 * Kept in the memory of one Cloud Run instance, which asks Google at most once a day and once more after a restart.
 * Without access, or while Google does not answer, the last numbers stay: the ones read before, else the ones checked by
 * hand (src/data/google-reviews.ts). A visitor never waits for Google: the page already shows those.
 *
 * No imports from the app, so scripts/check-google-rating.mjs runs this very file against a stand-in for Google.
 */

/** `updated`: the day the numbers were read or checked, YYYY-MM-DD. */
export type Rating = { rating: number; count: number; updated: string };

/** What scripts/cloud-google-rating.mjs puts into the secret behind GOOGLE_RATING_ACCESS. */
export type Access = { clientId: string; clientSecret: string; refreshToken: string; location: string };

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Google lets Business Profile content be stored for 30 days. */
const KEEP = 30 * DAY;
const PATIENCE = 5000;

export function readAccess(secret: string | undefined): Access | null {
  if (!secret?.trim()) return null;
  try {
    const access = JSON.parse(secret) as Access;
    const filled = [access.clientId, access.clientSecret, access.refreshToken].every((v) => typeof v === "string" && v);
    return filled && /^(accounts\/\d+\/)?locations\/\d+$/.test(access.location) ? access : null;
  } catch {
    return null;
  }
}

/**
 * The name of the listing decides the method. `accounts/…/locations/…`: the stable v4.9 list of reviews, where `fields`
 * leaves only the two numbers, no review and no name. `locations/…`: the newer review summary, still v1alpha at Google
 * (December 2026), for a project that Google does not let use v4.9.
 */
const ratingUrl = (location: string) =>
  location.startsWith("accounts/")
    ? `https://mybusiness.googleapis.com/v4/${location}/reviews?pageSize=1&fields=averageRating,totalReviewCount`
    : `https://businessprofilereviews.googleapis.com/v1alpha/${location}/reviewSummary`;

/** An error that names the step and Google's own short code; an answer or a key is never repeated in the log. */
async function ask(step: string, url: string, init: RequestInit, origin?: string): Promise<Record<string, unknown>> {
  const { pathname, search } = new URL(url);
  const res = await fetch(origin ? `${origin}${pathname}${search}` : url, { ...init, signal: AbortSignal.timeout(PATIENCE) });
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const error = body?.error as { status?: string } | string | undefined;
    const code = typeof error === "string" ? error : error?.status;
    throw new Error(`${step} ${res.status}${/^\w{1,60}$/.test(code ?? "") ? ` ${code}` : ""}`);
  }
  if (!body || typeof body !== "object") throw new Error(`${step}: not JSON`);
  return body;
}

async function readRating({ clientId, clientSecret, refreshToken, location }: Access, origin?: string) {
  const token = await ask(
    "sign-in",
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    },
    origin,
  );
  if (typeof token.access_token !== "string") throw new Error("sign-in: no access token");
  const answer = await ask("reviews", ratingUrl(location), { headers: { Authorization: `Bearer ${token.access_token}` } }, origin);
  const rating = answer.averageRating;
  const count = answer.totalReviewCount ?? answer.reviewCount;
  // A listing that is not verified answers 0 and 0; anything else out of range is not a rating either.
  if (typeof rating !== "number" || !(rating >= 1 && rating <= 5) || !Number.isInteger(count) || (count as number) < 1) {
    throw new Error("reviews: no rating in the answer");
  }
  return { rating: Math.round(rating * 10) / 10, count: count as number };
}

type Options = {
  fallback: Rating;
  access: Access | null;
  /** Only for checks: a stand-in for Google on this machine. */
  origin?: string;
  now?: () => number;
  log?: (message: string) => void;
};

export function googleRating({ fallback, access, origin, now = Date.now, log = console.error }: Options) {
  let last: { rating: number; count: number; at: number } | null = null;
  let next = 0;
  let asking: Promise<void> | null = null;

  async function refresh(access: Access) {
    try {
      last = { ...(await readRating(access, origin)), at: now() };
      next = now() + DAY;
    } catch (error) {
      next = now() + HOUR;
      log(`google-rating: ${error instanceof Error ? error.message : "failed"}; the last known numbers stay, next try in an hour`);
    }
  }

  /** The numbers to show now. Cloud Run gives an instance no time between requests, so the asking is done within one. */
  return async function current(): Promise<Rating> {
    if (access && now() >= next) {
      asking ??= refresh(access).finally(() => {
        asking = null;
      });
      await asking;
    }
    if (!last || now() - last.at > KEEP) return fallback;
    const updated = new Date(last.at).toLocaleDateString("sv-SE", { timeZone: "Europe/Vilnius" });
    return { rating: last.rating, count: last.count, updated };
  };
}
