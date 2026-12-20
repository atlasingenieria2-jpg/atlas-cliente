// Checks WCAG 2 contrast of the brand palette (T1.3): reads the --brand-* and --neutral-* tokens
// of :root in src/app/globals.css (hex or oklch) and fails if a pair meant for text misses AA.
// Usage: pnpm brand:contrast
import { readFileSync } from "node:fs";

const CSS_PATH = "src/app/globals.css";

const root = readFileSync(CSS_PATH, "utf8").match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const tokens = Object.fromEntries(
  [...root.matchAll(/--((?:brand|neutral)-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
);
tokens.white = "#ffffff";

function hexToRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function oklchToRgb(value) {
  const [L, C, h] = value.match(/oklch\(([^)]+)\)/)[1].trim().split(/\s+/).map(Number);
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const gamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  return linear.map((c) => Math.min(1, Math.max(0, gamma(c))));
}

function luminance(name) {
  const value = tokens[name];
  if (!value) throw new Error(`Token --${name} not found in ${CSS_PATH}`);
  const rgb = value.startsWith("#") ? hexToRgb(value) : oklchToRgb(value);
  const lin = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function ratio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// [foreground, background, minimum, use]. 4.5 = AA body text, 3 = AA large text and UI boundaries.
const PAIRS = [
  ["neutral-950", "white", 4.5, "body text"],
  ["brand-black", "white", 4.5, "headings"],
  ["brand-graphite", "white", 4.5, "secondary text"],
  ["neutral-500", "white", 4.5, "muted text"],
  ["neutral-500", "neutral-100", 4.5, "muted text on a tinted band"],
  ["neutral-600", "neutral-200", 4.5, "secondary text on a tinted band"],
  ["brand-red", "white", 4.5, "red text and links"],
  ["brand-red-strong", "neutral-100", 4.5, "red text on a tinted band (brand red: 4.4, avoid)"],
  ["white", "brand-red", 4.5, "primary button"],
  ["white", "brand-red-strong", 4.5, "primary button, hover"],
  ["neutral-500", "white", 3, "input borders"],
  ["neutral-50", "neutral-950", 4.5, "text on dark"],
  ["neutral-400", "neutral-950", 4.5, "muted text on dark"],
  ["neutral-400", "brand-black", 4.5, "muted text on black"],
  ["brand-red", "brand-black", 3, "red accent on black (large text and graphics only)"],
  ["neutral-300", "white", 1, "hairlines (decorative: no minimum)"],
  // Semantic tokens (T2.2): paper (white), paper-alt (neutral-50) and ink (neutral-950)
  ["neutral-600", "white", 4.5, "muted-foreground on paper"],
  ["neutral-600", "neutral-50", 4.5, "muted-foreground on paper-alt"],
  ["neutral-950", "neutral-50", 4.5, "foreground on paper-alt"],
  ["neutral-950", "neutral-100", 4.5, "secondary-foreground (Badge)"],
  ["brand-red-strong", "white", 4.5, "destructive: form error text and invalid field border"],
  ["brand-red-strong", "neutral-50", 4.5, "destructive and red text on paper-alt"],
  ["neutral-500", "neutral-50", 4.5, "input borders (≥ 3) and client placeholder (T3.5) on paper-alt"],
  ["neutral-950", "white", 3, "focus ring (ring)"],
  ["neutral-950", "neutral-50", 3, "focus ring on paper-alt"],
  ["neutral-50", "neutral-950", 3, "focus ring on ink"],
  ["neutral-950", "neutral-200", 4.5, "secondary button, hover (secondary-hover)"],
  ["neutral-400", "neutral-950", 3, "input borders on ink"],
  ["neutral-50", "neutral-800", 4.5, "secondary-foreground on ink (Badge)"],
  ["neutral-400", "neutral-800", 4.5, "muted-foreground on secondary, on ink"],
  ["neutral-50", "neutral-700", 4.5, "secondary button on ink, hover"],
  ["neutral-800", "neutral-950", 1, "hairlines on ink (decorative: no minimum)"],
];

let failed = 0;
console.log(`${"foreground".padEnd(18)}${"background".padEnd(18)}${"ratio".padStart(7)}  min  use`);
for (const [fg, bg, min, use] of PAIRS) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${fg.padEnd(18)}${bg.padEnd(18)}${r.toFixed(2).padStart(7)}  ${String(min).padEnd(3)}  ${ok ? "✓" : "✗"} ${use}`);
}
if (failed) {
  console.error(`\n${failed} pair(s) below the minimum`);
  process.exit(1);
}
