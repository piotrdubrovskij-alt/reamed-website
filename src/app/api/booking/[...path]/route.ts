import { NextRequest, NextResponse } from "next/server";
import { ADS_HEADER, validAdsHeader } from "@/lib/booking/ad-attribution";

/**
 * The only door between the browser and the clinic system's website API
 * (klinika-system, `/api/website/*`). The browser never sees the shared key or the
 * system's address; this handler forwards an allow-listed set of routes, adds the key,
 * the patient's IP (for the system's rate limits) and the patient's session token, which
 * lives only in an HttpOnly cookie set here after a successful e-mail code sign-in.
 *
 * Without KLINIKA_API_ORIGIN and WEBSITE_API_KEY every route answers 503 and the booking
 * page shows that online booking is not available yet.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_COOKIE = "reamed_patient";
// 90 days on the same device (Piotr 04.11.2026), the same as the clinic system.
const SESSION_DAYS = 90;
const MAX_BODY = 64 * 1024;
const UUID = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";

type Route = { method: "GET" | "POST"; pattern: RegExp; query?: readonly string[]; file?: string };

const routes: Route[] = [
  { method: "GET", pattern: /^catalogue$/ },
  { method: "GET", pattern: /^availability$/, query: ["serviceId", "specialistId", "fromDay", "toDay"] },
  { method: "POST", pattern: /^orders$/ },
  { method: "POST", pattern: new RegExp(`^orders/${UUID}/pay$`) },
  { method: "GET", pattern: new RegExp(`^orders/${UUID}/status$`) },
  { method: "GET", pattern: new RegExp(`^orders/${UUID}$`), query: ["t"] },
  { method: "GET", pattern: new RegExp(`^orders/${UUID}/invoice\\.pdf$`), query: ["t"], file: "application/pdf" },
  { method: "GET", pattern: new RegExp(`^orders/${UUID}/calendar\\.ics$`), query: ["t", "item"], file: "text/calendar" },
  { method: "POST", pattern: new RegExp(`^orders/${UUID}/items/${UUID}/(cancel|move)$`) },
  { method: "POST", pattern: /^sign-in\/code$/ },
  { method: "POST", pattern: /^sign-in\/verify$/ },
  { method: "POST", pattern: /^sign-in\/out$/ },
  { method: "GET", pattern: /^me$/ },
  { method: "GET", pattern: /^me\/orders$/ },
  // Gift vouchers (15.11.2026): the purchase is an order of its own kind, paid through orders/:id/pay.
  { method: "GET", pattern: /^vouchers\/config$/ },
  { method: "POST", pattern: /^vouchers\/orders$/ },
  { method: "GET", pattern: new RegExp(`^vouchers/orders/${UUID}$`) },
  { method: "GET", pattern: new RegExp(`^vouchers/orders/${UUID}/voucher\\.pdf$`), file: "application/pdf" },
  { method: "GET", pattern: /^vouchers\/balance$/, query: ["code"] },
];

function config(): { origin: string; key: string } | null {
  const origin = process.env.KLINIKA_API_ORIGIN?.trim().replace(/\/+$/, "");
  // The shared secret may carry a trailing newline from the shell that stored it.
  const key = process.env.WEBSITE_API_KEY?.trim();
  // Plain http only towards a mock on this machine (scripts/mock-booking-api.mjs).
  if (!origin || !key || key.length < 32 || !/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$)/.test(origin))
    return null;
  return { origin, key };
}

function clientIp(req: NextRequest): string | null {
  // Cloud Run appends the address it saw as the LAST entry; anything before it came with the
  // request and can be typed by the caller, so it must not steer the system's rate limits.
  const forwarded = req.headers.get("x-forwarded-for");
  const parts = forwarded?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  const last = parts[parts.length - 1];
  return last && /^[0-9a-fA-F.:]{3,45}$/.test(last) ? last : null;
}

function json(status: number, body: unknown, extra?: (res: NextResponse) => void): NextResponse {
  const res = NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  extra?.(res);
  return res;
}

const unavailable = () => json(503, { error: "Registracija internetu dar neįjungta." });

async function handle(req: NextRequest, params: Promise<{ path: string[] }>): Promise<NextResponse> {
  const { path } = await params;
  const route = path.join("/");
  const method = req.method === "GET" ? "GET" : req.method === "POST" ? "POST" : null;
  const matched = method && routes.find((r) => r.method === method && r.pattern.test(route));
  if (!matched) return json(404, { error: "Nerasta." });

  const cfg = config();
  if (!cfg) return unavailable();

  const url = new URL(`${cfg.origin}/api/website/${route}`);
  for (const name of matched.query ?? []) {
    const value = req.nextUrl.searchParams.get(name);
    if (value !== null) url.searchParams.set(name, value);
  }

  const headers: Record<string, string> = {
    "X-Website-Key": cfg.key,
    Accept: matched.file ? `${matched.file}, application/json` : "application/json",
  };
  if (method === "POST" && route === "orders") {
    const source = validAdsHeader(req.headers.get(ADS_HEADER));
    if (source) headers[ADS_HEADER] = source;
  }
  const ip = clientIp(req);
  if (ip) headers["X-Website-Client-Ip"] = ip;
  const session = req.cookies.get(SESSION_COOKIE)?.value;
  const signedIn = Boolean(session && /^[A-Za-z0-9_-]{32,64}$/.test(session));
  if (signedIn) headers["X-Website-Session"] = session!;
  // Nothing to ask upstream for a visitor who is not signed in: "me" says so quietly (the booking
  // page asks it on every load), the orders list is refused.
  if (!signedIn && route === "me") return json(200, { email: null, expiresAt: 0, profile: null });
  if (!signedIn && route === "me/orders") return json(403, { error: "Neleista." });

  let body: string | undefined;
  if (method === "POST") {
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { error: "Per didelė užklausa." });
    if (text.length) {
      try {
        JSON.parse(text);
      } catch {
        return json(400, { error: "Neteisinga užklausa." });
      }
      body = text;
      headers["Content-Type"] = "application/json";
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return json(503, { error: "Registracijos sistema šiuo metu nepasiekiama. Bandykite vėliau." });
  }

  // A file (the invoice PDF, the calendar file) passes through as it is; an error about it is
  // JSON like any other.
  if (matched.file && upstream.ok && upstream.headers.get("content-type")?.startsWith(matched.file)) {
    const file = await upstream.arrayBuffer();
    return new NextResponse(file, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? matched.file,
        "Content-Disposition": upstream.headers.get("content-disposition") ?? "inline",
        "Cache-Control": "private, no-store",
      },
    });
  }
  let payload: unknown = null;
  const raw = await upstream.text();
  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = { error: "Netikėtas atsakymas." };
    }
  }
  // The system answers 404 while its website API is switched off: to the patient that is the
  // same as "not available yet". A 403 from the key gate would be our misconfiguration.
  if (upstream.status === 404 && (route === "catalogue" || route === "availability" || route === "vouchers/config"))
    return unavailable();

  if (route === "sign-in/verify" && upstream.ok && payload && typeof payload === "object") {
    const { token, ...rest } = payload as { token?: string; email?: string; expiresAt?: number };
    if (typeof token !== "string") return json(502, { error: "Netikėtas atsakymas." });
    return json(200, rest, (res) => {
      res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/booking",
        maxAge: SESSION_DAYS * 86_400,
      });
    });
  }
  if (route === "sign-in/out") {
    return json(200, { signedOut: true }, (res) => {
      res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/api/booking", maxAge: 0 });
    });
  }
  return json(upstream.status, payload ?? {});
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx.params);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx.params);
}
