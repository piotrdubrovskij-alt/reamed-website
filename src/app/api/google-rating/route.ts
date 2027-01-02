import { NextResponse } from "next/server";
import { GOOGLE_REVIEWS } from "@/data/google-reviews";
import { googleRating, readAccess } from "@/lib/google-rating";

/**
 * The rating and the number of Google reviews for the whole site (src/components/reviews/rating.tsx). The browser gets two
 * numbers and their date; the key to the Business Profile stays on the server (GOOGLE_RATING_ACCESS, Secret Manager).
 * Always answers: without access or without Google these are the last known numbers.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const secret = process.env.GOOGLE_RATING_ACCESS;
const access = readAccess(secret);
if (secret?.trim() && !access) console.error("google-rating: GOOGLE_RATING_ACCESS cannot be read, connect again");

// A stand-in for Google on this machine, for checks only (scripts/check-google-rating.mjs).
const test = process.env.GOOGLE_RATING_TEST_ORIGIN ?? "";
const origin = /^http:\/\/127\.0\.0\.1:\d+$/.test(test) ? test : undefined;

const { rating, count, updated } = GOOGLE_REVIEWS;
const current = googleRating({ fallback: { rating, count, updated }, access, origin });

export async function GET() {
  return NextResponse.json(await current(), { headers: { "Cache-Control": "public, max-age=3600" } });
}
