#!/usr/bin/env node
// Checks the server HTML of the main pages: HTTP 200, one <h1>, own title/description/canonical/og:url,
// no noindex, valid JSON-LD, internal links as plain <a href> (no www, UTM or trailing slash), no link inside a link,
// and the links each page must carry. Then every /ka-gydome/* page of the sitemap: one <h1>, own canonical and the
// first step of the booking form in the article (one question, two answers). Service pages: one specialists' block each (the
// header's «Rinktis laiką» jumps to it), and on a page of the unified template (data field `unified`) every booking link
// leads to the page's own form, which is noindex and outside the sitemap. No dependencies.
//
//   npm run build && npx next start -p 3101
//   node scripts/check-seo-pages.mjs http://127.0.0.1:3101
//
// Also reads the price list as plain text, the way a crawler without JavaScript or CSS gets it, and
// /llms.txt: every package row must read "5 kartai × 65 € = 325 €" (numbers from src/data/prices.ts),
// and the online booking address must be /rezervacija. Needs Node 22.18+ (imports prices.ts).
//
// Exit code 1 if anything fails. Prints one line per page and the sitemap size.

import { formatCount, formatPrice, getPricedService, priceGroups, specialistVisit } from "../src/data/prices.ts";
import { getSection, SECTIONS } from "../src/content/sections.ts";

const base = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");

const SPECIALISTS = ["piotr-dubrovskij", "kotryna-kairyte", "mangirdas-kazacenko", "erikas-jatkauskas"];
const SERVICE_LINKS = {
  "piotr-dubrovskij": ["kineziterapija", "manualine-terapija", "osteopatija", "sporto-reabilitacija"],
  "kotryna-kairyte": ["kineziterapija", "sporto-reabilitacija", "pooperacine-reabilitacija"],
  "mangirdas-kazacenko": ["kineziterapija", "manualine-terapija", "gydomasis-masazas", "pooperacine-reabilitacija"],
  "erikas-jatkauskas": ["kineziterapija", "gydomasis-masazas", "sporto-reabilitacija"],
};

/** path → { h1, links that must be in the HTML, links that must not } */
const PAGES = {
  "/": { h1: "Kineziterapijos klinika Vilniuje", must: ["/specialistai", ...SPECIALISTS.map((s) => `/specialistai/${s}`)] },
  "/specialistai": {
    h1: "Kineziterapeutai Vilniuje",
    title: "Kineziterapeutai Vilniuje | ReaMed",
    must: [
      ...SPECIALISTS.map((s) => `/specialistai/${s}`),
      ...Object.values(SERVICE_LINKS).flat().map((s) => `/paslaugos/${s}`),
    ],
  },
  "/paslaugos/kineziterapija": { h1: "Kineziterapija Vilniuje", must: ["/specialistai", "/rezervacija"] },
  "/paslaugos/manualine-terapija": {
    h1: "Manualinė terapija Vilniuje",
    must: ["/specialistai", "#specialistai", "/rezervacija/paslauga/manualine-terapija"],
  },
  "/paslaugos/sporto-reabilitacija": {
    h1: "Sporto reabilitacija Vilniuje",
    must: ["/specialistai", "/rezervacija", "/ka-gydome/ciurnos-patempimas"],
  },
  "/paslaugos/pooperacine-reabilitacija": {
    h1: "Pooperacinė reabilitacija Vilniuje",
    must: ["/specialistai", "/rezervacija", "/ka-gydome/reabilitacija-po-kryzminio-raiscio-operacijos"],
  },
  "/kainos": {
    h1: "Kainos",
    must: [
      "/paslaugos/kineziterapija",
      "/paslaugos/manualine-terapija",
      "/paslaugos/sporto-reabilitacija",
      "/paslaugos/pooperacine-reabilitacija",
    ],
  },
};
const operations = getSection("atsistatymas-po-operaciju");
const topicLinks = operations.topics.map(({ page }) => `/ka-gydome/${page}`);
const entrances = [`/ka-gydome/${operations.slug}`, "/paslaugos/pooperacine-reabilitacija"];
const pickers = ["/", "/ka-gydome", ...entrances];
PAGES["/ka-gydome"] = { h1: "Ką gydome", must: [entrances[0]] };
PAGES[entrances[0]] = { h1: operations.pageTitle, must: ["/rezervacija"] };
for (const path of pickers) PAGES[path].must.push(...topicLinks);
// The short lists of «Ką gydome» hide topics behind a button, but every page stays linked in the HTML.
const sectionLinks = SECTIONS.filter((s) => s !== operations).flatMap((s) => [s.slug, ...s.topics.map((t) => t.page)]);
for (const path of ["/", "/ka-gydome"]) PAGES[path].must.push(...new Set(sectionLinks.map((slug) => `/ka-gydome/${slug}`)));
for (const path of topicLinks) PAGES[path] = { must: ["/rezervacija", entrances[0]] };
for (const s of SPECIALISTS) {
  PAGES[`/specialistai/${s}`] = {
    must: [`/rezervacija?specialistas=${s}`, "/specialistai", ...SERVICE_LINKS[s].map((x) => `/paslaugos/${x}`)],
  };
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html, attr, name) =>
  decode(html.match(new RegExp(`<meta[^>]*${attr}="${name}"[^>]*content="([^"]*)"`))?.[1] ?? "");

/** Nested <a>: walk open/close tags of <a>. */
function nestedLinks(html) {
  let depth = 0;
  for (const m of html.matchAll(/<(\/?)a(?=[\s>])/g)) {
    depth += m[1] ? -1 : 1;
    if (depth > 1) return true;
  }
  return false;
}

let failed = 0;
const titles = new Map();
const descriptions = new Map();
let pickerTopics;
const pickerTargets = new Set();

for (const [path, want] of Object.entries(PAGES)) {
  const res = await fetch(base + path, { redirect: "manual" });
  const html = await res.text();
  const errors = [];
  if (res.status !== 200) errors.push(`HTTP ${res.status}`);

  const h1s = [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => decode(m[0].replace(/<[^>]+>/g, "")).trim());
  if (h1s.length !== 1) errors.push(`${h1s.length} × h1`);
  if (want.h1 && h1s[0] !== want.h1) errors.push(`h1 «${h1s[0]}»`);

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = meta(html, "name", "description");
  if (want.title && title !== want.title) errors.push(`title «${title}»`);
  if (description.length < 110 || description.length > 160) errors.push(`description ${description.length} zn.`);
  if (titles.has(title)) errors.push(`title as on ${titles.get(title)}`);
  if (descriptions.has(description)) errors.push(`description as on ${descriptions.get(description)}`);
  titles.set(title, path);
  descriptions.set(description, path);

  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const ogUrl = meta(html, "property", "og:url");
  const own = `https://reamed.lt${path === "/" ? "" : path}`;
  if (canonical !== own && canonical !== `${own}/`) errors.push(`canonical ${canonical}`);
  if (ogUrl !== own && ogUrl !== `${own}/`) errors.push(`og:url ${ogUrl}`);
  if (/<meta[^>]*name="robots"[^>]*noindex/.test(html)) errors.push("noindex");

  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      errors.push("JSON-LD does not parse");
    }
  }

  const hrefs = new Set([...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => decode(m[1])));
  for (const h of want.must ?? []) if (!hrefs.has(h)) errors.push(`no <a href="${h}">`);
  if (pickers.includes(path)) {
    const topics = [...html.matchAll(/data-operation="([^"]+)"/g)].map((m) => m[1]);
    if (topics.length !== topicLinks.length || !operations.topics.every(({ page }) => topics.includes(page))) {
      errors.push("missing or duplicate operation in picker");
    }
    const rows = [...html.matchAll(/<li\b[^>]*data-topic="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
    const keys = rows.map(([, slug]) => slug).join("|");
    pickerTopics ??= keys;
    if (rows.length !== 39 || keys !== pickerTopics) errors.push("missing or inconsistent picker rows");
    for (const [item, slug, row] of rows) {
      // Only the icon is decorative. A hidden href behind a topic button is not a direct link.
      const markup = item.replace(/<svg\b[\s\S]*?<\/svg>/g, "");
      const link = row.match(/<a\b[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
      if (!link || markup.match(/<a\b/g)?.length !== 1 || /<button\b|\b(hidden|sr-only|invisible)\b|display:\s*none|visibility:\s*hidden/i.test(markup)) {
        errors.push(`expected one visible picker link: ${slug}`);
        continue;
      }
      const label = decode(link[2].replace(/<[^>]+>/g, "")).trim();
      if (slug === "contact" || row.trim() !== link[0] || link[1] !== `/ka-gydome/${slug}` || !label) {
        errors.push(`invalid direct picker link: ${slug}`);
      } else if (slug === "reabilitacija-po-menisko-operacijos" && label !== "Po menisko operacijos") {
        errors.push(`wrong picker label: ${label}`);
      }
      pickerTargets.add(`/ka-gydome/${slug}`);
    }
    if (pickerTargets.size !== 39) errors.push("expected 39 distinct picker destinations");
    for (const href of topicLinks) {
      const slug = href.split("/").pop();
      if (rows.filter(([, key]) => key === slug).length !== 1) errors.push(`expected one row for ${slug}`);
    }
  }
  for (const h of hrefs) {
    if (!h.startsWith("/") || h.startsWith("//")) continue;
    if (/utm_/.test(h)) errors.push(`UTM in ${h}`);
    const p = h.split(/[?#]/)[0];
    if (p.length > 1 && p.endsWith("/")) errors.push(`trailing slash ${h}`);
  }
  if ([...hrefs].some((h) => /^https?:\/\/(www\.)?reamed\.lt/.test(h))) errors.push("absolute reamed.lt link");
  if (nestedLinks(html)) errors.push("<a> inside <a>");

  console.log(`${errors.length ? "FAIL" : "ok  "} ${path}  h1=«${h1s[0] ?? ""}»  title=«${title}»${errors.length ? "  → " + errors.join("; ") : ""}`);
  if (errors.length) failed++;
}

// Price list as plain text: tags removed WITHOUT adding spaces (the worst case for glued numbers).
const plain = (html) =>
  decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, ""))
    .replace(/&nbsp;|&#160;|\u00a0/g, " ")
    .replace(/\s+/g, " ");
const packs = priceGroups.flatMap((g) => g.services).flatMap((s) => (s.packs ?? []).map((p) => ({ s, p })));
for (const [path, lang] of [["/kainos", "lt"], ["/paslaugos/kineziterapija", "lt"]]) {
  const text = plain(await (await fetch(base + path)).text());
  const errors = [];
  const here = path === "/kainos" ? packs : packs.filter(({ s }) => s.id === "kineziterapija");
  for (const { p } of here) {
    const want = `${formatCount(p.count, lang)} × ${formatPrice(p.unit, lang)} = ${formatPrice(p.total, lang)}`.replace(/\u00a0/g, " ");
    if (!text.includes(want)) errors.push(`no «${want}»`);
  }
  const glued = text.match(/\d €\d+ €/);
  if (glued) errors.push(`glued prices «${glued[0]}»`);
  console.log(`${errors.length ? "FAIL" : "ok  "} ${path} price text (${here.length} package rows)${errors.length ? "  → " + errors.join("; ") : ""}`);
  if (errors.length) failed++;
}

// /llms.txt: the booking address and the three prices people ask about, from prices.ts.
{
  const text = await (await fetch(`${base}/llms.txt`)).text();
  const errors = [];
  if (!text.includes("https://reamed.lt/rezervacija")) errors.push("no https://reamed.lt/rezervacija");
  if (text.includes("/registracija")) errors.push("still names /registracija");
  for (const s of [getPricedService("pirmasis-vizitas"), getPricedService("kineziterapija"), specialistVisit.service]) {
    const want = `${s.duration.lt}, ${formatPrice(s.price, "lt")}`;
    if (!text.includes(want) || !text.includes(s.id === "piotr" ? s.name.lt : "")) errors.push(`no «${want}» (${s.id})`);
  }
  console.log(`${errors.length ? "FAIL" : "ok  "} /llms.txt booking address and prices${errors.length ? "  → " + errors.join("; ") : ""}`);
  if (errors.length) failed++;
}

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`sitemap.xml: ${urls.length} URL`);
for (const path of [...entrances, ...pickerTargets]) {
  if (urls.filter((url) => url === "https://reamed.lt" + path).length !== 1) {
    console.error("Missing or duplicate sitemap URL", path);
    failed++;
  }
}

// Every problem page: one <h1>, its own canonical, and the first step of the booking form in the article itself.
// A link to /rezervacija alone would also pass with the old button, so the question is checked as such: exactly one
// visible group `data-booking-start`, in it the two answers (first_visit, returning) as real links that work
// without JavaScript, and no other booking link between the heading and the question.
const HIDDEN = /\shidden(?=[\s>=])|\b(sr-only|invisible)\b|display:\s*none|visibility:\s*hidden/i;
function bookingStart(html) {
  const groups = [...html.matchAll(/<div\b[^>]*\sdata-booking-start\b[^>]*>/g)];
  if (groups.length !== 1) return `${groups.length} × data-booking-start`;
  const [group] = groups;
  if (HIDDEN.test(group[0]) || !/role="group"/.test(group[0])) return "the booking question is hidden or not a group";
  const label = group[0].match(/aria-labelledby="([^"]+)"/)?.[1];
  const question = label && html.match(new RegExp(`<p\\b[^>]*id="${label}"[^>]*>([\\s\\S]*?)</p>`))?.[1].replace(/<[^>]+>/g, "").trim();
  if (!question) return "the booking question has no text";
  const answers = [...html.matchAll(/<a\b[^>]*\sdata-visit="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  if (answers.map((a) => a[1]).join() !== "first_visit,returning") return `answers «${answers.map((a) => a[1]).join()}»`;
  for (const [tag, type, inner] of answers) {
    const open = tag.slice(0, tag.indexOf(">") + 1);
    if (!/\shref="\/rezervacija(\?specialistas=[a-z-]+)?"/.test(open)) return `${type}: not a link to /rezervacija`;
    if (HIDDEN.test(open) || !inner.replace(/<[^>]+>/g, "").trim()) return `${type}: hidden or without text`;
  }
  if (answers[0].index < group.index) return "answers stand outside the question";
  const lead = html.slice(html.indexOf("<h1"), group.index);
  if (/<a\b[^>]*\shref="\/rezervacija/.test(lead)) return "a booking button stands before the question";
  return null;
}
const articles = urls.filter((url) => url.startsWith("https://reamed.lt/ka-gydome/")).map((url) => url.slice("https://reamed.lt".length));
let brokenArticles = 0;
for (const path of articles) {
  const res = await fetch(base + path, { redirect: "manual" });
  const html = await res.text();
  const errors = [];
  if (res.status !== 200) errors.push(`HTTP ${res.status}`);
  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) errors.push(`${h1} × h1`);
  if (html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] !== `https://reamed.lt${path}`) errors.push("canonical");
  const start = bookingStart(html);
  if (start) errors.push(start);
  if (errors.length) {
    console.error(`FAIL ${path}  → ${errors.join("; ")}`);
    brokenArticles++;
  }
}
console.log(`${brokenArticles ? "FAIL" : "ok  "} /ka-gydome/*: ${articles.length} pages, one h1, own canonical, one booking question with two answers`);
if (brokenArticles || articles.length < new Set([...topicLinks, ...sectionLinks.map((slug) => `/ka-gydome/${slug}`)]).size) failed++;

// Service pages. The header's button jumps to #specialistai, so each of them has that block once. On a page of the unified
// template (it has `data-service-actions`) no booking link may lead to /rezervacija, which lists every specialist: the
// address counts in a new tab and without JavaScript. Its form on a page of its own stays out of the index.
const services = urls.filter((url) => url.startsWith("https://reamed.lt/paslaugos/")).map((url) => url.slice("https://reamed.lt".length));
let unified = 0;
for (const path of services) {
  const html = await (await fetch(base + path, { redirect: "manual" })).text();
  const errors = [];
  const team = html.match(/\sid="specialistai"/g)?.length ?? 0;
  if (team !== 1) errors.push(`${team} × id="specialistai"`);
  const hrefs = [...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => decode(m[1]));
  if (hrefs.filter((h) => h === "#specialistai").length < 1) errors.push("the header does not jump to the specialists");
  if (/<meta[^>]*name="robots"[^>]*noindex/.test(html)) errors.push("noindex");
  let own = 0;
  if (html.includes("data-service-actions")) {
    unified++;
    const form = `/rezervacija/paslauga/${path.split("/").pop()}`;
    const booking = hrefs.filter((h) => h.startsWith("/rezervacija") && h !== "/rezervacija/salygos");
    const foreign = booking.filter((h) => h !== form && !h.startsWith(`${form}?`));
    own = booking.length - foreign.length;
    if (foreign.length) errors.push(`booking link to ${foreign.join(", ")}`);
    if (own < 4) errors.push("booking buttons are missing");

    const res = await fetch(base + form, { redirect: "manual" });
    const page = await res.text();
    if (res.status !== 200) errors.push(`${form}: HTTP ${res.status}`);
    if (meta(page, "name", "robots") !== "noindex, follow") errors.push(`${form}: not noindex, follow`);
    if (urls.includes(`https://reamed.lt${form}`)) errors.push(`${form}: in the sitemap`);
  }
  console.log(`${errors.length ? "FAIL" : "ok  "} ${path}: one specialists' block${own ? `, ${own} booking links to its own form` : ""}${errors.length ? "  → " + errors.join("; ") : ""}`);
  if (errors.length) failed++;
}
if (!unified) {
  console.error("FAIL no service page on the unified template");
  failed++;
}
if (process.argv.includes("--sitemap")) console.log(urls.join("\n"));

process.exit(failed ? 1 : 0);
