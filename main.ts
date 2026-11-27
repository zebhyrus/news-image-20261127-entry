// THE WORLD, Friday 27 November 2026.
// A one page newspaper front page drawn entirely by code.
// No network, no dependencies, no assets, no font files.
// The program paints a 1024 by 1024 bitmap, then encodes it as PNG.

import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [26, 26, 26];
const RED: RGB = [176, 58, 46];
const BLUE: RGB = [31, 78, 121];
const DARKBLUE: RGB = [18, 52, 86];
const GOLD: RGB = [201, 162, 39];
const LIGHTBLUE: RGB = [214, 228, 240];
const SKY: RGB = [183, 216, 235];
const GREEN: RGB = [46, 125, 50];
const GREY: RGB = [120, 120, 115];
const DARKGREY: RGB = [52, 58, 64];
const STORM: RGB = [90, 98, 110];
const ORANGE: RGB = [224, 122, 26];
const DUSK: RGB = [240, 180, 110];
const YELLOW: RGB = [240, 200, 40];
const WHITE: RGB = [255, 255, 255];
const SEA: RGB = [64, 110, 150];

function px(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) px(xx, yy, c);
  }
}

function frame(x: number, y: number, w: number, h: number, c: RGB, t: number): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

// Hand built bitmap font. Each glyph is 5 wide by 7 tall, stored as 7 rows
// of 5 bits, leftmost pixel in the highest bit of each row value.
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x15, 0x0a],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
};

const LOWER: Record<string, number[]> = {
  a: [0x00, 0x00, 0x0e, 0x01, 0x0f, 0x11, 0x0f],
  b: [0x10, 0x10, 0x1e, 0x11, 0x11, 0x11, 0x1e],
  c: [0x00, 0x00, 0x0e, 0x10, 0x10, 0x11, 0x0e],
  d: [0x01, 0x01, 0x0f, 0x11, 0x11, 0x11, 0x0f],
  e: [0x00, 0x00, 0x0e, 0x11, 0x1f, 0x10, 0x0e],
  f: [0x06, 0x09, 0x08, 0x1e, 0x08, 0x08, 0x08],
  g: [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x01, 0x0e],
  h: [0x10, 0x10, 0x1e, 0x11, 0x11, 0x11, 0x11],
  i: [0x04, 0x00, 0x0c, 0x04, 0x04, 0x04, 0x0e],
  j: [0x02, 0x00, 0x06, 0x02, 0x02, 0x12, 0x0c],
  k: [0x10, 0x10, 0x12, 0x14, 0x18, 0x14, 0x12],
  l: [0x0c, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  m: [0x00, 0x00, 0x1a, 0x15, 0x15, 0x15, 0x15],
  n: [0x00, 0x00, 0x1e, 0x11, 0x11, 0x11, 0x11],
  o: [0x00, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e],
  p: [0x00, 0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10],
  q: [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x01, 0x01],
  r: [0x00, 0x00, 0x16, 0x19, 0x10, 0x10, 0x10],
  s: [0x00, 0x00, 0x0f, 0x10, 0x0e, 0x01, 0x1e],
  t: [0x08, 0x08, 0x1c, 0x08, 0x08, 0x08, 0x06],
  u: [0x00, 0x00, 0x11, 0x11, 0x11, 0x13, 0x0d],
  v: [0x00, 0x00, 0x11, 0x11, 0x11, 0x0a, 0x04],
  w: [0x00, 0x00, 0x11, 0x11, 0x15, 0x15, 0x0a],
  x: [0x00, 0x00, 0x11, 0x0a, 0x04, 0x0a, 0x11],
  y: [0x00, 0x00, 0x11, 0x11, 0x0f, 0x01, 0x0e],
  z: [0x00, 0x00, 0x1f, 0x02, 0x04, 0x08, 0x1f],
};

const PUNCT: Record<string, number[]> = {
  " ": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0x00, 0x00, 0x00, 0x00],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  "%": [0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "'": [0x04, 0x04, 0x08, 0x00, 0x00, 0x00, 0x00],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "*": [0x00, 0x04, 0x15, 0x0e, 0x15, 0x04, 0x00],
  "+": [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  ",": [0x00, 0x00, 0x00, 0x00, 0x04, 0x04, 0x08],
  ".": [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  ":": [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  ";": [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x04, 0x08],
  "=": [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04],
};

for (const k of Object.keys(LOWER)) FONT[k] = LOWER[k];
for (const k of Object.keys(PUNCT)) FONT[k] = PUNCT[k];

function glyph(ch: string): number[] {
  return FONT[ch] || FONT["?"];
}

function drawGlyph(ch: string, x: number, y: number, s: number, c: RGB): void {
  const rows = glyph(ch);
  for (let r = 0; r < 7; r++) {
    const bits = rows[r];
    for (let col = 0; col < 5; col++) {
      if (bits & (1 << (4 - col))) fillRect(x + col * s, y + r * s, s, s, c);
    }
  }
}

function textWidth(text: string, s: number): number {
  return text.length * 6 * s;
}

function drawText(text: string, x: number, y: number, s: number, c: RGB): void {
  let cx = x;
  for (const ch of text) {
    if (ch !== " ") drawGlyph(ch, cx, y, s, c);
    cx += 6 * s;
  }
}

function drawTextCentered(text: string, y: number, s: number, c: RGB): void {
  drawText(text, Math.floor((W - textWidth(text, s)) / 2), y, s, c);
}

function wrapText(text: string, maxWidth: number, s: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur === "" ? w : cur + " " + w;
    if (textWidth(trial, s) <= maxWidth) {
      cur = trial;
    } else {
      if (cur !== "") lines.push(cur);
      if (textWidth(w, s) > maxWidth) {
        let part = "";
        for (const ch of w) {
          if (textWidth(part + ch, s) > maxWidth) {
            lines.push(part);
            part = ch;
          } else {
            part += ch;
          }
        }
        cur = part;
      } else {
        cur = w;
      }
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

function drawLines(lines: string[], x: number, y: number, s: number, c: RGB, lh: number, maxLines: number): number {
  const n = Math.min(lines.length, maxLines);
  for (let i = 0; i < n; i++) drawText(lines[i], x, y + i * lh, s, c);
  return n;
}

// Drawing primitives, all written from scratch on the bitmap.

function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  let ax = x0;
  let ay = y0;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (;;) {
    px(ax, ay, c);
    if (ax === x1 && ay === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ax += sx;
    }
    if (e2 < dx) {
      err += dx;
      ay += sy;
    }
  }
}

function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
  for (let ox = 0; ox < t; ox++) {
    for (let oy = 0; oy < t; oy++) line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, c);
  }
}

function filledCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    for (let xx = cx - dx; xx <= cx + dx; xx++) px(xx, cy + dy, c);
  }
}

function filledTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
      const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
      const cc = 1 - a - b;
      if (a >= 0 && b >= 0 && cc >= 0) px(x, y, c);
    }
  }
}

function diamond(cx: number, cy: number, r: number, c: RGB): void {
  filledTriangle(cx, cy - r, cx + r, cy, cx, cy + r, c);
  filledTriangle(cx, cy - r, cx - r, cy, cx, cy + r, c);
}

// Six flat illustrations, one per story. Each draws inside a box.

function drawBallot(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, LIGHTBLUE);
  fillRect(x + 58, y + 14, 80, 30, WHITE);
  frame(x + 58, y + 14, 80, 30, INK, 2);
  thickLine(x + 72, y + 30, x + 84, y + 40, 3, GREEN);
  thickLine(x + 84, y + 40, x + 122, y + 20, 3, GREEN);
  fillRect(x + 38, y + 48, 120, 34, BLUE);
  fillRect(x + 88, y + 44, 20, 4, INK);
  drawText("65 OF 130", x + 44, y + 90, 2, INK);
  fillRect(x + 20, y + 108, 156, 8, WHITE);
  frame(x + 20, y + 108, 156, 8, INK, 1);
  fillRect(x + 21, y + 109, 78, 6, BLUE);
  fillRect(x + 99, y + 106, 2, 12, RED);
}

function drawEU(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, DARKBLUE);
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
    const sx = cx + Math.round(Math.cos(a) * 46);
    const sy = cy + Math.round(Math.sin(a) * 46);
    diamond(sx, sy, 6, GOLD);
  }
  drawText("45bn", cx - 36, cy - 10, 3, GOLD);
  drawText("EUROS", cx - 30, cy + 16, 2, GOLD);
}

function drawJapan(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  filledCircle(x + 148, y + 26, 20, RED);
  fillRect(x, y + 78, w, h - 78, SEA);
  fillRect(x + 12, y + 84, w - 24, 2, WHITE);
  fillRect(x + 30, y + 98, w - 60, 2, WHITE);
  filledTriangle(x + 30, y + 76, x + 166, y + 76, x + 156, y + 58, DARKGREY);
  fillRect(x + 96, y + 34, 14, 26, DARKGREY);
  fillRect(x + 100, y + 24, 6, 12, DARKGREY);
  line(x + 103, y + 24, x + 103, y + 12, INK);
  filledTriangle(x + 103, y + 12, x + 103, y + 20, x + 114, y + 18, RED);
  fillRect(x + 40, y + 66, 8, 10, WHITE);
  fillRect(x + 60, y + 66, 8, 10, WHITE);
}

function drawStorm(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, STORM);
  filledCircle(x + 55, y + 34, 22, DARKGREY);
  filledCircle(x + 95, y + 26, 26, DARKGREY);
  filledCircle(x + 140, y + 36, 20, DARKGREY);
  fillRect(x + 38, y + 34, 118, 20, DARKGREY);
  thickLine(x + 60, y + 58, x + 48, y + 84, 2, LIGHTBLUE);
  thickLine(x + 90, y + 58, x + 78, y + 84, 2, LIGHTBLUE);
  thickLine(x + 120, y + 58, x + 108, y + 84, 2, LIGHTBLUE);
  thickLine(x + 150, y + 58, x + 138, y + 84, 2, LIGHTBLUE);
  filledTriangle(x + 152, y + 88, x + 164, y + 88, x + 154, y + 104, YELLOW);
  filledTriangle(x + 154, y + 104, x + 166, y + 104, x + 148, y + 120, YELLOW);
}

function drawMarkets(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, WHITE);
  drawText("$96", x + 12, y + 10, 3, GREEN);
  fillRect(x + 14, y + 92, w - 28, 2, INK);
  fillRect(x + 14, y + 18, 2, 76, INK);
  thickLine(x + 22, y + 78, x + 58, y + 66, 3, GREEN);
  thickLine(x + 58, y + 66, x + 94, y + 74, 3, GREEN);
  thickLine(x + 94, y + 74, x + 130, y + 52, 3, GREEN);
  thickLine(x + 130, y + 52, x + 168, y + 40, 3, GREEN);
  filledTriangle(x + 168, y + 40, x + 156, y + 44, x + 166, y + 52, GREEN);
  fillRect(x + 34, y + 82, 8, 8, BLUE);
  fillRect(x + 70, y + 76, 8, 14, BLUE);
  fillRect(x + 106, y + 70, 8, 20, BLUE);
  fillRect(x + 142, y + 58, 8, 32, BLUE);
}

function drawRefinery(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, DUSK);
  filledCircle(x + 40, y + 26, 10, GREY);
  filledCircle(x + 56, y + 18, 12, GREY);
  filledCircle(x + 74, y + 26, 9, GREY);
  fillRect(x, y + 88, w, h - 88, DARKGREY);
  fillRect(x + 24, y + 48, 26, 40, INK);
  fillRect(x + 62, y + 30, 30, 58, INK);
  fillRect(x + 104, y + 56, 22, 32, INK);
  fillRect(x + 138, y + 40, 12, 48, INK);
  fillRect(x + 158, y + 62, 22, 26, INK);
  filledTriangle(x + 72, y + 30, x + 82, y + 30, x + 77, y + 12, ORANGE);
  filledTriangle(x + 75, y + 30, x + 80, y + 30, x + 77, y + 20, YELLOW);
  fillRect(x + 30, y + 54, 14, 4, ORANGE);
  fillRect(x + 66, y + 38, 22, 4, ORANGE);
  fillRect(x + 108, y + 62, 14, 4, ORANGE);
}

// The six stories of Friday 27 November 2026.

interface Story {
  headline: string;
  body: string;
  draw: (x: number, y: number, w: number, h: number) => void;
}

const STORIES: Story[] = [
  {
    headline: "NEW ZEALAND COALITION ONE SEAT SHORT",
    body: "WELLINGTON Results give Prime Minister Christopher Luxon centre right coalition 65 seats in the 130 seat parliament, one short of a majority. Labour takes 36 seats. Luxon must win backing from the Opportunity Party, winner of seven seats, to stay in power.",
    draw: drawBallot,
  },
  {
    headline: "EU BUDGET TALKS STALL, UKRAINE LOAN BACKED",
    body: "BRUSSELS EU leaders failed to agree the bloc's 2028 to 2034 budget, worth about 1.6 trillion euros. Twenty four states backed a new 45 billion euro loan for Ukraine, with 25 billion for the military and 20 billion for the budget. Talks resume in December.",
    draw: drawEU,
  },
  {
    headline: "JAPAN PLANS 353 BILLION DOLLAR DEFENCE",
    body: "TOKYO Japan is considering defence spending of 56.3 trillion yen, about 353 billion dollars, over five years from fiscal 2027, the Asahi newspaper reported. The figure is below the level sought by defence officials, who wanted more.",
    draw: drawJapan,
  },
  {
    headline: "STORM CUTS POWER TO NEARLY A MILLION",
    body: "NEW YORK A noreaster battered the US East Coast on Thanksgiving, cutting power to nearly one million customers as gusts hit 70 mph. 440 flights were cancelled and 2,200 delayed. The 100th Macy's Parade was postponed to Saturday, a first for weather.",
    draw: drawStorm,
  },
  {
    headline: "SHARES STEADY, DOLLAR SET FOR THIRD GAIN",
    body: "MARKETS Asian shares steadied on Friday after a bruising month, helped by a holiday lull in the United States. The dollar headed for a third straight monthly gain. Brent crude held near 96 dollars a barrel, up almost 4 percent for the week.",
    draw: drawMarkets,
  },
  {
    headline: "HOUTHI STRIKE KILLS ONE AT SAUDI REFINERY",
    body: "JAZAN A projectile struck Saudi Aramco's Jazan refinery on Thursday, killing a Nepali worker and wounding others. A fire was brought under control and some operations halted. The Saudi led coalition blamed the Houthis and hit a launcher in Yemen.",
    draw: drawRefinery,
  },
];

// Page layout: masthead, dateline, six bands, footer.

function buildPage(): void {
  fillRect(0, 0, W, H, PAPER);
  drawTextCentered("THE WORLD", 16, 11, INK);
  fillRect(14, 104, 996, 3, INK);
  fillRect(14, 110, 996, 1, INK);
  drawTextCentered("FRIDAY 27 NOVEMBER 2026", 120, 2, INK);
  fillRect(14, 142, 996, 2, INK);
  const bandH = 134;
  const gap = 4;
  const startY = 150;
  const picW = 196;
  const picH = 122;
  const tx = 226;
  const tw = W - tx - 14;
  for (let i = 0; i < STORIES.length; i++) {
    const s = STORIES[i];
    const by = startY + i * (bandH + gap);
    if (i > 0) fillRect(14, by - 3, 996, 1, INK);
    s.draw(14, by + 6, picW, picH);
    frame(14, by + 6, picW, picH, INK, 2);
    const headLines = wrapText(s.headline, tw, 2);
    const headShown = drawLines(headLines, tx, by + 8, 2, INK, 17, 2);
    const bodyLines = wrapText(s.body, tw, 2);
    const bodyY = by + 8 + headShown * 17 + 8;
    const bodyShown = drawLines(bodyLines, tx, bodyY, 2, INK, 17, 4);
    console.log("story " + (i + 1) + ": headline lines " + headLines.length + ", body lines " + bodyLines.length + " shown " + bodyShown);
  }
  fillRect(14, 980, 996, 2, INK);
  drawTextCentered("FRIDAY 27 NOVEMBER 2026   SIX STORIES FROM AROUND THE WORLD   PAGE ONE", 992, 1, INK);
}

// PNG encoding, hand rolled: signature, IHDR, IDAT, IEND, table driven CRC32.

const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}

function crc32(data: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

function main(): void {
  buildPage();
  const png = encodePNG();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  console.log("wrote " + outPath + " " + png.length + " bytes");
}

main();
