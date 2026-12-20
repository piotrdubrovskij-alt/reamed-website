import { readConsent } from "@/lib/analytics";
import { ADS_HEADER, adsForHold } from "./ad-attribution";
import type {
  VoucherBalance,
  VoucherConfig,
  VoucherOrderCreated,
  VoucherOrderInput,
  VoucherOrderStatus,
  VoucherOrderView,
} from "@/lib/voucher/types";
import type {
  Availability,
  Catalogue,
  OrderBrief,
  OrderInput,
  OrderView,
  Profile,
} from "./types";

export class BookingError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function call<T>(method: "GET" | "POST", route: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (method === "POST" && route === "orders") {
      const source = adsForHold(readConsent() === "granted");
      if (source) headers[ADS_HEADER] = source;
    }
    res = await fetch(`/api/booking/${route}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new BookingError("network", 0);
  }
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  if (!res.ok) {
    const message =
      payload && typeof payload === "object" && typeof (payload as { error?: unknown }).error === "string"
        ? (payload as { error: string }).error
        : "";
    throw new BookingError(message, res.status);
  }
  return payload as T;
}

export const api = {
  catalogue: () => call<Catalogue>("GET", "catalogue"),
  async availability(q: { serviceId: string; specialistId: string; fromDay: string; toDay: string }, signal?: AbortSignal) {
    const data = await call<Availability>("GET", `availability?${new URLSearchParams(q)}`, undefined, signal);
    if (data.serviceId !== q.serviceId || data.specialistId !== q.specialistId ||
        data.fromDay !== q.fromDay || data.toDay !== q.toDay || !Array.isArray(data.slots)) {
      throw new BookingError("Unexpected availability", 502);
    }
    return data;
  },
  hold: (input: OrderInput) => call<OrderView>("POST", "orders", input),
  pay: (orderId: string) =>
    call<{ checkoutUrl: string; expiresAt: number; status: string }>("POST", `orders/${orderId}/pay`),
  status: (orderId: string) => call<OrderBrief>("GET", `orders/${orderId}/status`),
  order: (orderId: string, token?: string | null) =>
    call<OrderView>("GET", `orders/${orderId}${token ? `?t=${encodeURIComponent(token)}` : ""}`),
  /** The invoice PDF opens straight from the proxy (a link, not a fetch): by the order link or the session. */
  invoiceUrl: (orderId: string, token?: string | null) =>
    `/api/booking/orders/${orderId}/invoice.pdf${token ? `?t=${encodeURIComponent(token)}` : ""}`,
  /** The calendar file (.ics) for the order or one visit, by the order link or the session (0.9.24). */
  calendarUrl: (orderId: string, token?: string | null, itemId?: string) => {
    const q = new URLSearchParams();
    if (token) q.set("t", token);
    if (itemId) q.set("item", itemId);
    const query = q.toString();
    return `/api/booking/orders/${orderId}/calendar.ics${query ? `?${query}` : ""}`;
  },
  cancel: (orderId: string, itemId: string, token?: string | null) =>
    call<OrderView>("POST", `orders/${orderId}/items/${itemId}/cancel`, token ? { token } : {}),
  move: (orderId: string, itemId: string, start: number, token?: string | null) =>
    call<OrderView>("POST", `orders/${orderId}/items/${itemId}/move`, token ? { token, start } : { start }),
  requestCode: (email: string, locale: "lt" | "en") =>
    call<{ sent: boolean; expiresInMinutes: number }>("POST", "sign-in/code", { email, locale }),
  verifyCode: (email: string, code: string) =>
    call<{ email: string; expiresAt: number }>("POST", "sign-in/verify", { email, code }),
  signOut: () => call<{ signedOut: boolean }>("POST", "sign-in/out", {}),
  /** The session, if any: the proxy answers with email null when the visitor is not signed in. */
  me: () => call<{ email: string | null; expiresAt: number; profile: Profile | null }>("GET", "me"),
  myOrders: () => call<{ email: string; orders: OrderView[] }>("GET", "me/orders"),

  // Gift vouchers (15.11.2026): the same proxy, the same session cookie.
  voucherConfig: () => call<VoucherConfig>("GET", "vouchers/config"),
  voucherOrder: (input: VoucherOrderInput) => call<VoucherOrderCreated>("POST", "vouchers/orders", input),
  voucherStatus: (orderId: string) => call<VoucherOrderStatus>("GET", `orders/${orderId}/status`),
  /** The buyer's own order with the code: needs the session of the buyer's e-mail. */
  voucherOrderView: (orderId: string) => call<VoucherOrderView>("GET", `vouchers/orders/${orderId}`),
  voucherPdfUrl: (orderId: string) => `/api/booking/vouchers/orders/${orderId}/voucher.pdf`,
  voucherBalance: (code: string) =>
    call<VoucherBalance>("GET", `vouchers/balance?${new URLSearchParams({ code })}`),
};
