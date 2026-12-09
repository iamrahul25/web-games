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

// Square, full-bleed variant: iOS and Android apply their own mask. Same oolo controller mark as icon.svg.
const fullBleed = (markScale) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#0B0B0F"/>
  <g transform="translate(32 32) scale(${0.4 * markScale}) translate(-393.5 -151.5)">
    <circle cx="393.5" cy="151.5" r="48.75" fill="none" stroke="#FFFFFF" stroke-width="18.5"/>
    <path d="M372 143h6v5h7v6h-7v4h-6v-4h-8v-6h8z" fill="#FFFFFF"/>
    <circle cx="396" cy="132.5" r="9.5" fill="#2F80ED"/>
    <circle cx="416.5" cy="150.5" r="9.5" fill="#E53935"/>
    <circle cx="396" cy="169.5" r="9.5" fill="#F9C80E"/>
  </g>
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
