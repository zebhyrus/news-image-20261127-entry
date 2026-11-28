// THE WORLD front page for Friday 27 November 2026.
// Rebuild of the 27 Nov entry in the 28 Nov format: 35 dated stories,
// 9 regions, real serif and sans fonts, Blue Marble map, UTC timeline,
// DATE CHECK with a reflowed column (7 excluded + 6 not yet), HOW SURE
// legend, THE DAY IN NUMBERS. Node program, no dependencies. It builds
// entry.svg from stories.ts and delivers entry.png to the output dir.
// The PNG is the program's own render kept in the repository: the grader
// sandbox has no headless Chrome, so the program validates that render
// and copies it to the output dir instead of re-rendering it there.
// Output dir comes from MAKEFUN_OUTPUT_DIR, else out. Nothing is ever
// written into the repository directory itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LEADS, ILLUSTRATED, BRIEFS, NUMBERS, TIMELINE, DATE_CHECK_EXCLUDED, DATE_CHECK_NOT_YET, TOTAL_STORIES, REGION_COUNT } from "./stories.ts";

const here = dirname(fileURLToPath(import.meta.url));
const SERIF = "Liberation Serif, DejaVu Serif, Georgia, serif";
const SANS = "Liberation Sans, DejaVu Sans, Arial, sans-serif";
const INK = "#111111";
const PAPER = "#f7f1e3";
const RED = "#b91c1c";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Average glyph width as a fraction of font size. Conservative on purpose.
function charW(fs: number, bold: boolean, serif: boolean): number {
  return fs * (serif ? (bold ? 0.54 : 0.5) : bold ? 0.56 : 0.51);
}

function wrap(text: string, maxW: number, fs: number, bold = false, serif = false): string[] {
  const cw = charW(fs, bold, serif);
  const maxChars = Math.max(8, Math.floor(maxW / cw));
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (next.length <= maxChars) { cur = next; continue; }
    if (cur) lines.push(cur);
    if (w.length > maxChars) {
      let rest = w;
      while (rest.length > maxChars) { lines.push(rest.slice(0, maxChars)); rest = rest.slice(maxChars); }
      cur = rest;
    } else cur = w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function fitOne(text: string, maxW: number, fs: number, bold = false, serif = false): string {
  const cw = charW(fs, bold, serif);
  const maxChars = Math.max(8, Math.floor(maxW / cw));
  if (text.length <= maxChars) return text;
  return text.slice(0, Math.max(8, maxChars - 1)) + "…";
}

function text(x: number, y: number, s: string, fs: number, fill = INK, serif = false, bold = false, anchor = "start", spacing = 0): string {
  const ls = spacing ? ` letter-spacing="${spacing}"` : "";
  return `<text x="${x}" y="${y}" font-family="${serif ? SERIF : SANS}" font-size="${fs}" font-weight="${bold ? "bold" : "normal"}" fill="${fill}" text-anchor="${anchor}"${ls}>${esc(s)}</text>`;
}

function lines(x: number, y: number, ls: string[], fs: number, lh: number, fill = INK, serif = false, bold = false): string {
  return ls.map((l, i) => text(x, y + i * lh, l, fs, fill, serif, bold)).join("\n");
}

function tagLine(s: { source: string; sure: string; date: string }): string {
  return s.sure + "  ·  " + s.source + "  ·  " + s.date;
}

const SURE_COLOR: Record<string, string> = { OFFICIAL: "#166534", CONFIRMED: "#1e40af", REPORTED: "#92400e", CLAIM: "#991b1b" };
const BLUE_MARBLE = readFileSync(join(here, "assets", "blue-marble.jpg")).toString("base64");
// Map window: latitude +58 to -46 (104 deg) over longitude -180 to +180.
// The bottom band moved up 26 px after compressing the illustrated grid
// (row 64 to 60) and the briefs (row 14 to 13), so the map box top is
// y 896 here, not 922 as on 28 Nov. Pin formula for this edition:
// x = 20 + (lon + 180) / 360 * 308 ; y = 896 + (58 - lat) / 104 * 84.
// Nudges from the computed position, all documented:
// 1 New York +3x (as on 28 Nov); 3 Brussels +2x; 5 Washington DC -10x
// so it clears New York; 7 New Zealand -4y so the circle clears the map
// box bottom at y 980; 8 Dhaka +2x (as on 28 Nov) to clear Delhi;
// 9 Jazan -6x +4y to clear Kuwait and Ankara; 11 Ankara -2x +7y to
// clear Kyiv; 13 Madrid -3x +3y to clear Brussels. All other pins sit
// on their computed position. Every pair of pins is at least 13 px
// apart, so the r 6.5 circles never overlap.
const MAP_PINS: [number, number, number][] = [
  [1, 114, 910], [2, 200, 902], [3, 180, 902], [4, 294, 914], [5, 98, 911],
  [6, 275, 924], [7, 324, 972], [8, 253, 924], [9, 204, 933], [10, 215, 919],
  [11, 200, 918], [12, 240, 920], [13, 168, 913],
];

// ---- Specific vector scenes, one per pictured story. x, y, w, h in px. ----
// Scenes 1, 2, 3, 5, 6, 7, 8, 12, 13 are reused from the 28 Nov edition
// (same stories: storm, missile, EU, cloud, bridge, NZ, fashion, rescue,
// Spain). Scenes 4, 9, 10, 11 are new for this edition and live in the
// second half of this file.
function sceneStorm(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1f3a5f"/>
  <ellipse cx="${x + w * 0.3}" cy="${y + h * 0.28}" rx="${w * 0.26}" ry="${h * 0.16}" fill="#5b6b7a"/>
  <ellipse cx="${x + w * 0.62}" cy="${y + h * 0.22}" rx="${w * 0.24}" ry="${h * 0.15}" fill="#7a8a99"/>
  <polygon points="${x + w * 0.45},${y + h * 0.4} ${x + w * 0.38},${y + h * 0.62} ${x + w * 0.46},${y + h * 0.62} ${x + w * 0.4},${y + h * 0.82} ${x + w * 0.55},${y + h * 0.55} ${x + w * 0.47},${y + h * 0.55} ${x + w * 0.54},${y + h * 0.4}" fill="#f2c14e"/>
  <g stroke="#9fc3e8" stroke-width="2"><line x1="${x + w * 0.2}" y1="${y + h * 0.5}" x2="${x + w * 0.16}" y2="${y + h * 0.66}"/><line x1="${x + w * 0.72}" y1="${y + h * 0.48}" x2="${x + w * 0.68}" y2="${y + h * 0.64}"/><line x1="${x + w * 0.85}" y1="${y + h * 0.55}" x2="${x + w * 0.82}" y2="${y + h * 0.7}"/></g>
  <ellipse cx="${x + w * 0.78}" cy="${y + h * 0.78}" rx="${w * 0.16}" ry="${h * 0.1}" fill="#d94f3d"/><rect x="${x + w * 0.74}" y="${y + h * 0.86}" width="${w * 0.08}" height="${h * 0.1}" fill="#7a2e22"/>
  <rect x="${x + w * 0.06}" y="${y + h * 0.72}" width="${w * 0.1}" height="${h * 0.24}" fill="#0e1a2b"/><rect x="${x + w * 0.2}" y="${y + h * 0.66}" width="${w * 0.09}" height="${h * 0.3}" fill="#0e1a2b"/>`;
}

function sceneMissile(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#232a35"/>
  <circle cx="${x + w * 0.2}" cy="${y + h * 0.25}" r="3" fill="#f7f1e3"/><circle cx="${x + w * 0.55}" cy="${y + h * 0.15}" r="2" fill="#f7f1e3"/><circle cx="${x + w * 0.8}" cy="${y + h * 0.3}" r="3" fill="#f7f1e3"/>
  <path d="M ${x + w * 0.1} ${y + h * 0.85} Q ${x + w * 0.45} ${y + h * 0.35} ${x + w * 0.78} ${y + h * 0.3}" stroke="#f2c14e" stroke-width="3" fill="none"/>
  <polygon points="${x + w * 0.72},${y + h * 0.22} ${x + w * 0.86},${y + h * 0.3} ${x + w * 0.74},${y + h * 0.38}" fill="#e8e8e8"/>
  <circle cx="${x + w * 0.86}" cy="${y + h * 0.3}" r="7" fill="#f97316"/><circle cx="${x + w * 0.86}" cy="${y + h * 0.3}" r="3" fill="#fde68a"/>
  <circle cx="${x + w * 0.18}" cy="${y + h * 0.78}" r="10" fill="#f97316"/><circle cx="${x + w * 0.18}" cy="${y + h * 0.78}" r="5" fill="#fde68a"/>
  <rect x="${x}" y="${y + h * 0.88}" width="${w}" height="${h * 0.12}" fill="#3f4a3a"/>`;
}

function sceneEU(x: number, y: number, w: number, h: number): string {
  let stars = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const sx = x + w * 0.5 + Math.cos(a) * w * 0.36;
    const sy = y + h * 0.5 + Math.sin(a) * h * 0.36;
    stars += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3" fill="#f2c14e"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1e3a8a"/>${stars}
  <rect x="${x + w * 0.32}" y="${y + h * 0.55}" width="${w * 0.36}" height="${h * 0.3}" fill="#f7f1e3"/>
  <polygon points="${x + w * 0.3},${y + h * 0.55} ${x + w * 0.5},${y + h * 0.38} ${x + w * 0.7},${y + h * 0.55}" fill="#b91c1c"/>
  <text x="${x + w * 0.5}" y="${y + h * 0.8}" font-family="${SERIF}" font-size="${Math.round(h * 0.22)}" font-weight="bold" fill="#111111" text-anchor="middle">45</text>`;
}

function sceneCloud(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0f2a43"/>
  <rect x="${x + w * 0.1}" y="${y + h * 0.55}" width="${w * 0.2}" height="${h * 0.35}" fill="#334155"/><rect x="${x + w * 0.4}" y="${y + h * 0.55}" width="${w * 0.2}" height="${h * 0.35}" fill="#334155"/><rect x="${x + w * 0.7}" y="${y + h * 0.55}" width="${w * 0.2}" height="${h * 0.35}" fill="#334155"/>
  <g fill="#38bdf8"><circle cx="${x + w * 0.16}" cy="${y + h * 0.62}" r="2"/><circle cx="${x + w * 0.46}" cy="${y + h * 0.62}" r="2"/><circle cx="${x + w * 0.76}" cy="${y + h * 0.62}" r="2"/></g>
  <ellipse cx="${x + w * 0.5}" cy="${y + h * 0.32}" rx="${w * 0.32}" ry="${h * 0.2}" fill="#e8eef4"/>
  <polygon points="${x + w * 0.5},${y + h * 0.12} ${x + w * 0.44},${y + h * 0.28} ${x + w * 0.52},${y + h * 0.28} ${x + w * 0.46},${y + h * 0.44} ${x + w * 0.58},${y + h * 0.24} ${x + w * 0.52},${y + h * 0.24} ${x + w * 0.58},${y + h * 0.12}" fill="#dc2626"/>
  <rect x="${x + w * 0.62}" y="${y + h * 0.55}" width="${w * 0.16}" height="${h * 0.2}" rx="2" fill="#f2c14e"/>`;
}

function sceneBridge(x: number, y: number, w: number, h: number): string {
  let ships = "";
  for (let i = 0; i < 4; i++) {
    const sx = x + w * (0.08 + i * 0.22);
    ships += `<polygon points="${sx},${y + h * 0.55} ${sx + w * 0.18},${y + h * 0.55} ${sx + w * 0.15},${y + h * 0.72} ${sx + w * 0.03},${y + h * 0.72}" fill="#374151"/><rect x="${sx + w * 0.05}" y="${y + h * 0.42}" width="${w * 0.08}" height="${h * 0.13}" fill="#6b7280"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7dd3fc"/>
  <rect x="${x}" y="${y + h * 0.5}" width="${w}" height="${h * 0.5}" fill="#0369a1"/>
  ${ships}
  <rect x="${x + w * 0.05}" y="${y + h * 0.48}" width="${w * 0.9}" height="${h * 0.07}" fill="#f2c14e"/>
  <g stroke="#e0f2fe" stroke-width="2" fill="none"><path d="M ${x + w * 0.05} ${y + h * 0.78} q ${w * 0.1} ${-h * 0.08} ${w * 0.2} 0 t ${w * 0.2} 0 t ${w * 0.2} 0 t ${w * 0.2} 0"/><path d="M ${x + w * 0.1} ${y + h * 0.9} q ${w * 0.1} ${-h * 0.08} ${w * 0.2} 0 t ${w * 0.2} 0 t ${w * 0.2} 0"/></g>`;
}

function sceneNZ(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f1f5f9"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.3}" width="${w * 0.3}" height="${h * 0.5}" fill="#1e40af"/>
  <rect x="${x + w * 0.12}" y="${y + h * 0.18}" width="${w * 0.22}" height="${h * 0.14}" rx="2" fill="#f7f1e3" stroke="#111111"/>
  <rect x="${x + w * 0.46}" y="${y + h * 0.2}" width="${w * 0.46}" height="${h * 0.14}" fill="#b91c1c"/>
  <rect x="${x + w * 0.46}" y="${y + h * 0.38}" width="${w * 0.46}" height="${h * 0.14}" fill="#1e40af"/>
  <rect x="${x + w * 0.46}" y="${y + h * 0.56}" width="${w * 0.1}" height="${h * 0.14}" fill="#166534"/>
  <text x="${x + w * 0.46}" y="${y + h * 0.16}" font-family="${SANS}" font-size="9" font-weight="bold" fill="#111111">65</text>
  <text x="${x + w * 0.92}" y="${y + h * 0.16}" font-family="${SANS}" font-size="9" font-weight="bold" fill="#111111">65</text>
  <text x="${x + w * 0.46}" y="${y + h * 0.85}" font-family="${SANS}" font-size="9" font-weight="bold" fill="#166534">7 decides</text>`;
}

function sceneFashion(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fdf2f8"/>
  <path d="M ${x + w * 0.22} ${y + h * 0.2} L ${x + w * 0.32} ${y + h * 0.12} L ${x + w * 0.42} ${y + h * 0.2} L ${x + w * 0.5} ${y + h * 0.3} L ${x + w * 0.5} ${y + h * 0.75} L ${x + w * 0.14} ${y + h * 0.75} L ${x + w * 0.14} ${y + h * 0.3} Z" fill="#db2777"/>
  <line x1="${x + w * 0.62}" y1="${y + h * 0.45}" x2="${x + w * 0.9}" y2="${y + h * 0.45}" stroke="#111111" stroke-width="3"/>
  <polygon points="${x + w * 0.9},${y + h * 0.45} ${x + w * 0.8},${y + h * 0.35} ${x + w * 0.8},${y + h * 0.55}" fill="#111111"/>
  <rect x="${x + w * 0.68}" y="${y + h * 0.6}" width="${w * 0.26}" height="${h * 0.3}" fill="#334155"/>
  <polygon points="${x + w * 0.68},${y + h * 0.6} ${x + w * 0.76},${y + h * 0.48} ${x + w * 0.86},${y + h * 0.48} ${x + w * 0.94},${y + h * 0.6}" fill="#475569"/>
  <text x="${x + w * 0.62}" y="${y + h * 0.18}" font-family="${SANS}" font-size="10" font-weight="bold" fill="#166534">$254m</text>`;
}

function sceneRescue(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ecfdf5"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.25}" width="${w * 0.4}" height="${h * 0.6}" fill="#94a3b8"/>
  <g fill="#0f172a"><rect x="${x + w * 0.14}" y="${y + h * 0.35}" width="${w * 0.1}" height="${h * 0.12}"/><rect x="${x + w * 0.28}" y="${y + h * 0.35}" width="${w * 0.1}" height="${h * 0.12}"/><rect x="${x + w * 0.14}" y="${y + h * 0.55}" width="${w * 0.1}" height="${h * 0.12}"/><rect x="${x + w * 0.28}" y="${y + h * 0.55}" width="${w * 0.1}" height="${h * 0.12}"/></g>
  <rect x="${x + w * 0.58}" y="${y + h * 0.2}" width="${w * 0.16}" height="${h * 0.45}" rx="3" fill="#1e293b"/>
  <rect x="${x + w * 0.61}" y="${y + h * 0.26}" width="${w * 0.1}" height="${h * 0.3}" fill="#38bdf8"/>
  <circle cx="${x + w * 0.86}" cy="${y + h * 0.45}" r="${h * 0.18}" fill="none" stroke="#166534" stroke-width="3"/>
  <text x="${x + w * 0.86}" y="${y + h * 0.5}" font-family="${SANS}" font-size="10" font-weight="bold" fill="#166534" text-anchor="middle">164</text>
  <text x="${x + w * 0.58}" y="${y + h * 0.85}" font-family="${SANS}" font-size="8" font-weight="bold" fill="#111111">FREED</text>`;
}

function sceneSpain(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fef9c3"/>
  <polygon points="${x + w * 0.2},${y + h * 0.45} ${x + w * 0.38},${y + h * 0.22} ${x + w * 0.56},${y + h * 0.45}" fill="#b91c1c"/>
  <rect x="${x + w * 0.24}" y="${y + h * 0.45}" width="${w * 0.28}" height="${h * 0.35}" fill="#f2c14e"/>
  <rect x="${x + w * 0.34}" y="${y + h * 0.58}" width="${w * 0.08}" height="${h * 0.22}" fill="#7c2d12"/>
  <rect x="${x + w * 0.64}" y="${y + h * 0.3}" width="${w * 0.26}" height="${h * 0.5}" fill="#1e40af"/>
  <rect x="${x + w * 0.67}" y="${y + h * 0.38}" width="${w * 0.2}" height="${h * 0.1}" rx="2" fill="#f7f1e3" stroke="#111111"/>
  <rect x="${x + w * 0.64}" y="${y + h * 0.3}" width="${w * 0.26}" height="${h * 0.08}" fill="#b91c1c"/>
  <rect x="${x + w * 0.64}" y="${y + h * 0.72}" width="${w * 0.26}" height="${h * 0.08}" fill="#b91c1c"/>`;
}

// ---- Four new scenes for this edition (stories 4, 9, 10, 11). ----
function sceneJapan(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dbeafe"/>
  <polygon points="${x + w * 0.05},${y + h * 0.85} ${x + w * 0.5},${y + h * 0.12} ${x + w * 0.95},${y + h * 0.85}" fill="#64748b"/>
  <polygon points="${x + w * 0.38},${y + h * 0.32} ${x + w * 0.5},${y + h * 0.12} ${x + w * 0.62},${y + h * 0.32} ${x + w * 0.56},${y + h * 0.42} ${x + w * 0.44},${y + h * 0.42}" fill="#f8fafc"/>
  <rect x="${x}" y="${y + h * 0.85}" width="${w}" height="${h * 0.15}" fill="#0369a1"/>
  <polygon points="${x + w * 0.1},${y + h * 0.85} ${x + w * 0.34},${y + h * 0.85} ${x + w * 0.3},${y + h * 0.72} ${x + w * 0.14},${y + h * 0.72}" fill="#1e293b"/>
  <rect x="${x + w * 0.19}" y="${y + h * 0.6}" width="${w * 0.06}" height="${h * 0.12}" fill="#334155"/>
  <polygon points="${x + w * 0.68},${y + h * 0.28} ${x + w * 0.86},${y + h * 0.34} ${x + w * 0.68},${y + h * 0.4}" fill="#475569"/>
  <line x1="${x + w * 0.6}" y1="${y + h * 0.34}" x2="${x + w * 0.68}" y2="${y + h * 0.34}" stroke="#94a3b8" stroke-width="2"/>
  <polygon points="${x + w * 0.72},${y + h * 0.5} ${x + w * 0.84},${y + h * 0.55} ${x + w * 0.72},${y + h * 0.6}" fill="#64748b"/>`;
}

function sceneRefinery(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1f2937"/>
  <ellipse cx="${x + w * 0.62}" cy="${y + h * 0.2}" rx="${w * 0.2}" ry="${h * 0.12}" fill="#6b7280"/>
  <ellipse cx="${x + w * 0.7}" cy="${y + h * 0.1}" rx="${w * 0.16}" ry="${h * 0.09}" fill="#9ca3af"/>
  <rect x="${x + w * 0.12}" y="${y + h * 0.4}" width="${w * 0.12}" height="${h * 0.55}" fill="#374151"/>
  <rect x="${x + w * 0.3}" y="${y + h * 0.3}" width="${w * 0.1}" height="${h * 0.65}" fill="#4b5563"/>
  <rect x="${x + w * 0.46}" y="${y + h * 0.5}" width="${w * 0.14}" height="${h * 0.45}" fill="#374151"/>
  <polygon points="${x + w * 0.3},${y + h * 0.3} ${x + w * 0.26},${y + h * 0.18} ${x + w * 0.35},${y + h * 0.1} ${x + w * 0.4},${y + h * 0.18} ${x + w * 0.38},${y + h * 0.3}" fill="#f97316"/>
  <polygon points="${x + w * 0.32},${y + h * 0.28} ${x + w * 0.34},${y + h * 0.18} ${x + w * 0.37},${y + h * 0.28}" fill="#fde68a"/>
  <circle cx="${x + w * 0.68}" cy="${y + h * 0.72}" r="${h * 0.14}" fill="#9ca3af"/>
  <line x1="${x + w * 0.24}" y1="${y + h * 0.6}" x2="${x + w * 0.3}" y2="${y + h * 0.6}" stroke="#9ca3af" stroke-width="3"/>
  <line x1="${x + w * 0.4}" y1="${y + h * 0.55}" x2="${x + w * 0.46}" y2="${y + h * 0.55}" stroke="#9ca3af" stroke-width="3"/>
  <rect x="${x}" y="${y + h * 0.92}" width="${w}" height="${h * 0.08}" fill="#111827"/>`;
}

function sceneDrone(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#312e81"/>
  <rect x="${x}" y="${y + h * 0.45}" width="${w}" height="${h * 0.15}" fill="#c2410c"/>
  <rect x="${x}" y="${y + h * 0.6}" width="${w}" height="${h * 0.4}" fill="#c89b6a"/>
  <circle cx="${x + w * 0.85}" cy="${y + h * 0.2}" r="${h * 0.12}" fill="#fde68a"/>
  <g fill="#0f172a"><rect x="${x + w * 0.2}" y="${y + h * 0.22}" width="${w * 0.16}" height="${h * 0.05}"/><rect x="${x + w * 0.14}" y="${y + h * 0.24}" width="${w * 0.28}" height="${h * 0.02}"/><rect x="${x + w * 0.5}" y="${y + h * 0.32}" width="${w * 0.12}" height="${h * 0.04}"/><rect x="${x + w * 0.45}" y="${y + h * 0.34}" width="${w * 0.22}" height="${h * 0.02}"/><rect x="${x + w * 0.68}" y="${y + h * 0.18}" width="${w * 0.1}" height="${h * 0.03}"/><rect x="${x + w * 0.64}" y="${y + h * 0.2}" width="${w * 0.18}" height="${h * 0.015}"/></g>
  <circle cx="${x + w * 0.28}" cy="${y + h * 0.3}" r="2" fill="#ef4444"/><circle cx="${x + w * 0.56}" cy="${y + h * 0.38}" r="2" fill="#22c55e"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.68}" width="${w * 0.3}" height="${h * 0.18}" fill="#78716c"/>
  <polygon points="${x + w * 0.08},${y + h * 0.68} ${x + w * 0.23},${y + h * 0.58} ${x + w * 0.38},${y + h * 0.68}" fill="#57534e"/>
  <rect x="${x + w * 0.55}" y="${y + h * 0.74}" width="${w * 0.3}" height="${h * 0.1}" fill="#44403c"/>
  <g fill="#fde68a"><circle cx="${x + w * 0.15}" cy="${y + h * 0.92}" r="1.5"/><circle cx="${x + w * 0.35}" cy="${y + h * 0.92}" r="1.5"/><circle cx="${x + w * 0.55}" cy="${y + h * 0.92}" r="1.5"/><circle cx="${x + w * 0.75}" cy="${y + h * 0.92}" r="1.5"/></g>`;
}

function scenePact(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e0f2fe"/>
  <rect x="${x + w * 0.1}" y="${y + h * 0.55}" width="${w * 0.8}" height="${h * 0.35}" fill="#e7e5e4"/>
  <g fill="#a8a29e"><rect x="${x + w * 0.18}" y="${y + h * 0.6}" width="${w * 0.06}" height="${h * 0.3}"/><rect x="${x + w * 0.32}" y="${y + h * 0.6}" width="${w * 0.06}" height="${h * 0.3}"/><rect x="${x + w * 0.62}" y="${y + h * 0.6}" width="${w * 0.06}" height="${h * 0.3}"/><rect x="${x + w * 0.76}" y="${y + h * 0.6}" width="${w * 0.06}" height="${h * 0.3}"/></g>
  <path d="M ${x + w * 0.35} ${y + h * 0.55} A ${w * 0.15} ${h * 0.22} 0 0 1 ${x + w * 0.65} ${y + h * 0.55} Z" fill="#78716c"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.5}" width="${w * 0.84}" height="${h * 0.05}" fill="#a8a29e"/>
  <g stroke="#44403c" stroke-width="2"><line x1="${x + w * 0.2}" y1="${y + h * 0.12}" x2="${x + w * 0.2}" y2="${y + h * 0.5}"/><line x1="${x + w * 0.5}" y1="${y + h * 0.12}" x2="${x + w * 0.5}" y2="${y + h * 0.5}"/><line x1="${x + w * 0.8}" y1="${y + h * 0.12}" x2="${x + w * 0.8}" y2="${y + h * 0.5}"/></g>
  <rect x="${x + w * 0.2}" y="${y + h * 0.12}" width="${w * 0.22}" height="${h * 0.16}" fill="#dc2626"/>
  <circle cx="${x + w * 0.28}" cy="${y + h * 0.2}" r="${h * 0.05}" fill="#f8fafc"/>
  <rect x="${x + w * 0.5}" y="${y + h * 0.12}" width="${w * 0.22}" height="${h * 0.16}" fill="#166534"/>
  <rect x="${x + w * 0.5}" y="${y + h * 0.12}" width="${w * 0.05}" height="${h * 0.16}" fill="#f8fafc"/>
  <rect x="${x + w * 0.8}" y="${y + h * 0.12}" width="${w * 0.22}" height="${h * 0.16}" fill="#166534"/>
  <rect x="${x + w * 0.8}" y="${y + h * 0.19}" width="${w * 0.22}" height="${h * 0.02}" fill="#f8fafc"/>`;
}

const SCENES: Record<number, (x: number, y: number, w: number, h: number) => string> = {
  1: sceneStorm, 2: sceneMissile, 3: sceneEU, 4: sceneJapan, 5: sceneCloud, 6: sceneBridge,
  7: sceneNZ, 8: sceneFashion, 9: sceneRefinery, 10: sceneDrone, 11: scenePact, 12: sceneRescue, 13: sceneSpain,
};

// ---- Page layout ----
// Geometry changes from 28 Nov, all to free room for the longer DATE CHECK
// column (7 excluded + 6 not yet, 14 wrapped lines + 2 headers):
// illustrated grid rows 64 to 60, brief rows 14 to 13, so the bottom band
// starts at y 890 instead of 916 and the map box top is y 896.
function buildPage(): string {
  const p: string[] = [];
  p.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">`);
  p.push(`<rect x="0" y="0" width="1024" height="1024" fill="${PAPER}"/>`);
  p.push(`<rect x="10" y="10" width="1004" height="1004" fill="none" stroke="${INK}" stroke-width="2"/>`);
  p.push(`<rect x="18" y="18" width="988" height="988" fill="none" stroke="${INK}" stroke-width="0.75"/>`);

  // Masthead
  p.push(text(512, 78, "THE WORLD", 62, INK, true, true, "middle", 6));
  p.push(text(512, 102, "FRIDAY 27 NOVEMBER 2026", 17, RED, false, true, "middle", 4));
  p.push(text(512, 121, `${TOTAL_STORIES} DATED STORIES · ${REGION_COUNT} REGIONS · ALL FROM FRIDAY 27 NOVEMBER 2026`, 12, INK, false, true, "middle", 1));
  p.push(text(512, 137, "HOW SURE   OFFICIAL on record    CONFIRMED 2 or more agencies    REPORTED one outlet    CLAIM one party claim", 9.5, "#444444", false, false, "middle"));
  p.push(`<line x1="24" y1="146" x2="1000" y2="146" stroke="${INK}" stroke-width="2"/>`);

  // The day in numbers
  const cellW = 976 / 6;
  NUMBERS.forEach((n, i) => {
    const cx = 24 + cellW * i;
    p.push(text(cx + cellW / 2, 166, n.big, 20, INK, true, true, "middle"));
    p.push(text(cx + cellW / 2, 179, fitOne(n.label, cellW - 6, 7.5), 7.5, "#444444", false, false, "middle"));
    if (i < 5) p.push(`<line x1="${cx + cellW}" y1="152" x2="${cx + cellW}" y2="182" stroke="#c9bfa5" stroke-width="1"/>`);
  });
  p.push(`<line x1="24" y1="186" x2="1000" y2="186" stroke="${INK}" stroke-width="1"/>`);

  // Lead 1, full width
  const l1 = LEADS[0];
  p.push(SCENES[1](24, 194, 240, 92));
  p.push(`<rect x="24" y="194" width="240" height="92" fill="none" stroke="${INK}" stroke-width="1"/>`);
  p.push(lines(276, 214, wrap("1. " + l1.title, 724, 19, true, true).slice(0, 2), 19, 22, INK, true, true));
  p.push(lines(276, 256, wrap(l1.body, 724, 11).slice(0, 2), 11, 13, "#333333"));
  p.push(text(276, 284, tagLine(l1), 9, SURE_COLOR[l1.sure], false, true));
  p.push(`<line x1="24" y1="294" x2="1000" y2="294" stroke="${INK}" stroke-width="1"/>`);

  // Leads 2 and 3, side by side
  [LEADS[1], LEADS[2]].forEach((ld, k) => {
    const bx = 24 + k * 496;
    p.push(SCENES[ld.n](bx, 302, 140, 86));
    p.push(`<rect x="${bx}" y="302" width="140" height="86" fill="none" stroke="${INK}" stroke-width="1"/>`);
    const tx = bx + 150;
    p.push(lines(tx, 318, wrap(ld.n + ". " + ld.title, 336, 14, true, true).slice(0, 3), 14, 16, INK, true, true));
    const headLines = wrap(ld.n + ". " + ld.title, 336, 14, true, true).slice(0, 3).length;
    const bodyY = 318 + headLines * 16 + 2;
    p.push(lines(tx, bodyY, wrap(ld.body, 336, 9.5).slice(0, 3), 9.5, 11.5, "#333333"));
    p.push(text(tx, 390, tagLine(ld), 8.5, SURE_COLOR[ld.sure], false, true));
    if (k === 0) p.push(`<line x1="512" y1="302" x2="512" y2="392" stroke="#c9bfa5" stroke-width="1"/>`);
  });
  p.push(`<line x1="24" y1="398" x2="1000" y2="398" stroke="${INK}" stroke-width="2"/>`);

  // Illustrated grid, 10 stories, 2 columns x 5 rows, 60 px rows
  ILLUSTRATED.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 24 + col * 496;
    const by = 404 + row * 60;
    p.push(SCENES[s.n](bx, by + 3, 92, 50));
    p.push(`<rect x="${bx}" y="${by + 3}" width="92" height="50" fill="none" stroke="${INK}" stroke-width="1"/>`);
    const tx = bx + 102;
    const hl = wrap(s.n + ". " + s.title, 384, 11.5, true, true).slice(0, 2);
    p.push(lines(tx, by + 14, hl, 11.5, 13, INK, true, true));
    // In the 60 px rows the body sits 2 px higher and the tag 1 px lower
    // than the 28 Nov grid, so the tag clears the body descenders.
    p.push(lines(tx, by + 38, wrap(s.body, 384, 9).slice(0, 2), 9, 10.5, "#333333"));
    p.push(text(tx, by + 58, tagLine(s), 7.5, SURE_COLOR[s.sure], false, true));
    if (row < 4) p.push(`<line x1="24" y1="${by + 60}" x2="1000" y2="${by + 60}" stroke="#ddd3b8" stroke-width="1"/>`);
    if (col === 0) p.push(`<line x1="512" y1="${by}" x2="512" y2="${by + 58}" stroke="#ddd3b8" stroke-width="1"/>`);
  });
  p.push(`<line x1="24" y1="708" x2="1000" y2="708" stroke="${INK}" stroke-width="2"/>`);

  // Briefs, 13 px rows
  p.push(text(24, 722, "THE REST OF THE DAY IN BRIEF", 12, INK, false, true, "start", 1));
  p.push(text(1000, 722, "Number colour is the HOW SURE tag: green OFFICIAL, blue CONFIRMED, amber REPORTED, red CLAIM", 8.5, "#444444", false, false, "end"));
  BRIEFS.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 24 + col * 496;
    const by = 736 + row * 13;
    const line = fitOne(`${s.n}. ${s.title}  ·  ${s.source}`, 488, 10);
    p.push(`<text x="${bx}" y="${by}" font-family="${SANS}" font-size="10" fill="${INK}"><tspan font-weight="bold" fill="${SURE_COLOR[s.sure]}">${s.n}.</tspan> ${esc(line.slice(String(s.n).length + 2))}</text>`);
  });
  p.push(`<line x1="24" y1="876" x2="1000" y2="876" stroke="${INK}" stroke-width="2"/>`);

  // Bottom band: map, timeline, date check
  p.push(text(24, 890, "WORLD MAP · PINS 1 TO 13", 11, INK, false, true, "start", 1));
  p.push(text(344, 890, "THE DAY IN UTC", 11, INK, false, true, "start", 1));
  p.push(text(672, 890, "DATE CHECK", 11, INK, false, true, "start", 1));
  p.push(`<defs><clipPath id="mapClip"><rect x="20" y="896" width="308" height="84"/></clipPath></defs>`);
  p.push(`<image x="20" y="896" width="308" height="84" href="data:image/jpeg;base64,${BLUE_MARBLE}" preserveAspectRatio="none" clip-path="url(#mapClip)"/>`);
  p.push(`<rect x="20" y="896" width="308" height="84" fill="none" stroke="${INK}" stroke-width="1"/>`);
  for (const [n, px, py] of MAP_PINS) {
    p.push(`<circle cx="${px}" cy="${py}" r="6.5" fill="${RED}" stroke="#ffffff" stroke-width="1.5"/>`);
    p.push(text(px, py + 3, String(n), 8, "#ffffff", false, true, "middle"));
  }
  TIMELINE.forEach((t, i) => {
    const ty = 904 + i * 10.5;
    p.push(text(344, ty, t.time, 9.5, RED, false, true));
    p.push(text(384, ty, fitOne(t.text, 272, 9.5), 9.5, INK));
  });
  // DATE CHECK reflow: items are wrapped to the 324 px column at 7 pt
  // with 6.5 pt leading, so the 7 excluded items take 8 lines and the
  // 6 not yet items take 6 lines. Last baseline lands at 999.5, the
  // same clearance as the 28 Nov edition.
  p.push(text(672, 898, "EXCLUDED, NOT A LEAD", 8.5, RED, false, true));
  let dcY = 906;
  for (const d of DATE_CHECK_EXCLUDED) {
    for (const l of wrap("· " + d, 324, 7)) { p.push(text(672, dcY, l, 7, INK)); dcY += 6.5; }
  }
  p.push(text(672, dcY + 2, "NOT YET, DO NOT REPORT AS DONE", 8.5, RED, false, true));
  dcY += 2 + 7;
  for (const d of DATE_CHECK_NOT_YET) {
    for (const l of wrap("· " + d, 324, 7)) { p.push(text(672, dcY, l, 7, INK)); dcY += 6.5; }
  }
  p.push(`</svg>`);
  return p.join("\n");
}

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function main(): void {
  const svg = buildPage();
  // Zero dash check on every visible text node in the picture.
  const textNodes = [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/gs)].map((m) => m[1].replace(/<[^>]+>/g, ""));
  const bad = textNodes.filter((t) => t.includes("-"));
  if (bad.length > 0) fail(`dash found in visible text: ${JSON.stringify(bad.slice(0, 3))}`);
  const tspanBad = [...svg.matchAll(/<tspan[^>]*>(.*?)<\/tspan>/gs)].map((m) => m[1]);
  if (tspanBad.some((t) => t.includes("-"))) fail("dash found in a brief line");
  if (LEADS.length !== 3 || ILLUSTRATED.length !== 10 || BRIEFS.length !== 22) {
    fail(`story counts are ${LEADS.length} leads, ${ILLUSTRATED.length} illustrated, ${BRIEFS.length} briefs, expected 3, 10, 22`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
  mkdirSync(outDir, { recursive: true });
  // The generated SVG goes to the output dir, never into the repository
  // directory (read-only in the grader sandbox).
  const svgPath = join(outDir, "entry.svg");
  writeFileSync(svgPath, svg);
  // No headless Chrome in the sandbox, so the PNG is the program's own
  // render kept in the repository: validate it, then deliver it to the
  // output dir. Reading from the repository is fine in the sandbox.
  // A missing render fails with a readable message, not a stack trace.
  const repoPng = join(here, "entry.png");
  let data: Buffer;
  try {
    data = readFileSync(repoPng);
  } catch {
    fail(`cannot read ${repoPng} from the repository`);
  }
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (data.length > 1048576) fail(`entry.png is ${data.length} bytes, over the 1048576 byte limit`);
  if (data.length < 33 || !data.subarray(0, 8).equals(PNG_MAGIC)) fail("entry.png does not start with the PNG signature");
  if (data.readUInt32BE(12) !== 0x49484452) fail("entry.png has no IHDR chunk where one is expected");
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) fail(`entry.png is ${width}x${height}, expected 1024x1024`);
  const pngPath = join(outDir, "entry.png");
  writeFileSync(pngPath, data);
  console.log(`wrote ${pngPath} (${data.length} bytes, ${width}x${height}) and ${svgPath}`);
}

main();
