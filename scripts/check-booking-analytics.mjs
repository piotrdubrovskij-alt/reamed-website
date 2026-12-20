// node scripts/check-booking-analytics.mjs (Node 22.18+). No requests to Google or the booking API.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/booking/ad-attribution") return next("../src/lib/booking/ad-attribution.ts", { ...context, parentURL: import.meta.url });
    return next(specifier, context);
  },
});
const {
  GA_MEASUREMENT_ID, acceptConsent, declineConsent, isBookingLink, track, trackBooking, trackOnce, trackPageView,
} = await import("../src/lib/analytics.ts");

const origin = "https://reamed.lt";
const source = origin + "/ka-gydome/test-only?secret=hidden#fragment";
for (const href of ["/rezervacija", "/rezervacija/", "/rezervacija?specialistas=test&paslauga=test", origin + "/rezervacija#time"]) {
  assert.equal(isBookingLink(href, source), true, href);
}
for (const href of ["", "#top", "?a=b", "/registracija", "/rezervacija/salygos", "/rezervacija/uzsakymas?t=hidden",
  "/rezervacija/mano-vizitai", "/rezervacija/rezultatas", "/rezervacija-test", "//example.org/rezervacija",
  "https://reamed.lt.example.org/rezervacija", "mailto:test@example.org", "tel:123", "http://["]) {
  assert.equal(isBookingLink(href, source), false, href);
}

const storage = new Map();
const scripts = [];
globalThis.window = {
  location: { origin, hostname: "reamed.lt", pathname: "/ka-gydome/test-only", href: source, reload() {} },
  localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
};
globalThis.document = {
  cookie: "", title: "hidden", referrer: "https://example.org/hidden",
  createElement: () => ({}), head: { appendChild: tag => scripts.push(tag) },
};
const commands = [];
const events = () => commands.filter(command => command[0] === "event" && command[1] !== "page_view");
const views = () => commands.filter(command => command[1] === "page_view");
trackBooking("booking_click");
declineConsent();
trackBooking("booking_specialist_selected");
assert.equal(scripts.length, 0);
assert.equal(events().length, 0);

window.dataLayer = commands;
acceptConsent();
assert.equal(commands.find(c => c[0] === "config")[2].send_page_view, false);
assert.equal(scripts.length, 1);
trackBooking("booking_click");
assert.equal(events()[0][2].page_location, origin + "/ka-gydome");
assert.equal(views().length, 1);
assert.equal(views()[0][2].page_location, origin + "/ka-gydome");
window.location.pathname = "/rezervacija";
window.location.href = origin + "/rezervacija?specialistas=hidden&paslauga=hidden";
trackPageView();
assert.equal(views().length, 2);
assert.equal(views()[1][2].page_location, origin + "/rezervacija");
for (const name of ["booking_visit_type_selected", "booking_specialist_selected", "booking_service_selected",
  "booking_slot_selected", "booking_specialist_auto", "booking_service_auto", "booking_order_created",
  "booking_payment_started", "booking_payment_retry"]) {
  trackBooking(name);
  assert.equal(events().at(-1)[1], name);
  assert.deepEqual(events().at(-1)[2], {
    send_to: GA_MEASUREMENT_ID, page_location: origin + "/rezervacija", page_referrer: "", page_title: "ReaMed",
  });
}
assert.equal(events().length, 10);
assert.doesNotMatch(JSON.stringify(events()), /hidden|test-only|purchase|transaction_id|specialistas|paslauga/);
assert.equal(storage.size, 1); // No per-step IDs or tracking storage.
const purchase = { transaction_id: "synthetic", currency: "EUR", value: 1 };
trackOnce("purchase-synthetic", "purchase", purchase);
trackOnce("purchase-synthetic", "purchase", purchase);
assert.equal(events().filter(command => command[1] === "purchase").length, 1);
assert.doesNotMatch(JSON.stringify(commands), /hidden|test-only|specialistas|paslauga/);
const prior = storage.get("reamed-consent");
storage.delete("reamed-consent");
track("phone_click");
trackPageView();
assert.equal(views().length, 2);
trackOnce("purchase-synthetic-2","purchase",purchase);
assert.equal(events().length, 11);
storage.set("reamed-consent", prior);
const tag = window.gtag;
window.gtag = () => { throw Error("blocked"); };
assert.doesNotThrow(() => trackBooking("booking_payment_started"));
window.gtag = tag;
declineConsent();
trackBooking("booking_service_selected");
assert.equal(events().length, 11);
for (const [search, referrer, medium] of [
  ["", "https://www.google.lt/search?q=hidden", "organic"],
  ["?utm_source=google&utm_medium=gbp&utm_content=hidden", "", "gbp"],
  ["?utm_source=google&utm_medium=cpc&utm_term=hidden", "https://google.com/", "cpc"],
  ["?gclid=hidden", "https://www.google.lt/", "cpc"],
  ["?rm_campaign=22980271360&rm_group=206516771967&rm_ad=834614875145", "", "cpc"],
  ["?rm_campaign=hidden", "", undefined],
  ["?utm_source=google&utm_medium=hidden", "https://www.google.com/", undefined],
  ["?utm_source=google&utm_medium=cpc&utm_source=hidden", "", undefined],
  ["", "https://www.google.com.hidden/search", undefined],
]) {
  window.location = Object.assign(new URL("/" + search, origin), { reload() {} });
  document.referrer = referrer;
  acceptConsent();
  const first = views().at(-1)[2];
  assert.equal(first.campaign_source, medium ? "google" : undefined);
  assert.equal(first.campaign_medium, medium);
  assert.equal(first.page_location, origin + "/");
  assert.equal(first.page_referrer, medium === "organic" ? "https://www.google.lt" : "");
  trackPageView();
  assert.equal(views().at(-1)[2].campaign_source, undefined);
  declineConsent();
}
assert.doesNotMatch(JSON.stringify(commands), /hidden|rm_|22980271360|206516771967|834614875145|gclid|utm_/);
console.log("PASS: consent, anonymous page views and Google channels, 10 booking events, purchase deduplication and tag failure");
