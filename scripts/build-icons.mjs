// Builds every site icon (browser tab, Google search result, phone home screen) from one mark:
// the ReaMed hands in white on the teal #7DB9B5, as in the Google Ads logo (Piotr 20.12.2026,
// replacing the letter R). Hands: the thicker small-size path of public/brand/reamed-icon-small-*.svg.
// The hands fit inside the inscribed circle, because Google crops the icon to a circle in search results.
// Run: node scripts/build-icons.mjs  →  public/favicon.svg, src/app/icon.svg, favicon.ico (public and
// src/app), icon-48/192/512.png, apple-touch-icon.png
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const TEAL = "#7DB9B5";
const HANDS = "#FFFFFF";
const HANDS_WIDTH = 78; // of 100: 78 × 52 has a diagonal of 94, inside the circle

const root = (p) => new URL(`../${p}`, import.meta.url).pathname;
const source = await readFile(root("public/brand/reamed-icon-small-mint.svg"), "utf8");
const d = source.match(/<path[^>]*\sd="([^"]+)"/)[1];

// Bounding box of that path in its own units (measured with getBBox in Chromium).
const box = { x: 113.709, y: 25.059, w: 125.583, h: 83.488 };
const s = HANDS_WIDTH / box.w;
const tx = 50 - s * (box.x + box.w / 2);
const ty = 50 - s * (box.y + box.h / 2);
const f = (n) => Number(n.toFixed(4));

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
  `<rect width="100" height="100" fill="${TEAL}"/>` +
  `<path fill="${HANDS}" transform="matrix(${f(s)} 0 0 ${f(s)} ${f(tx)} ${f(ty)})" d="${d}"/></svg>\n`;

await writeFile(root("public/favicon.svg"), svg);
await writeFile(root("src/app/icon.svg"), svg);

const png = (size) =>
  sharp(Buffer.from(svg), { density: Math.max(72, (72 * size) / 100) * 4 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

for (const [file, size] of [
  ["public/icon-48.png", 48],
  ["public/icon-192.png", 192],
  ["public/icon-512.png", 512],
  ["public/apple-touch-icon.png", 180],
]) {
  await writeFile(root(file), await png(size));
}

// favicon.ico with PNG images inside (16, 32, 48), as every current browser and Google read it.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(size, e);
  header.writeUInt8(size, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
const ico = Buffer.concat([header, ...images]);
await writeFile(root("public/favicon.ico"), ico);
await writeFile(root("src/app/favicon.ico"), ico);

console.log("icons: favicon.svg, icon.svg, favicon.ico, icon-48/192/512.png, apple-touch-icon.png");
