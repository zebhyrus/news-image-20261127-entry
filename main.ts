// THE WORLD front page for 27 November 2026, version 2.3.0
// One Node program, no dependencies, no assets, no network.
// It paints a 1024 by 1024 RGB bitmap and writes a PNG by hand.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const img = new Uint8Array(W * H * 3);
img.fill(255);

function px(x: number, y: number, r: number, g: number, b: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = r;
  img[i + 1] = g;
  img[i + 2] = b;
}

function fillRect(x: number, y: number, w: number, h: number, r: number, g: number, b: number): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      px(xx, yy, r, g, b);
    }
  }
}

function hline(x: number, y: number, w: number, r: number, g: number, b: number): void {
  fillRect(x, y, w, 1, r, g, b);
}

function vline(x: number, y: number, h: number, r: number, g: number, b: number): void {
  fillRect(x, y, 1, h, r, g, b);
}

function line(x0: number, y0: number, x1: number, y1: number, r: number, g: number, b: number): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  for (;;) {
    px(x, y, r, g, b);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

function circle(cx: number, cy: number, rad: number, r: number, g: number, b: number): void {
  for (let yy = cy - rad; yy <= cy + rad; yy++) {
    for (let xx = cx - rad; xx <= cx + rad; xx++) {
      const dx = xx - cx;
      const dy = yy - cy;
      if (dx * dx + dy * dy <= rad * rad) {
        px(xx, yy, r, g, b);
      }
    }
  }
}

function ring(cx: number, cy: number, outer: number, inner: number, r: number, g: number, b: number): void {
  for (let yy = cy - outer; yy <= cy + outer; yy++) {
    for (let xx = cx - outer; xx <= cx + outer; xx++) {
      const dx = xx - cx;
      const dy = yy - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 <= outer * outer && d2 >= inner * inner) {
        px(xx, yy, r, g, b);
      }
    }
  }
}

function thickLine(x0: number, y0: number, x1: number, y1: number, rad: number, r: number, g: number, b: number): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    circle(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), rad, r, g, b);
  }
}

function triSign(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
}

function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, r: number, g: number, b: number): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  for (let yy = minY; yy <= maxY; yy++) {
    for (let xx = minX; xx <= maxX; xx++) {
      const d0 = triSign(xx, yy, x0, y0, x1, y1);
      const d1 = triSign(xx, yy, x1, y1, x2, y2);
      const d2 = triSign(xx, yy, x2, y2, x0, y0);
      const neg = d0 < 0 || d1 < 0 || d2 < 0;
      const pos = d0 > 0 || d1 > 0 || d2 > 0;
      if (!(neg && pos)) {
        px(xx, yy, r, g, b);
      }
    }
  }
}

function diamond(cx: number, cy: number, rx: number, ry: number, r: number, g: number, b: number): void {
  triangle(cx, cy - ry, cx - rx, cy, cx + rx, cy, r, g, b);
  triangle(cx, cy + ry, cx - rx, cy, cx + rx, cy, r, g, b);
}

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  out[0] = (data.length >>> 24) & 0xff;
  out[1] = (data.length >>> 16) & 0xff;
  out[2] = (data.length >>> 8) & 0xff;
  out[3] = data.length & 0xff;
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  crcData.set(out.subarray(4, 8), 0);
  crcData.set(data, 4);
  const crc = crc32(crcData);
  out[8 + data.length] = (crc >>> 24) & 0xff;
  out[9 + data.length] = (crc >>> 16) & 0xff;
  out[10 + data.length] = (crc >>> 8) & 0xff;
  out[11 + data.length] = crc & 0xff;
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const part of parts) total += part.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function encodePNG(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  ihdr[0] = (W >>> 24) & 0xff;
  ihdr[1] = (W >>> 16) & 0xff;
  ihdr[2] = (W >>> 8) & 0xff;
  ihdr[3] = W & 0xff;
  ihdr[4] = (H >>> 24) & 0xff;
  ihdr[5] = (H >>> 16) & 0xff;
  ihdr[6] = (H >>> 8) & 0xff;
  ihdr[7] = H & 0xff;
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  return concatBytes([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", new Uint8Array(0))]);
}

// Hand built 6 by 9 bitmap font. Each row is 6 bits, leftmost bit is bit 5.
// Capitals and digits are 7 rows tall on rows 0 to 6. Lowercase x height is
// rows 2 to 6, ascenders reach row 0, and p, g, q, y and j descend to rows 7 and 8.
// The 0 glyph carries a diagonal slash so it never reads as O. I has top and
// bottom bars, l has a foot only, and 1 has a flag, a two pixel stem and a foot.
// c is open on the right, e carries a full middle bar, and g hooks left at the
// foot of its descender while q drops straight down.
const FONT: Record<string, number[]> = {
  "A": [0b011110, 0b100001, 0b100001, 0b100001, 0b111111, 0b100001, 0b100001, 0b000000, 0b000000],
  "B": [0b111110, 0b100001, 0b100001, 0b111110, 0b100001, 0b100001, 0b111110, 0b000000, 0b000000],
  "C": [0b011110, 0b100001, 0b100000, 0b100000, 0b100000, 0b100001, 0b011110, 0b000000, 0b000000],
  "D": [0b111110, 0b100001, 0b100001, 0b100001, 0b100001, 0b100001, 0b111110, 0b000000, 0b000000],
  "E": [0b111111, 0b100000, 0b100000, 0b111110, 0b100000, 0b100000, 0b111111, 0b000000, 0b000000],
  "F": [0b111111, 0b100000, 0b100000, 0b111110, 0b100000, 0b100000, 0b100000, 0b000000, 0b000000],
  "G": [0b011110, 0b100001, 0b100000, 0b101111, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "H": [0b100001, 0b100001, 0b100001, 0b111111, 0b100001, 0b100001, 0b100001, 0b000000, 0b000000],
  "I": [0b011110, 0b001100, 0b001100, 0b001100, 0b001100, 0b001100, 0b011110, 0b000000, 0b000000],
  "J": [0b000111, 0b000010, 0b000010, 0b000010, 0b000010, 0b100010, 0b011100, 0b000000, 0b000000],
  "K": [0b100001, 0b100010, 0b100100, 0b111000, 0b100100, 0b100010, 0b100001, 0b000000, 0b000000],
  "L": [0b100000, 0b100000, 0b100000, 0b100000, 0b100000, 0b100000, 0b111111, 0b000000, 0b000000],
  "M": [0b100001, 0b110011, 0b101101, 0b101101, 0b100001, 0b100001, 0b100001, 0b000000, 0b000000],
  "N": [0b100001, 0b110001, 0b101001, 0b100101, 0b100011, 0b100001, 0b100001, 0b000000, 0b000000],
  "O": [0b011110, 0b100001, 0b100001, 0b100001, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "P": [0b111110, 0b100001, 0b100001, 0b111110, 0b100000, 0b100000, 0b100000, 0b000000, 0b000000],
  "Q": [0b011110, 0b100001, 0b100001, 0b100001, 0b100101, 0b100010, 0b011101, 0b000000, 0b000000],
  "R": [0b111110, 0b100001, 0b100001, 0b111110, 0b100100, 0b100010, 0b100001, 0b000000, 0b000000],
  "S": [0b011110, 0b100000, 0b100000, 0b011110, 0b000001, 0b000001, 0b111110, 0b000000, 0b000000],
  "T": [0b111111, 0b001100, 0b001100, 0b001100, 0b001100, 0b001100, 0b001100, 0b000000, 0b000000],
  "U": [0b100001, 0b100001, 0b100001, 0b100001, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "V": [0b100001, 0b100001, 0b100001, 0b100001, 0b100001, 0b010010, 0b001100, 0b000000, 0b000000],
  "W": [0b100001, 0b100001, 0b100001, 0b100001, 0b101101, 0b101101, 0b010010, 0b000000, 0b000000],
  "X": [0b100001, 0b100001, 0b010010, 0b001100, 0b010010, 0b100001, 0b100001, 0b000000, 0b000000],
  "Y": [0b100001, 0b100001, 0b010010, 0b001100, 0b001100, 0b001100, 0b001100, 0b000000, 0b000000],
  "Z": [0b111111, 0b000010, 0b000100, 0b001000, 0b010000, 0b100000, 0b111111, 0b000000, 0b000000],
  "a": [0b000000, 0b000000, 0b011110, 0b000001, 0b011111, 0b100001, 0b011111, 0b000000, 0b000000],
  "b": [0b100000, 0b100000, 0b111110, 0b100001, 0b100001, 0b100001, 0b111110, 0b000000, 0b000000],
  "c": [0b000000, 0b000000, 0b011110, 0b100001, 0b100000, 0b100001, 0b011110, 0b000000, 0b000000],
  "d": [0b000001, 0b000001, 0b011111, 0b100001, 0b100001, 0b100001, 0b011111, 0b000000, 0b000000],
  "e": [0b000000, 0b000000, 0b011110, 0b100001, 0b111111, 0b100000, 0b011110, 0b000000, 0b000000],
  "f": [0b001110, 0b010000, 0b010000, 0b111110, 0b010000, 0b010000, 0b010000, 0b000000, 0b000000],
  "g": [0b000000, 0b000000, 0b011110, 0b100001, 0b100001, 0b100001, 0b011110, 0b000011, 0b011110],
  "h": [0b100000, 0b100000, 0b111110, 0b100001, 0b100001, 0b100001, 0b100001, 0b000000, 0b000000],
  "i": [0b001100, 0b000000, 0b001100, 0b001100, 0b001100, 0b001100, 0b011110, 0b000000, 0b000000],
  "j": [0b001100, 0b000000, 0b000110, 0b000110, 0b000110, 0b000110, 0b000110, 0b000110, 0b011100],
  "k": [0b100000, 0b100000, 0b100010, 0b100100, 0b111000, 0b100100, 0b100010, 0b000000, 0b000000],
  "l": [0b011000, 0b001000, 0b001000, 0b001000, 0b001000, 0b001000, 0b011110, 0b000000, 0b000000],
  "m": [0b000000, 0b000000, 0b110110, 0b101101, 0b101101, 0b101101, 0b101101, 0b000000, 0b000000],
  "n": [0b000000, 0b000000, 0b111110, 0b100001, 0b100001, 0b100001, 0b100001, 0b000000, 0b000000],
  "o": [0b000000, 0b000000, 0b011110, 0b100001, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "p": [0b000000, 0b000000, 0b111110, 0b100001, 0b100001, 0b111110, 0b100000, 0b100000, 0b100000],
  "q": [0b000000, 0b000000, 0b011111, 0b100001, 0b100001, 0b100001, 0b011111, 0b000001, 0b000001],
  "r": [0b000000, 0b000000, 0b101110, 0b110100, 0b101000, 0b100000, 0b100000, 0b000000, 0b000000],
  "s": [0b000000, 0b000000, 0b011111, 0b100000, 0b011110, 0b000001, 0b111110, 0b000000, 0b000000],
  "t": [0b001000, 0b001000, 0b111110, 0b001000, 0b001000, 0b001000, 0b001110, 0b000000, 0b000000],
  "u": [0b000000, 0b000000, 0b100001, 0b100001, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "v": [0b000000, 0b000000, 0b100001, 0b100001, 0b100001, 0b010010, 0b001100, 0b000000, 0b000000],
  "w": [0b000000, 0b000000, 0b100001, 0b100001, 0b101101, 0b101101, 0b010010, 0b000000, 0b000000],
  "x": [0b000000, 0b000000, 0b100001, 0b010010, 0b001100, 0b010010, 0b100001, 0b000000, 0b000000],
  "y": [0b000000, 0b000000, 0b100001, 0b100001, 0b010010, 0b001100, 0b001000, 0b001000, 0b011100],
  "z": [0b000000, 0b000000, 0b111111, 0b000010, 0b001100, 0b010000, 0b111111, 0b000000, 0b000000],
  "0": [0b011110, 0b100011, 0b100101, 0b101001, 0b110001, 0b100001, 0b011110, 0b000000, 0b000000],
  "1": [0b010000, 0b011000, 0b001100, 0b001100, 0b001100, 0b001100, 0b011110, 0b000000, 0b000000],
  "2": [0b011110, 0b100001, 0b000001, 0b001110, 0b010000, 0b100000, 0b111111, 0b000000, 0b000000],
  "3": [0b111110, 0b000001, 0b000001, 0b011110, 0b000001, 0b000001, 0b111110, 0b000000, 0b000000],
  "4": [0b000010, 0b000110, 0b001010, 0b010010, 0b111111, 0b000010, 0b000010, 0b000000, 0b000000],
  "5": [0b111111, 0b100000, 0b111110, 0b000001, 0b000001, 0b100001, 0b011110, 0b000000, 0b000000],
  "6": [0b001110, 0b010000, 0b100000, 0b111110, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "7": [0b111111, 0b000001, 0b000010, 0b000100, 0b001000, 0b001000, 0b001000, 0b000000, 0b000000],
  "8": [0b011110, 0b100001, 0b100001, 0b011110, 0b100001, 0b100001, 0b011110, 0b000000, 0b000000],
  "9": [0b011110, 0b100001, 0b100001, 0b011111, 0b000001, 0b000010, 0b011100, 0b000000, 0b000000],
  " ": [0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000],
  ".": [0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b011000, 0b011000, 0b000000, 0b000000],
  ",": [0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b011000, 0b011000, 0b001000, 0b010000],
  ";": [0b000000, 0b000000, 0b011000, 0b011000, 0b000000, 0b011000, 0b011000, 0b001000, 0b010000],
  ":": [0b000000, 0b000000, 0b011000, 0b011000, 0b000000, 0b011000, 0b011000, 0b000000, 0b000000],
  "'": [0b001100, 0b001000, 0b010000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000, 0b000000],
  "!": [0b001100, 0b001100, 0b001100, 0b001100, 0b001100, 0b000000, 0b011000, 0b000000, 0b000000],
  "?": [0b011110, 0b100001, 0b000001, 0b001110, 0b001000, 0b000000, 0b001100, 0b000000, 0b000000],
  "%": [0b110001, 0b110010, 0b000100, 0b001000, 0b010000, 0b010011, 0b100011, 0b000000, 0b000000],
  "$": [0b001000, 0b011110, 0b101000, 0b011100, 0b000101, 0b111110, 0b001000, 0b000000, 0b000000],
  "/": [0b000011, 0b000010, 0b000100, 0b001000, 0b010000, 0b100000, 0b110000, 0b000000, 0b000000],
  "(": [0b000110, 0b001000, 0b010000, 0b010000, 0b010000, 0b001000, 0b000110, 0b000000, 0b000000],
  ")": [0b011000, 0b000100, 0b000010, 0b000010, 0b000010, 0b000100, 0b011000, 0b000000, 0b000000],
};

function drawGlyph(ch: string, x: number, y: number, s: number, r: number, g: number, b: number): void {
  const rows = FONT[ch] ?? FONT["?"];
  for (let row = 0; row < 9; row++) {
    const bits = rows[row];
    for (let col = 0; col < 6; col++) {
      if ((bits >> (5 - col)) & 1) {
        fillRect(x + col * s, y + row * s, s, s, r, g, b);
      }
    }
  }
}

function textWidth(s: string, scale: number): number {
  if (s.length === 0) return 0;
  return s.length * 7 * scale - scale;
}

function drawText(s: string, x: number, y: number, scale: number, r: number, g: number, b: number): void {
  let cx = x;
  for (const ch of s) {
    drawGlyph(ch, cx, y, scale, r, g, b);
    cx += 7 * scale;
  }
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, r: number, g: number, b: number): void {
  drawText(s, Math.round(cx - textWidth(s, scale) / 2), y, scale, r, g, b);
}

// Flat illustrations, one per story band. Each draws inside a 150 by 64 box at x, y.
function illBallot(x: number, y: number): void {
  fillRect(x + 22, y + 2, 20, 16, 245, 245, 245);
  fillRect(x + 22, y + 2, 20, 2, 60, 60, 60);
  fillRect(x + 22, y + 16, 20, 2, 60, 60, 60);
  fillRect(x + 10, y + 18, 44, 36, 30, 70, 140);
  fillRect(x + 20, y + 18, 24, 3, 255, 255, 255);
  drawText("65", x + 62, y + 24, 1, 20, 20, 20);
  drawText("130", x + 122, y + 24, 1, 20, 20, 20);
  fillRect(x + 62, y + 38, 80, 10, 210, 210, 210);
  fillRect(x + 62, y + 38, 40, 10, 0, 140, 70);
  fillRect(x + 62, y + 38, 80, 1, 20, 20, 20);
}

function illEuStars(x: number, y: number): void {
  const cx = x + 75;
  const cy = y + 32;
  circle(cx, cy, 19, 30, 80, 160);
  drawText("45", cx - 13, cy - 8, 2, 255, 255, 255);
  const pts: Array<[number, number]> = [
    [cx + 27, cy],
    [cx + 13, cy - 23],
    [cx - 13, cy - 23],
    [cx - 27, cy],
    [cx - 13, cy + 23],
    [cx + 13, cy + 23],
  ];
  for (const p of pts) {
    diamond(p[0], p[1], 5, 4, 250, 200, 0);
  }
}

function illShip(x: number, y: number): void {
  circle(x + 118, y + 14, 10, 200, 40, 40);
  vline(x + 60, y + 10, 26, 40, 40, 40);
  triangle(x + 60, y + 10, x + 76, y + 15, x + 60, y + 20, 200, 40, 40);
  fillRect(x + 20, y + 32, 80, 6, 40, 40, 40);
  triangle(x + 14, y + 38, x + 112, y + 38, x + 98, y + 52, 30, 70, 140);
  triangle(x + 14, y + 38, x + 98, y + 52, x + 28, y + 52, 30, 70, 140);
  hline(x + 10, y + 57, 60, 40, 120, 200);
  hline(x + 60, y + 60, 80, 40, 120, 200);
  hline(x + 20, y + 62, 50, 40, 120, 200);
}

function illStorm(x: number, y: number): void {
  circle(x + 45, y + 24, 14, 150, 150, 150);
  circle(x + 70, y + 18, 16, 150, 150, 150);
  circle(x + 95, y + 24, 14, 150, 150, 150);
  fillRect(x + 32, y + 24, 76, 14, 150, 150, 150);
  triangle(x + 66, y + 40, x + 76, y + 40, x + 68, y + 52, 250, 200, 0);
  triangle(x + 72, y + 48, x + 80, y + 48, x + 70, y + 60, 250, 200, 0);
  line(x + 40, y + 42, x + 36, y + 54, 40, 100, 220);
  line(x + 56, y + 42, x + 52, y + 54, 40, 100, 220);
  line(x + 92, y + 42, x + 88, y + 54, 40, 100, 220);
  line(x + 108, y + 42, x + 104, y + 54, 40, 100, 220);
}

function illMarket(x: number, y: number): void {
  hline(x + 10, y + 54, 130, 40, 40, 40);
  vline(x + 14, y + 8, 46, 40, 40, 40);
  thickLine(x + 20, y + 48, x + 50, y + 38, 2, 0, 140, 60);
  thickLine(x + 50, y + 38, x + 80, y + 40, 2, 0, 140, 60);
  thickLine(x + 80, y + 40, x + 110, y + 20, 2, 0, 140, 60);
  thickLine(x + 110, y + 20, x + 132, y + 12, 2, 0, 140, 60);
  triangle(x + 132, y + 12, x + 120, y + 10, x + 126, y + 22, 0, 140, 60);
  circle(x + 20, y + 48, 3, 0, 140, 60);
  circle(x + 50, y + 38, 3, 0, 140, 60);
  circle(x + 80, y + 40, 3, 0, 140, 60);
  circle(x + 110, y + 20, 3, 0, 140, 60);
}

function illRefinery(x: number, y: number): void {
  fillRect(x + 14, y + 26, 18, 30, 120, 120, 120);
  fillRect(x + 38, y + 18, 16, 38, 140, 140, 140);
  fillRect(x + 60, y + 30, 26, 26, 120, 120, 120);
  fillRect(x + 96, y + 12, 12, 44, 100, 100, 100);
  triangle(x + 98, y + 12, x + 108, y + 12, x + 103, y + 2, 240, 120, 0);
  triangle(x + 100, y + 12, x + 106, y + 12, x + 103, y + 6, 250, 200, 0);
  circle(x + 118, y + 8, 5, 170, 170, 170);
  circle(x + 128, y + 4, 4, 170, 170, 170);
  fillRect(x + 18, y + 32, 4, 4, 40, 40, 40);
  fillRect(x + 42, y + 24, 4, 4, 40, 40, 40);
  fillRect(x + 66, y + 36, 4, 4, 40, 40, 40);
  hline(x + 8, y + 56, 134, 40, 40, 40);
}

function illDrone(x: number, y: number): void {
  fillRect(x + 8, y + 44, 134, 14, 220, 190, 140);
  fillRect(x + 20, y + 30, 34, 14, 120, 120, 120);
  circle(x + 37, y + 30, 8, 140, 140, 140);
  fillRect(x + 32, y + 36, 6, 8, 40, 40, 40);
  hline(x + 76, y + 12, 20, 40, 40, 40);
  hline(x + 102, y + 12, 20, 40, 40, 40);
  fillRect(x + 86, y + 16, 26, 8, 40, 40, 40);
  vline(x + 92, y + 24, 6, 40, 40, 40);
  vline(x + 106, y + 24, 6, 40, 40, 40);
  circle(x + 99, y + 27, 2, 200, 40, 40);
}

function illBoat(x: number, y: number): void {
  fillRect(x + 8, y + 40, 134, 18, 60, 140, 220);
  vline(x + 72, y + 10, 24, 40, 40, 40);
  triangle(x + 72, y + 10, x + 88, y + 15, x + 72, y + 20, 200, 40, 40);
  triangle(x + 40, y + 34, x + 110, y + 34, x + 98, y + 50, 30, 70, 140);
  triangle(x + 40, y + 34, x + 98, y + 50, x + 52, y + 50, 30, 70, 140);
  hline(x + 14, y + 52, 40, 255, 255, 255);
  hline(x + 90, y + 55, 44, 255, 255, 255);
}

function illFlags(x: number, y: number): void {
  vline(x + 30, y + 8, 48, 40, 40, 40);
  vline(x + 70, y + 8, 48, 40, 40, 40);
  vline(x + 110, y + 8, 48, 40, 40, 40);
  fillRect(x + 30, y + 8, 34, 16, 0, 140, 70);
  fillRect(x + 70, y + 8, 34, 16, 230, 230, 230);
  fillRect(x + 70, y + 8, 34, 1, 120, 120, 120);
  fillRect(x + 70, y + 23, 34, 1, 120, 120, 120);
  fillRect(x + 110, y + 8, 34, 16, 200, 40, 40);
  hline(x + 8, y + 56, 134, 40, 40, 40);
}

function illParliament(x: number, y: number): void {
  triangle(x + 10, y + 28, x + 94, y + 28, x + 52, y + 12, 120, 120, 120);
  fillRect(x + 14, y + 28, 76, 28, 150, 150, 150);
  fillRect(x + 26, y + 32, 3, 20, 245, 245, 245);
  fillRect(x + 40, y + 32, 3, 20, 245, 245, 245);
  fillRect(x + 54, y + 32, 3, 20, 245, 245, 245);
  fillRect(x + 68, y + 32, 3, 20, 245, 245, 245);
  fillRect(x + 10, y + 56, 84, 4, 120, 120, 120);
  drawText("?", x + 108, y + 22, 3, 220, 170, 0);
}

function illSanctions(x: number, y: number): void {
  ring(x + 60, y + 32, 24, 18, 200, 30, 30);
  thickLine(x + 43, y + 15, x + 77, y + 49, 3, 200, 30, 30);
  drawText("2", x + 100, y + 25, 2, 200, 30, 30);
}

function illShield(x: number, y: number): void {
  fillRect(x + 45, y + 4, 60, 34, 30, 90, 180);
  triangle(x + 45, y + 38, x + 105, y + 38, x + 75, y + 60, 30, 90, 180);
  drawText("115", x + 58, y + 16, 2, 255, 255, 255);
  diamond(x + 30, y + 20, 5, 4, 250, 200, 0);
  diamond(x + 120, y + 20, 5, 4, 250, 200, 0);
}

interface Story {
  h: string;
  l1: string;
  l2: string;
  ill: (x: number, y: number) => void;
}

const STORIES: Story[] = [
  {
    h: "New Zealand coalition one seat short",
    l1: "Luxon wins 65 of 130 seats, one short of a majority;",
    l2: "Labour takes 36.",
    ill: illBallot,
  },
  {
    h: "EU budget talks stall, Ukraine loan backed",
    l1: "Leaders failed to agree the 2028 to 2034 budget",
    l2: "of 1.6 trillion euros; 24 states backed a 45 billion euro loan.",
    ill: illEuStars,
  },
  {
    h: "Japan plans a 353 billion dollar defence budget",
    l1: "Tokyo weighs 56.3 trillion yen over five years",
    l2: "from fiscal 2027, below the level sought.",
    ill: illShip,
  },
  {
    h: "Storm cuts power to nearly a million",
    l1: "A noreaster battered the US East Coast, cutting",
    l2: "power to nearly one million; 440 flights cancelled and 2,200 delayed.",
    ill: illStorm,
  },
  {
    h: "Shares steady, dollar set for third gain",
    l1: "Asian shares steadied after a bruising month;",
    l2: "the dollar headed for a third monthly gain; Brent held near 96 dollars.",
    ill: illMarket,
  },
  {
    h: "Houthi strike kills one at a Saudi refinery",
    l1: "A projectile struck Aramco Jazan refinery,",
    l2: "killing a Nepali worker.",
    ill: illRefinery,
  },
  {
    h: "Drone strike in Kuwait kills two Italians",
    l1: "Drones struck a defence station, killing two Italian",
    l2: "technicians; Italy blamed Iran and Tehran denied any role.",
    ill: illDrone,
  },
  {
    h: "Seoul sends six North Koreans home by sea",
    l1: "South Korea repatriated six North Koreans by sea after",
    l2: "their boat drifted off the east coast; a seventh chose to stay.",
    ill: illBoat,
  },
  {
    h: "Turkey ratifies Mecca defence pact",
    l1: "The pact was signed in Mecca in August with Pakistan",
    l2: "and Saudi Arabia. Parliament ratified it on 5 November and Erdogan approved it.",
    ill: illFlags,
  },
  {
    h: "Serbia still without a prime minister",
    l1: "The student movement that won in October has yet",
    l2: "to name a prime minister; budget and gas deadlines loom.",
    ill: illParliament,
  },
  {
    h: "Australia sanctions two, blames Iran",
    l1: "Australia sanctioned two people over antisemitic attacks",
    l2: "it links to the Islamic Revolutionary Guard Corps.",
    ill: illSanctions,
  },
  {
    h: "Ukraine needs 115 billion euros for 2027",
    l1: "Zelenskyy said Kyiv needs 115 billion euros for 2027,",
    l2: "with 25 billion still sought; the EU covers 90 billion and Hungary refuses to join.",
    ill: illShield,
  },
];

function main(): void {
  drawTextCentered("THE WORLD", W / 2, 8, 11, 20, 20, 20);
  fillRect(16, 92, 992, 3, 20, 20, 20);
  drawTextCentered("FRIDAY 27 NOVEMBER 2026", W / 2, 100, 2, 20, 20, 20);
  fillRect(16, 120, 992, 2, 20, 20, 20);
  for (let i = 0; i < STORIES.length; i++) {
    const top = 132 + i * 71;
    const s = STORIES[i];
    s.ill(16, top + 3);
    drawText(s.h, 178, top + 8, 2, 20, 20, 20);
    drawText(s.l1, 178, top + 30, 1, 60, 60, 60);
    drawText(s.l2, 178, top + 41, 1, 60, 60, 60);
    if (i < STORIES.length - 1) {
      hline(16, top + 70, 992, 220, 220, 220);
    }
  }
  drawTextCentered("Sources: Reuters and partners, 27 November 2026", W / 2, 998, 1, 100, 100, 100);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.png"), encodePNG());
  console.log("Wrote entry.png 1024 by 1024 to " + outDir);
}

main();
