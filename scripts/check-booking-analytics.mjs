// node scripts/check-booking-analytics.mjs (Node 22.18+). No requests to Google or the booking API.
import assert from "node:assert/strict";
import {
  GA_MEASUREMENT_ID, acceptConsent, declineConsent, isBookingLink, trackBooking, trackOnce,
} from "../src/lib/analytics.ts";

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
const events = () => (window.dataLayer ?? []).filter(command => command[0] === "event");
trackBooking("booking_click");
declineConsent();
trackBooking("booking_specialist_selected");
assert.equal(scripts.length, 0);
assert.equal(events().length, 0);

acceptConsent();
assert.equal(scripts.length, 1);
trackBooking("booking_click");
assert.equal(events()[0][2].page_location, origin + "/ka-gydome");
window.location.pathname = "/rezervacija";
window.location.href = origin + "/rezervacija?specialistas=hidden&paslauga=hidden";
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
const tag = window.gtag;
window.gtag = () => { throw Error("blocked"); };
assert.doesNotThrow(() => trackBooking("booking_payment_started"));
window.gtag = tag;
declineConsent();
trackBooking("booking_service_selected");
assert.equal(events().length, 11);
console.log("PASS: internal links, consent, safe context, 10 events, paid deduplication and tag failure");
