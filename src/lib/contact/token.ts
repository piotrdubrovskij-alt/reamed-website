import { createHmac, timingSafeEqual } from "node:crypto";
import { MIN_FILL_SECONDS } from "./spam";

/**
 * Form token: the form asks GET /api/contact for it when it appears on the screen and sends it back with the request.
 * It holds only the moment it was issued and a signature, so a script that posts straight to /api/contact without
 * opening the page has no valid token, and a bot that fills the form in a second is seen as too fast.
 *
 * The key comes from CONTACT_FORM_SECRET, or else from the mail key already set on Cloud Run, so nothing new has to be
 * configured. Without either, mail cannot be sent anyway.
 */

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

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
  const issued = String(now);
  return `${issued}.${sign(issued, secret)}`;
}

export type TokenState = "ok" | "missing" | "fast" | "expired";

export function checkFormToken(token: unknown, now = Date.now()): TokenState {
  const secret = key();
  if (!secret || typeof token !== "string" || token.length > 200) return "missing";
  const [issued, signature] = token.split(".");
  if (!issued || !signature || !/^\d{13}$/.test(issued)) return "missing";
  const expected = Buffer.from(sign(issued, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "missing";
  const age = now - Number(issued);
  if (age < 0) return "missing";
  if (age < MIN_FILL_SECONDS * 1000) return "fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
