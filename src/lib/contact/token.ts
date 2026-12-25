import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { MIN_FILL_SECONDS } from "./spam";

/**
 * Form token: the form asks GET /api/contact for it when it appears on the screen and sends it back with the request.
 * It holds only the moment it was issued, a random number and a signature, so a script that posts straight to /api/contact without
 * opening the page has no valid token, and a bot that fills the form in a second is seen as too fast.
 *
 * One token sends one letter (25.12.2026): its id is the letter's idempotency key at Resend, which remembers keys for
 * 24 hours. So a token lives no longer than that, and the form quietly takes a new one when the old one is spent.
 *
 * The key comes from CONTACT_FORM_SECRET, or else from the mail key already set on Cloud Run, so nothing new has to be
 * configured. Without either, mail cannot be sent anyway.
 */

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

function key(): string | null {
  const base = process.env.CONTACT_FORM_SECRET || process.env.RESEND_API_KEY || process.env.SMTP_PASS;
  return base ? `reamed-contact-form:${base}` : null;
}

function sign(issued: string, secret: string): string {
  return createHmac("sha256", secret).update(issued).digest("base64url");
}

export function issueFormToken(now = Date.now()): string | null {
  const secret = key();
  if (!secret) return null;
  const issued = `${now}.${randomBytes(12).toString("base64url")}`;
  return `${issued}.${sign(issued, secret)}`;
}

export type TokenState = "ok" | "missing" | "fast" | "expired";

/** Names the token in the idempotency key and in memory; call only for a token that checkFormToken accepted. */
export function formTokenId(token: unknown): string {
  return String(token).split(".")[1] ?? "";
}

export function checkFormToken(token: unknown, now = Date.now()): TokenState {
  const secret = key();
  if (!secret || typeof token !== "string" || token.length > 200) return "missing";
  const parts = token.split(".");
  // The form before 25.12.2026 sent "time.signature"; a page left open since then only has to be reloaded.
  if (parts.length === 2) return "expired";
  const [issued, id, signature] = parts;
  if (parts.length !== 3 || !id || !signature || !/^\d{13}$/.test(issued)) return "missing";
  const expected = Buffer.from(sign(`${issued}.${id}`, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "missing";
  const age = now - Number(issued);
  if (age < 0) return "missing";
  if (age < MIN_FILL_SECONDS * 1000) return "fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
