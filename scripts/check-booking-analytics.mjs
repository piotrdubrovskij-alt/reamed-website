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
  GA_MEASUREMENT_ID, acceptConsent, declineConsent, enterForm, isBookingLink, keepUnfinished, leaveForm, loadGoogleTag,
  stopAnalytics, track, trackBooking, trackOnce,
  trackPageView,
} = await import("../src/lib/analytics.ts");

const origin = "https://reamed.lt";
const source = origin + "/ka-gydome/test-only?secret=hidden#fragment";
for (const href of ["/rezervacija", "/rezervacija/", "/rezervacija?specialistas=test&paslauga=test", origin + "/rezervacija#time",
  "/rezervacija/paslauga/test", "/rezervacija/paslauga/test?specialistas=test&laikas=1"]) {
  assert.equal(isBookingLink(href, source), true, href);
}
for (const href of ["", "#top", "?a=b", "/registracija", "/rezervacija/salygos", "/rezervacija/uzsakymas?t=hidden",
  "/rezervacija/mano-vizitai", "/rezervacija/rezultatas", "/rezervacija-test", "//example.org/rezervacija",
  "/paslaugos/test", "/rezervacija/paslauga", "/rezervacija/paslauga/test/more", "/vizitas/test/rezervacija",
  "#registracija", "#specialistai",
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

// AI assistants keep their own name: the label of the link or the referrer's host, nothing guessed.
for (const [search, referrer, source, medium, referred] of [
  ["?utm_source=chatgpt.com", "", "chatgpt.com", undefined, ""],
  ["?utm_source=ChatGPT.com&utm_medium=ai-assistant&utm_term=hidden", "https://chatgpt.com/c/hidden", "chatgpt.com", "ai-assistant", ""],
  ["", "https://www.perplexity.ai/search?q=hidden", undefined, undefined, "https://perplexity.ai"],
  ["", "https://chat.openai.com/hidden", undefined, undefined, "https://chatgpt.com"],
  ["?utm_source=chatgpt.com&utm_medium=hidden", "", undefined, undefined, ""],
  ["?utm_source=chatgpt.com&fbclid=hidden", "", undefined, undefined, ""],
  ["?utm_source=hidden-ai&utm_medium=ai-assistant", "", undefined, undefined, ""],
  ["?utm_source=constructor", "", undefined, undefined, ""],
  ["", "http://chatgpt.com/hidden", undefined, undefined, ""],
  ["", "https://chatgpt.com.hidden.example/", undefined, undefined, ""],
]) {
  window.location = Object.assign(new URL("/" + search, origin), { reload() {} });
  document.referrer = referrer;
  acceptConsent();
  const first = views().at(-1)[2];
  assert.equal(first.campaign_source, source, search + referrer);
  assert.equal(first.campaign_medium, medium, search + referrer);
  assert.equal(first.page_referrer, referred, search + referrer);
  assert.equal(first.page_location, origin + "/");
  declineConsent();
}

// The pages below /rezervacija are not the form: fixed paths of their own, never the query.
for (const [path, seen] of [
  ["/rezervacija/rezultatas?order=hidden&result=success", "/rezervacija/rezultatas"],
  ["/rezervacija/uzsakymas?t=hidden", "/rezervacija/uzsakymas"],
  ["/rezervacija/mano-vizitai", "/rezervacija/mano-vizitai"],
  ["/rezervacija/salygos#hidden", "/rezervacija/salygos"],
  ["/rezervacija/hidden-page", "/"],
  ["/rezervacija/constructor", "/"],
  ["/rezervacija/rezultatas/hidden", "/rezervacija/rezultatas"],
  // A service page, and its form on a page of its own: that one is the form.
  ["/paslaugos/hidden?gclid=hidden", "/paslaugos"],
  ["/rezervacija/paslauga/hidden?specialistas=hidden&vizitas=hidden&laikas=hidden", "/rezervacija"],
]) {
  window.location = Object.assign(new URL(path, origin), { reload() {} });
  document.referrer = "";
  acceptConsent();
  assert.equal(views().at(-1)[2].page_location, origin + seen, path);
  trackBooking("booking_payment_retry");
  assert.equal(events().at(-1)[2].page_location, origin + seen, path);
  declineConsent();
}

// That page in a new tab: the ad's tags in its address, or the address of the service page it was opened from.
const ad = "rm_campaign=22980271360&rm_group=206516771967&rm_ad=834614875145";
for (const [query, from, medium] of [
  ["?vizitas=hidden&" + ad, origin + "/paslaugos/hidden?gclid=hidden", "cpc"],
  ["?vizitas=hidden", origin + "/paslaugos/hidden?" + ad, "cpc"],
  ["?vizitas=hidden", origin + "/paslaugos/hidden?gclid=hidden", "cpc"],
  ["?vizitas=hidden", origin + "/paslaugos/hidden", undefined],
  ["?vizitas=hidden", origin + "/paslaugos/hidden-other?gclid=hidden", undefined],
  ["?vizitas=hidden", "https://hidden.example/paslaugos/hidden?gclid=hidden", undefined],
]) {
  window.location = Object.assign(new URL("/rezervacija/paslauga/hidden" + query, origin), { reload() {} });
  document.referrer = from;
  const before = views().length;
  acceptConsent();
  assert.equal(loadGoogleTag(), false); // Consent reported again by another tab.
  assert.equal(views().length, before + 1);
  const { page_location, page_referrer, campaign_source, campaign_medium } = views().at(-1)[2];
  assert.deepEqual([page_location, page_referrer, campaign_source, campaign_medium],
    [origin + "/rezervacija", "", medium && "google", medium], query + from);
  declineConsent();
}

// The form in the panel of another page: one view «/rezervacija» per form, after it is shown.
const at = path => { window.location = Object.assign(new URL(path, origin), { reload() {} }); };
const last = () => commands.at(-1);
at("/paslaugos/hidden-page?hidden=1");
acceptConsent();
let seen = views().length;
assert.equal(views().at(-1)[2].page_location, origin + "/paslaugos");
trackBooking("booking_click"); // The click alone is not a view of the form.
assert.equal(views().length, seen);
assert.equal(events().at(-1)[2].page_location, origin + "/paslaugos");
enterForm(1);
assert.equal(views().length, seen + 1);
assert.deepEqual(views().at(-1)[2], {
  send_to: GA_MEASUREMENT_ID, page_location: origin + "/rezervacija", page_referrer: "", page_title: "ReaMed",
});
trackBooking("booking_visit_type_selected");
assert.equal(events().at(-1)[2].page_location, origin + "/rezervacija");
leaveForm(); // Folded: the page is the page again, and no view is added.
assert.deepEqual(Array.from(last()), ["set", { page_location: origin + "/paslaugos", page_referrer: "", page_title: "ReaMed" }]);
track("phone_click");
assert.equal(events().at(-1)[2].page_location, origin + "/paslaugos");
enterForm(1); // The same form again, also after «back».
enterForm(1);
trackBooking("booking_slot_selected");
assert.equal(events().at(-1)[2].page_location, origin + "/rezervacija");
assert.equal(views().length, seen + 1);
at("/kontaktai"); // Leaving the page without folding: the form's path does not follow.
trackPageView();
assert.equal(views().at(-1)[2].page_location, origin + "/kontaktai");
assert.equal(views().length, seen + 2);
leaveForm();
enterForm(2); // Another form is another opening.
assert.equal(views().length, seen + 3);
assert.equal(views().at(-1)[2].page_location, origin + "/rezervacija");
leaveForm();
declineConsent();

// No consent: nothing. Consent given elsewhere while the form is open: the first view is the form's, once.
at("/ka-gydome/hidden-page");
seen = views().length;
enterForm(3);
trackBooking("booking_click");
assert.equal(views().length, seen);
acceptConsent();
assert.equal(views().length, seen + 1);
assert.equal(views().at(-1)[2].page_location, origin + "/rezervacija");
leaveForm();
enterForm(3);
assert.equal(views().length, seen + 1);
leaveForm();
at("/rezervacija"); // The booking page itself: one view by the path, none from a form resumed on it.
trackPageView();
enterForm(3);
assert.equal(views().length, seen + 2);
leaveForm();
declineConsent();

// Consent withdrawn. Without a booking in progress the page reloads, as before. With an unfinished form it
// stays: Google's own switch is set, cookies go, and this document sends and loads nothing more, also after
// consent is given again (no second tag, no repeated views). Last block: the silence lasts until a page load.
let reloads = 0;
at("/paslaugos/test-only");
window.location.reload = () => { reloads += 1; };
const disabled = () => window["ga-disable-" + GA_MEASUREMENT_ID];
delete window["ga-disable-" + GA_MEASUREMENT_ID]; // The earlier withdrawals above "reloaded" the page.
acceptConsent();
assert.equal(disabled(), undefined);
declineConsent();
assert.equal(reloads, 1);
assert.equal(disabled(), true);
delete window["ga-disable-" + GA_MEASUREMENT_ID]; // What the reload does.
const done = keepUnfinished();
done(); done(); // Taking the mark back twice counts once.
acceptConsent();
declineConsent();
assert.equal(reloads, 2, "a finished form does not hold the page");
delete window["ga-disable-" + GA_MEASUREMENT_ID];

window.location.reload = () => { reloads += 1; };
acceptConsent();
const release = keepUnfinished();
enterForm(7);
document.cookie = "_ga=GA1.1.test; _ga_MLXMMHFZZY=GS1.1.test; _gcl_au=1.1.test; reamed=keep";
const cleared = [];
Object.defineProperty(document, "cookie", { configurable: true, get: () => "_ga=GA1.1.test; _gcl_au=1.1.test; reamed=keep", set: value => cleared.push(value) });
const tags = scripts.length, sent = commands.length;
stopAnalytics(); // As from another tab: the storage event calls this.
storage.set("reamed-consent", JSON.stringify({ choice: "denied", at: new Date().toISOString() }));
assert.equal(reloads, 2, "an unfinished booking is not reloaded");
assert.equal(disabled(), true);
assert.deepEqual(Array.from(commands.at(-1)).slice(0, 2), ["consent", "update"]);
assert.equal(commands.at(-1)[2].analytics_storage, "denied");
assert.equal(commands.at(-1)[2].ad_storage, "denied");
assert.ok(cleared.some(c => c.startsWith("_ga=;")) && cleared.some(c => c.startsWith("_gcl_au=;")));
assert.ok(!cleared.some(c => c.startsWith("reamed=")));
// A repeated withdrawal may repeat the denial to the tag; nothing else may follow.
const besidesDenial = () => commands.filter(c => !(c[0] === "consent" && c[1] === "update" && c[2].analytics_storage === "denied" && c[2].ad_storage === "denied")).length;
assert.equal(commands.length, sent + 1);
const quiet = besidesDenial();
const nothing = label => {
  trackBooking("booking_slot_selected"); track("phone_click"); trackPageView(); enterForm(7); leaveForm(); enterForm(8);
  trackOnce("purchase-quiet-" + label, "purchase", purchase); loadGoogleTag();
  assert.equal(besidesDenial(), quiet, label);
  assert.equal(scripts.length, tags, label);
  assert.equal(disabled(), true, label);
};
nothing("after the withdrawal");
declineConsent();
nothing("withdrawn again");
assert.equal(reloads, 2);
acceptConsent();
nothing("consent given again in the same document");
acceptConsent();
nothing("and once more");
release();
nothing("the form is finished, the document stays quiet until the next load");
declineConsent();
assert.equal(reloads, 2, "nothing left to reload for");

assert.doesNotMatch(JSON.stringify(commands), /hidden|rm_|22980271360|206516771967|834614875145|gclid|utm_/);
console.log("PASS: consent, anonymous page views, Google and AI-assistant channels, booking child paths, one form view per form, 10 booking events, purchase deduplication, tag failure, withdrawal with an unfinished booking");
