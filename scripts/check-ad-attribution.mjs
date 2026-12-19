// node scripts/check-ad-attribution.mjs (Node 22.18+). Synthetic orders, no network.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { ADS_HEADER, adsForHold, captureAds, validAdsHeader } from "../src/lib/booking/ad-attribution.ts";

const origin = "https://reamed.lt";
const tags = "rm_campaign=22980271360&rm_group=206516771967&rm_ad=834614875145";
const expected = "v1.22980271360.206516771967.834614875145";
const landing = "/?gclid=discard&" + tags + "&unrelated=discard";
let clock = Date.parse("2026-12-19T13:00:00Z");
Date.now = () => clock;
let nav = "navigate";
const session = new Map();
const storage = {
  getItem: key => session.get(key) ?? null,
  setItem: (key, value) => session.set(key, value),
  removeItem: key => session.delete(key),
};
let consent = "granted";
globalThis.document = { referrer: "https://example.org/" };
globalThis.window = {
  sessionStorage: storage,
  localStorage: { getItem: () => JSON.stringify({ choice: consent, at: new Date(clock).toISOString() }) },
  performance: { getEntriesByType: () => [{ type: nav }] },
  setTimeout() { return 1; }, clearTimeout() {},
};
function enter(path, granted = true, referrer = "https://example.org/", type = "navigate") {
  window.location = new URL(path, origin);
  document.referrer = referrer;
  nav = type;
  captureAds(granted);
}

enter(landing, false);
assert.equal(session.size, 0);
captureAds(true);
assert.equal(adsForHold(true), expected);
assert.equal(session.size, 1);
assert.deepEqual([...session.values()], [`${clock + 1800000}:${expected}`]);
clock += 1700000;
enter(landing, true, "", "reload");
assert.equal(adsForHold(true), expected);
enter("/rezervacija", true, origin + "/");
assert.equal(adsForHold(true), expected);
clock += 100000;
assert.equal(adsForHold(true), null);
enter(landing, true, "", "reload");
assert.equal(session.size, 0);
enter(landing);
assert.equal(adsForHold(false), null);
assert.equal(session.size, 0);
enter(landing);
captureAds(false);
assert.equal(session.size, 0);

for (const path of [
  "/", "/?utm_source=newsletter", "/?gclid=other", "/?rm_group=1", "/?" + tags + "&rm_group=123",
  "/?" + tags + "&rm_ad=2", "/?" + tags + "&rm_campaign=22980271360", "/?" + tags + "&rm_bad=x",
  "/?" + tags + "&utm_source=bing", "/?" + tags + "&msclkid=x", "/?" + tags.replace("22980271360", "4"),
  "/?" + tags.replace("206516771967", "001"), "/?" + tags.replace("206516771967", "0"), "/?" + tags + "x",
  "/?" + tags.replace("834614875145", "834614875151"), "/?" + tags.replace("834614875145", "999999999999"),
  "/?rm_campaign=22980271360&rm_group=180055723850&rm_ad=772212819777",
  "/rezervacija/rezultatas?" + tags, "/rezervacija/uzsakymas?" + tags, "/?" + tags + "&order=hidden",
]) {
  enter(landing);
  enter(path);
  assert.equal(adsForHold(true), null, path);
  assert.equal(session.size, 0, path);
}
enter(landing);
for (const [group, ad] of [
  ["206516771967", "834481798746"], ["206516772127", "834614875148"],
  ["206516772167", "834614875151"], ["206516772207", "834614875154"],
  ["206516772367", "834614875157"], ["206516771967", "834614875145"],
]) {
  enter(`/?rm_campaign=22980271360&rm_group=${group}&rm_ad=${ad}`);
  assert.equal(adsForHold(true), `v1.22980271360.${group}.${ad}`);
}
for (const bad of [null, "", expected + ".1", expected + ", " + expected, expected + "x", " " + expected,
  expected.replace("206516771967", "0"), expected.replace("206516771967", "1".repeat(20)), expected.replace("v1", "v2"),
  expected.replace("834614875145", "834614875157"), "v1.22980271360.180055723850.772212819777"]) {
  assert.equal(validAdsHeader(bad), null);
}
assert.equal(validAdsHeader(expected), expected);

// Load the real client and Next route without a build. Resolve their TypeScript aliases locally.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier === "@/lib/analytics") return next("../src/lib/analytics.ts", { ...context, parentURL: import.meta.url });
    if (specifier === "@/lib/booking/ad-attribution" || specifier === "./ad-attribution") {
      return next("../src/lib/booking/ad-attribution.ts", { ...context, parentURL: import.meta.url });
    }
    return next(specifier, context);
  },
});
const { api } = await import("../src/lib/booking/client.ts");
const { POST } = await import("../src/app/api/booking/[...path]/route.ts");
process.env.KLINIKA_API_ORIGIN = "https://clinic.invalid";
process.env.WEBSITE_API_KEY = "x".repeat(32);
let sent;
globalThis.fetch = async (url, init) => {
  if (typeof url === "string" && url.startsWith("/api/booking/")) {
    const req = new Request(origin + url, init);
    req.cookies = { get: () => undefined };
    const path = url.slice("/api/booking/".length).split("/");
    return POST(req, { params: Promise.resolve({ path }) });
  }
  assert.equal(url.origin, "https://clinic.invalid");
  sent = init;
  return Response.json({ ok: true });
};
const input = { requestId: "synthetic" };
const id = "00000000-0000-0000-0000-000000000001";
enter(landing);
window.location = new URL("/rezervacija", origin);
await api.hold(input);
assert.equal(sent.headers[ADS_HEADER], expected);
assert.equal(sent.body, JSON.stringify(input));
assert.doesNotMatch(JSON.stringify(sent), /discard|gclid|utm_|rm_group/);
await api.pay(id);
assert.equal(sent.headers[ADS_HEADER], undefined);
for (const [route, header] of [["orders", expected + ", " + expected],
  ["orders", "v1.22980271360.206516772127.834614875151"], ["orders", "v1.22980271360.180055723850.772212819777"],
  ["vouchers/orders", expected],
  ["orders/" + id + "/pay", expected], ["sign-in/code", expected]]) {
  await fetch("/api/booking/" + route, { method: "POST", headers: { [ADS_HEADER]: header }, body: "{}" });
  assert.equal(sent.headers[ADS_HEADER], undefined);
}
consent = "denied";
await api.hold(input);
assert.equal(sent.headers[ADS_HEADER], undefined);
assert.equal(session.size, 0);
consent = "granted";
Object.defineProperty(window, "sessionStorage", { get() { throw Error("blocked"); } });
enter(landing);
await api.hold(input);
assert.equal(sent.headers[ADS_HEADER], undefined);
assert.equal(sent.body, JSON.stringify(input));
console.log("PASS: consent, fixed expiry, replacement, invalid tags, isolated visits, real client and proxy, no network");
