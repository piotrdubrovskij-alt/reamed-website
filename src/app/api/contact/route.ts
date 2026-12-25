import { NextRequest, NextResponse } from "next/server";
import { resolve4, resolve6, resolveMx } from "node:dns/promises";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { SPAM_THRESHOLD, spamVerdict } from "@/lib/contact/spam";
import { checkFormToken, formTokenId, issueFormToken } from "@/lib/contact/token";
import { fromWithName, heldLetter, letterSubject, letterText, oneLine } from "@/lib/contact/letter";
import { ContactLimits } from "@/lib/contact/limits";
import { holdReason, type HoldReason } from "@/lib/contact/triage";

// The site's two forms: the question on /kontaktai (kind "question") and the request on /registracija.
// Since 30.11.2026 (Piotr): the clinic gets a plain-text letter under the person's name with Reply-To set to them,
// and the request passes a form token, a hidden trap field, content checks and a check that the e-mail domain
// takes mail (src/lib/contact/*). Refusals are visible to the sender with the clinic's phone: a real person who
// trips a rule can still call.
// Since 25.12.2026 (Piotr): a request that reads like a person but says nothing about the clinic (triage.ts) is not
// refused and not put in the inbox: it goes to QUARANTINE, where he can look at it. The sender sees the usual thanks.

const RECIPIENT = "reamedklinika@gmail.com";
// The same mailbox: Gmail delivers name+anything to name. A filter on this address puts the letters under the label
// «Karantinas» past the inbox; without the filter they arrive in the inbox with [Karantinas] in the subject.
const QUARANTINE = "reamedklinika+karantinas@gmail.com";
// reamed.lt is verified in the clinic's Resend account (reamedklinika, region Ireland, 02.11.2026: DKIM resend._domainkey,
// Return-Path send.reamed.lt, DMARC since 24.11.2026), the same account as this site's key. Letters from it pass
// SPF/DKIM/DMARC; Resend's test sender onboarding@resend.dev landed in spam and stays only as the last resort
// (it delivers to the account owner, which is RECIPIENT).
const SITE_FROM = "ReaMed forma <forma@reamed.lt>";
const TECHNICAL_FROM = "ReaMed forma <onboarding@resend.dev>";

/** RESEND_FROM when it names our own domain; Resend's test address there is ignored. */
function siteFrom(): string {
  const configured = process.env.RESEND_FROM?.trim();
  return configured && !/@resend\.dev>?$/i.test(configured) ? configured : SITE_FROM;
}

// ---------------------------------------------------------------------------
// In-memory rate limit per Cloud Run instance — 5 requests per address per 10 minutes.
// ---------------------------------------------------------------------------
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const ipMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipMap.size > 5000) {
    for (const [k, v] of ipMap) if (now > v.resetAt) ipMap.delete(k);
  }
  const entry = ipMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count += 1;
  return false;
}

function clientIp(req: NextRequest): string {
  // Cloud Run appends the address it saw as the LAST entry; earlier ones come with the request and can be invented
  // by the caller (same rule as the booking proxy).
  const parts = req.headers.get("x-forwarded-for")?.split(",").map((p) => p.trim()).filter(Boolean) ?? [];
  return parts[parts.length - 1] ?? req.headers.get("x-real-ip") ?? "unknown";
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function smtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_PASS !== "ваш_пароль_от_почты"
  );
}

function json(status: number, body: unknown): NextResponse {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// The big mail services need no lookup.
const KNOWN_MAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "icloud.com", "me.com",
  "mail.ru", "yandex.ru", "inbox.lt", "one.lt", "zebra.lt", "takas.lt", "proton.me", "protonmail.com", "gmx.de",
]);

/** true / false when DNS answered clearly, null when it did not (timeout, server failure). */
async function hasMailServer(domain: string): Promise<boolean | null> {
  try {
    const mx = await resolveMx(domain);
    if (mx.some((r) => r.exchange && r.exchange !== ".")) return true;
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code !== "ENOTFOUND" && code !== "ENODATA") return null;
    if (code === "ENOTFOUND") return false;
  }
  // No MX record: mail may still go to the domain's own address (RFC 5321).
  const a = await resolve4(domain).catch(() => [] as string[]);
  if (a.length) return true;
  const aaaa = await resolve6(domain).catch(() => [] as string[]);
  return aaaa.length > 0;
}

/**
 * Does the e-mail's domain take mail at all? Refuses only a clear "no such domain / no mail server". A slow or broken
 * resolver is not the sender's fault: if gmail.com does not resolve either, DNS is down and the request goes through.
 */
async function domainTakesMail(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  if (KNOWN_MAIL_DOMAINS.has(domain)) return true;
  const timeout = new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 2500));
  const check = (async () => {
    const answer = await hasMailServer(domain);
    if (answer !== false) return true;
    return (await hasMailServer("gmail.com")) !== true;
  })();
  const result = await Promise.race([check, timeout]);
  return result === "timeout" ? true : result;
}

/** The body as text, or null when it is larger than any form can send. */
const MAX_BODY_BYTES = 32 * 1024;
async function readBody(req: NextRequest): Promise<string | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return null;
  const reader = req.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

const limits = new ContactLimits();

type Mail = { to: string; name: string; from: string; replyTo: string; subject: string; text: string };
type SendResult = "sent" | "failed" | "token-used";

async function sendViaResend(mail: Mail, plainFrom: string, tokenId: string): Promise<SendResult> {
  if (!process.env.RESEND_API_KEY) return "failed";
  const resend = new Resend(process.env.RESEND_API_KEY);
  // The key makes one token one letter on every instance: the same letter again is answered without a second e-mail,
  // another letter with the same token is refused.
  const send = (from: string, i: number) =>
    resend.emails.send(
      { from, to: mail.to, replyTo: mail.replyTo, subject: mail.subject, text: mail.text },
      { idempotencyKey: `contact/${tokenId}/${i}` },
    );

  // The person's name at our address; if Resend refuses it, our plain sender; if our domain is refused too, Resend's
  // test sender. A request must not be lost over the From header.
  const senders = [...new Set([mail.from, plainFrom, TECHNICAL_FROM])];
  for (const [i, from] of senders.entries()) {
    const { error } = await send(from, i);
    if (!error) return "sent";
    if (error.name === "invalid_idempotent_request") return "token-used";
    // The same letter is being sent by a parallel request (a double click): that one reports the result.
    if (error.name === "concurrent_idempotent_requests") return "sent";
    console.error(`Resend refused sender ${i + 1}/${senders.length}:`, error.name, error.message);
  }
  return "failed";
}

async function sendViaSmtp(mail: Mail): Promise<boolean> {
  if (!smtpConfigured()) return false;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 5000,
    socketTimeout: 8000,
  });
  try {
    await transporter.sendMail({
      from: fromWithName(mail.name, `<${process.env.SMTP_USER}>`),
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
    });
    return true;
  } catch (err) {
    console.error("SMTP error:", err);
    return false;
  }
}

/** The form asks for its token when it appears on the screen (see src/lib/contact/token.ts). */
export async function GET() {
  const token = issueFormToken();
  if (!token) return json(503, { error: "Service unavailable" });
  return json(200, { token });
}

export async function POST(req: NextRequest) {
  if (isRateLimited(clientIp(req))) {
    return json(429, { error: "Too many requests. Please try again later." });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await readBody(req);
    if (raw === null) return json(413, { error: "Request too large" });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return json(400, { error: "Invalid request body" });
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: "Invalid request body" });
  }

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const isQuestion = body.kind === "question";
  const lang: "lt" | "en" = body.lang === "en" ? "en" : "lt";
  const contact = body.contact;
  const name = oneLine(str(body.name, 100));
  const email = oneLine(str(body.email, 200)) || (contact === "email" ? oneLine(str(body.contactDetail, 200)) : "");
  const phone = oneLine(str(body.phone, 60)) || (contact === "phone" ? oneLine(str(body.contactDetail, 60)) : "");
  const message = str(body.message, 2000);
  const time = oneLine(str(body.time, 200));

  if (contact !== "phone" && contact !== "email") return json(400, { error: "Invalid contact method" });
  if (!name) return json(400, { error: "Missing required fields" });
  // Every answer goes back by e-mail, so the address is required on both forms; a request by phone also needs one.
  if (!isValidEmail(email)) return json(400, { error: "email" });
  if (contact === "phone" && !phone) return json(400, { error: "Missing required fields" });
  if (isQuestion && !message.trim()) return json(400, { error: "Missing required fields" });

  const token = checkFormToken(body.token);
  if (token === "expired") return json(409, { error: "stale" });

  const verdict = spamVerdict({ name, email, message, time, trap: str(body.website, 200), token });
  if (verdict.score >= SPAM_THRESHOLD) {
    // Only the rules that fired, never what the person wrote.
    console.warn("Contact form refused as spam:", verdict.reasons.join(","));
    return json(422, { error: "spam" });
  }

  if (!(await domainTakesMail(email))) return json(422, { error: "email" });

  if (!process.env.RESEND_API_KEY && !smtpConfigured()) {
    console.error("Email not configured — set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS");
    return json(503, { error: "Service unavailable" });
  }

  const request = { tokenId: formTokenId(body.token), name, email, phone, message, time };
  const use = limits.tokenUse(request);
  if (use === "same") return json(200, { ok: true });
  if (use === "other") return json(409, { error: "stale" });

  let held: HoldReason | null = holdReason(request) ?? (limits.isRepeat(request) ? "repeat" : null);
  const box = limits.reserve(held ? "held" : "inbox");
  if (!box) {
    // Never thanks for a letter that did not leave: the form shows the clinic's phone.
    console.warn("Contact form: the day's letter limit is reached");
    return json(429, { error: "Too many requests. Please try again later." });
  }
  if (box === "held" && !held) held = "limit";
  if (held) console.warn("Contact form request held:", held);

  const kind = isQuestion ? "question" : "booking";
  const plainFrom = siteFrom();
  const letter = {
    subject: letterSubject({ kind, lang, name }),
    text: letterText({ kind, lang, name, email, phone, message, time, contact }),
  };
  const mail: Mail = {
    to: held ? QUARANTINE : RECIPIENT,
    name,
    from: fromWithName(name, plainFrom),
    replyTo: email,
    ...(held ? heldLetter(letter, held) : letter),
  };

  try {
    let result = await sendViaResend(mail, plainFrom, request.tokenId);
    if (result === "token-used") return json(409, { error: "stale" });
    if (result === "failed" && (await sendViaSmtp(mail))) result = "sent";
    if (result === "failed") return json(500, { error: "Failed to send email" });
    limits.remember(request);
    // `review` keeps a held letter out of the Google Ads conversions; the person sees the same thanks.
    return json(200, held ? { ok: true, review: true } : { ok: true });
  } catch (err) {
    console.error("Email send error:", err);
    return json(500, { error: "Failed to send email" });
  }
}
