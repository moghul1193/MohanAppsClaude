// Generate simple PWA / Apple touch icons with no external deps.
// Solid accent-green background with a white circular "MG" mark.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
import { Buffer } from "node:buffer";

mkdirSync("public", { recursive: true });

const ACCENT = [34, 197, 94, 255]; // #22c55e
const DARK = [10, 10, 11, 255]; // #0a0a0b
const WHITE = [255, 255, 255, 255];

function makePng(width, height, paint) {
  const rowSize = width * 4 + 1;
  const raw = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    raw[y * rowSize] = 0; // filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const o = y * rowSize + 1 + x * 4;
      const [r, g, b, a] = paint(x, y);
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = a;
    }
  }
  const compressed = deflateSync(raw);
  const chunks = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])];
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  chunks.push(chunk("IHDR", ihdr));
  chunks.push(chunk("IDAT", compressed));
  chunks.push(chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(chunks);
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0, 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function paint(W, H) {
  return (x, y) => {
    const cx = W / 2;
    const cy = H / 2;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const outer = W * 0.46;
    const inner = W * 0.36;
    if (dist > outer + 0.5) return ACCENT;
    if (dist > inner) return WHITE;
    // dumbbell mark inside the inner circle
    const barH = H * 0.12;
    const barW = W * 0.42;
    const plateW = W * 0.10;
    const plateH = H * 0.30;
    const inBar = Math.abs(dy) < barH / 2 && Math.abs(dx) < barW / 2;
    const inLeftPlate =
      dx > -barW / 2 - plateW &&
      dx < -barW / 2 + plateW * 0.2 &&
      Math.abs(dy) < plateH / 2;
    const inRightPlate =
      dx < barW / 2 + plateW &&
      dx > barW / 2 - plateW * 0.2 &&
      Math.abs(dy) < plateH / 2;
    if (inBar || inLeftPlate || inRightPlate) return WHITE;
    return DARK;
  };
}

writeFileSync("public/icon-192.png", makePng(192, 192, paint(192, 192)));
writeFileSync("public/icon-512.png", makePng(512, 512, paint(512, 512)));
writeFileSync("public/apple-touch-icon.png", makePng(180, 180, paint(180, 180)));
console.log("Wrote public/icon-192.png, public/icon-512.png, public/apple-touch-icon.png");
