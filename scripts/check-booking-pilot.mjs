// Run from the repository root after npm run build. Inspect the pre-rendered HTML without JS or HTTP.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FIRST_VISIT, specialistVisit, formatPrice } from "../src/data/prices.ts";

const pilot = new Set([
  "reabilitacija-po-menisko-operacijos",
  "reabilitacija-po-kelio-artroskopijos",
  "reabilitacija-po-kryzminio-raiscio-operacijos",
  "ciurnos-patempimas",
]);
const text = (s) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const facts = (s) => text(s.duration + ", " + formatPrice(s.price, "lt"));
let pages = 0;
let links = 0;
for (const section of ["ka-gydome", "paslaugos"]) {
  const dir = ".next/server/app/" + section;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    pages++;
    const html = readFileSync(dir + "/" + file, "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    const hero = html.match(/<section aria-labelledby="h1"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    const team = html.match(/<section aria-labelledby="komanda-h"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(hero && team, file + " missing hero or team");
    const booking = [...team.matchAll(/<a\b([^>]*?)href="\/rezervacija\?specialistas=([^"]+)"([^>]*)>/g)];
    const slug = file.slice(0, -5);
    if (section !== "ka-gydome" || !pilot.delete(slug)) {
      assert.equal(booking.length, 0, file);
      if (section === "ka-gydome") assert.ok(!text(hero).includes("Pirmasis vizitas – " + facts(FIRST_VISIT)), file);
      continue;
    }
    assert.ok(hero.includes('href="/rezervacija"') && hero.includes('href="tel:'), file);
    assert.ok(text(hero).includes("Pirmasis vizitas – " + facts(FIRST_VISIT)), file);
    assert.ok(text(hero).includes("Individualus vizitas pas Piotrą Dubrovskij – " + facts(specialistVisit.service)), file);
    const profiles = [...team.matchAll(/<a [^>]*href="\/specialistai\/([^"]+)"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/g)];
    assert.ok(profiles.length > 0, file);
    assert.deepEqual(booking.map((a) => a[2]), profiles.map((a) => a[1]), file);
    assert.ok(!/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<a\b/.test(team), file + " nested links");
    for (const [i, a] of booking.entries()) {
      assert.ok((a[1] + a[3]).includes('aria-label="Rinktis laiką – ' + profiles[i][2] + '"'), file);
      links++;
    }
  }
}
assert.deepEqual([...pilot], [], "Missing pilot pages");
console.log("OK", pages, "article/service pages,", links, "matching specialist links");
