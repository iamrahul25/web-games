/**
 * Regenerates every raster icon from the brand mark.
 * Run: node scripts/generate-icons.mjs
 *
 * Outputs:
 *   src/app/favicon.ico        16/32/48 px (browsers, Google search results)
 *   src/app/apple-icon.png     180 px, full-bleed (iOS home screen)
 *   public/icon-192.png        PWA / manifest
 *   public/icon-512.png        PWA / manifest, also used as the logo in structured data
 *   public/icon-maskable-512.png  Android adaptive icon (safe-zone padded)
 * src/app/icon.svg is the hand-written source of the rounded mark.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roundedSvg = readFileSync(join(root, "src/app/icon.svg"));

// Square, full-bleed variant: iOS and Android apply their own mask.
const fullBleed = (ringScale) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#f43f5e"/>
  </linearGradient></defs>
  <rect width="64" height="64" fill="url(#g)"/>
  <circle cx="32" cy="33" r="${13 * ringScale}" fill="none" stroke="#1c1917" stroke-width="${8 * ringScale}"/>
</svg>`);

const png = (svg, size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();

/** Packs PNG buffers into a .ico container (PNG-in-ICO, supported everywhere since Vista). */
function toIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

const icoSizes = [16, 32, 48];
const ico = toIco(await Promise.all(icoSizes.map(async (size) => ({ size, data: await png(roundedSvg, size) }))));
writeFileSync(join(root, "src/app/favicon.ico"), ico);

writeFileSync(join(root, "src/app/apple-icon.png"), await png(fullBleed(1), 180));
writeFileSync(join(root, "public/icon-192.png"), await png(roundedSvg, 192));
writeFileSync(join(root, "public/icon-512.png"), await png(roundedSvg, 512));
writeFileSync(join(root, "public/icon-maskable-512.png"), await png(fullBleed(0.75), 512));

console.log("Icons written.");
