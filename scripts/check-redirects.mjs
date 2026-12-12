// Checks the old WordPress addresses and the www → reamed.lt redirects against a running
// production build, one hop at a time (redirect: "manual"), keeping the Host header that is
// being checked. Addresses on reamed.lt / www.reamed.lt are followed through the local server;
// external ones (FitKid) are only read from Location, never requested.
//
//   npm run build && (copy public and .next/static into .next/standalone) && PORT=3100 node .next/standalone/server.js
//   node scripts/check-redirects.mjs http://127.0.0.1:3100            # check, exit 1 on a failure
//   node scripts/check-redirects.mjs http://127.0.0.1:3100 --json out.json   # also save every chain
//
// Expectations: every case ends where expected, keeps its query string, has no loop, and every
// address of ReaMed reaches its final page in ONE redirect (301/308). Unknown paths stay 404,
// existing pages, robots.txt, sitemap.xml, static files and the API answer without a redirect.
// Needs Node 22.18+ (imports the TypeScript map directly).

import { readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import { legacyRedirects } from "../src/data/legacy-redirects.ts";

const base = process.argv[2] ?? "http://127.0.0.1:3100";
const jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
const maxHops = Number(process.env.MAX_HOPS ?? 1);
const SITE = "reamed.lt";
const HOSTS = [SITE, `www.${SITE}`];

// fetch() ignores a Host header, so requests go through node:http.
function get(host, path) {
  const u = new URL(base);
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: u.hostname, port: u.port, path, method: "GET", headers: { host } }, (res) => {
      res.resume();
      res.on("end", () => resolve({ status: res.statusCode, location: res.headers.location ?? null }));
    });
    req.on("error", reject);
    req.end();
  });
}

async function chain(host, path) {
  const steps = [];
  let h = host;
  let p = path;
  for (let i = 0; i < 8; i++) {
    const res = await get(h, p);
    const location = res.location;
    steps.push({ host: h, path: p, status: res.status, location });
    if (!location || res.status < 300 || res.status >= 400) return { steps, final: { url: `https://${h}${p}`, status: res.status } };
    const next = new URL(location, `https://${h}${p}`);
    if (!HOSTS.includes(next.host)) return { steps, final: { url: next.href, status: null, external: true } };
    if (steps.some((s) => s.host === next.host && s.path === next.pathname + next.search)) {
      return { steps, final: { url: next.href, status: null, loop: true } };
    }
    h = next.host;
    p = next.pathname + next.search;
  }
  return { steps, final: { url: null, status: null, tooLong: true } };
}

const abs = (dest) => (dest.startsWith("http") ? dest : `https://${SITE}${dest}`);
const sameUrl = (a, b) => a.replace(/\/$/, "") === b.replace(/\/$/, "");

// Cases from the map itself: the prefix with and without a tail, with and without a slash,
// with and without a query, on both hosts.
const cases = [];
for (const { source, destination } of legacyRedirects) {
  const stem = source.replace("/:path*", "");
  const paths = source.endsWith("/:path*") ? [stem, `${stem}/`, `${stem}/kazkas/`, `${stem}/x?utm_source=google&p=1`] : [stem, `${stem}/`, `${stem}/?utm_source=google&p=1`];
  for (const host of HOSTS) {
    for (const path of paths) {
      const q = path.includes("?") ? path.slice(path.indexOf("?")) : "";
      const expect = abs(destination);
      const external = !expect.startsWith(`https://${SITE}`);
      // FitKid keeps no query (an external destination is left as the map has it).
      cases.push({ group: "map", host, path, expect: external ? expect : expect + q, external });
    }
  }
}

// The 42 addresses from Google's sample of 12.12.2026 (scripts/redirect-cases.json): those that
// a rule covers must end where the map says; the rest are listed with what they do.
const sample = JSON.parse(readFileSync(new URL("./redirect-cases.json", import.meta.url), "utf8"));
for (const [url, , auditFinal] of sample.google) {
  const u = new URL(url);
  cases.push({ group: "google", host: u.host, path: u.pathname + u.search, expect: auditFinal ?? null, external: auditFinal ? !auditFinal.startsWith(`https://${SITE}`) : false });
}

// Required examples, query strings, Cyrillic, current pages.
for (const host of HOSTS) {
  for (const [path, expect] of sample.required) cases.push({ group: "required", host, path, expect: `https://${SITE}${expect}` });
}

// Must answer directly (no redirect on reamed.lt) or stay 404.
const direct = ["/", "/kontaktai", "/kainos", "/specialistai", "/paslaugos/kineziterapija", "/rezervacija?specialistas=piotr-dubrovskij", "/robots.txt", "/sitemap.xml", "/llms.txt", "/icon.svg", "/og/reamed-og.png"];
const notFound = ["/sitas-adresas-neegzistuoja", "/neegzistuoja/", "/_next/static/media/neegzistuoja.woff2", "/kineziterapeutas-vilniuje",
  // Exact rules (PR #81 addresses) do not swallow deeper paths.
  "/kineziterapija/kazkas", "/nugaros-skausmo-gydymas/kazkas/", "/manualine-terapija/x"];

const results = [];
let failures = 0;
const fail = (c, why) => {
  failures++;
  console.log(`FAIL ${c.host}${c.path}: ${why}`);
};

for (const c of cases) {
  const r = await chain(c.host, c.path);
  const hops = r.steps.filter((s) => s.location).length;
  results.push({ ...c, hops, steps: r.steps, final: r.final });
  if (r.final.loop || r.final.tooLong) {
    fail(c, "loop or too long");
    continue;
  }
  if (!c.expect) {
    if (r.final.status !== 404) fail(c, `expected 404, got ${r.final.status} ${r.final.url}`);
    continue;
  }
  if (!sameUrl(c.external ? r.final.url.split("?")[0] : r.final.url, c.expect)) fail(c, `ends at ${r.final.url}, expected ${c.expect}`);
  if (!c.external && r.final.status !== 200) fail(c, `final status ${r.final.status}`);
  if (r.steps.some((s) => s.location && ![301, 308].includes(s.status))) fail(c, "non-permanent redirect");
  if (hops > maxHops) fail(c, `${hops} redirects (${r.steps.map((s) => `${s.status} ${s.location}`).join(" → ")})`);
}

for (const path of direct) {
  const r = await chain(SITE, path);
  results.push({ group: "direct", host: SITE, path, hops: r.steps.length - 1, steps: r.steps, final: r.final });
  if (r.steps.length !== 1 || r.final.status !== 200) fail({ host: SITE, path }, `expected 200 without redirect, got ${r.steps.map((s) => s.status).join(" → ")}`);
}
// www of a current page: one hop to the same page on reamed.lt.
for (const path of ["/", "/kontaktai", "/specialistai/piotr-dubrovskij", "/robots.txt", "/rezervacija?specialistas=piotr-dubrovskij"]) {
  const c = { group: "www", host: `www.${SITE}`, path, expect: `https://${SITE}${path}` };
  const r = await chain(c.host, path);
  const hops = r.steps.filter((s) => s.location).length;
  results.push({ ...c, hops, steps: r.steps, final: r.final });
  if (!sameUrl(r.final.url, c.expect) || r.final.status !== 200 || hops > maxHops) fail(c, `${hops} hops to ${r.final.url} (${r.final.status})`);
}
for (const path of notFound) {
  for (const host of HOSTS) {
    const r = await chain(host, path);
    results.push({ group: "404", host, path, hops: r.steps.length - 1, steps: r.steps, final: r.final });
    if (r.final.status !== 404) fail({ host, path }, `expected 404, got ${r.final.status} at ${r.final.url}`);
  }
}
// The API is never redirected on reamed.lt (any status is fine, only not 3xx).
for (const path of ["/api/contact", "/api/booking/catalog"]) {
  const res = await fetch(base + path, { redirect: "manual", headers: { host: SITE } });
  await res.arrayBuffer();
  results.push({ group: "api", host: SITE, path, status: res.status });
  if (res.status >= 300 && res.status < 400) fail({ host: SITE, path }, `API redirected (${res.status})`);
}

if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 2));
const total = results.length;
console.log(`${total} checks, ${failures} failed (max ${maxHops} redirect${maxHops === 1 ? "" : "s"} per address)`);
process.exit(failures ? 1 : 0);
