import { NextRequest, NextResponse } from "next/server";
import { resolve4, resolve6, resolveMx } from "node:dns/promises";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { SPAM_THRESHOLD, spamVerdict } from "@/lib/contact/spam";
import { checkFormToken, issueFormToken } from "@/lib/contact/token";
import { fromWithName, letterSubject, letterText, oneLine } from "@/lib/contact/letter";

// The site's two forms: the question on /kontaktai (kind "question") and the request on /registracija.
// Since 30.11.2026 (Piotr): the clinic gets a plain-text letter under the person's name with Reply-To set to them,
// and the request passes a form token, a hidden trap field, content checks and a check that the e-mail domain
// takes mail (src/lib/contact/*). Refusals are visible to the sender with the clinic's phone: a real person who
// trips a rule can still call.

const RECIPIENT = "reamedklinika@gmail.com";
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

type Mail = { name: string; from: string; replyTo: string; subject: string; text: string };

async function sendViaResend(mail: Mail, plainFrom: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  const resend = new Resend(process.env.RESEND_API_KEY);
  const send = (from: string) =>
    resend.emails.send({ from, to: RECIPIENT, replyTo: mail.replyTo, subject: mail.subject, text: mail.text });

  // The person's name at our address; if Resend refuses it, our plain sender; if our domain is refused too, Resend's
  // test sender. A request must not be lost over the From header.
  const senders = [...new Set([mail.from, plainFrom, TECHNICAL_FROM])];
  for (const [i, from] of senders.entries()) {
    const { error } = await send(from);
    if (!error) return true;
    console.error(`Resend refused sender ${i + 1}/${senders.length}:`, error.name, error.message);
  }
  return false;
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
      to: RECIPIENT,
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
    body = await req.json();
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

  const kind = isQuestion ? "question" : "booking";
  const plainFrom = siteFrom();
  const mail: Mail = {
    name,
    from: fromWithName(name, plainFrom),
    replyTo: email,
    subject: letterSubject({ kind, lang, name }),
    text: letterText({ kind, lang, name, email, phone, message, time, contact }),
  };

  try {
    const sent = (await sendViaResend(mail, plainFrom)) || (await sendViaSmtp(mail));
    if (!sent) return json(500, { error: "Failed to send email" });
    return json(200, { ok: true });
  } catch (err) {
    console.error("Email send error:", err);
    return json(500, { error: "Failed to send email" });
  }
}
