// Builds the client logos (T1.4, D6) from the official originals in ./originals:
//   rasterize (SVG with sharp, PDF page region with mupdf, raster crop) → circle mask → white to alpha → trim to the ink →
//   measure aspect and ink density → normalized display height → master PNG at 3× the row.
// Writes:
//   src/assets/clients/[id].png     color master (the grid shows it in color since 2026-12-20)
//   src/assets/clients/metrics.ts   aspect, height (fraction of the row), density, monoOpacity[, monoBrightness]
// Prints one row per client to tune `opticalAdjust` in sources.mjs. Review at /dev/clients.
// Third-party SVGs are only rasterized here: none is served to the site.
// Usage: pnpm clients:build   (mupdf + the sharp bundled with Next.js)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import * as mupdf from "mupdf";
import {
  ASPECT_EXPONENT,
  BASE_HEIGHT,
  DENSITY_EXPONENT,
  MASTER_SCALE,
  MAX_HEIGHT,
  MAX_WIDTH,
  MIN_HEIGHT,
  MONO_TARGET_INK,
  ROW_PX,
  clientSources,
} from "./sources.mjs";

const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));

const ORIGINALS_DIR = "scripts/clients/originals";
const ASSETS_DIR = "src/assets/clients";
const METRICS_PATH = `${ASSETS_DIR}/metrics.ts`;
/** Working height of a rasterized vector source, in px (well above the 240 px master) */
const WORK_PX = 1600;
/** Ink below this (alpha × darkness) does not count when trimming: antialiasing dust */
const TRIM_INK = 0.04;
/** Percentile of the darkness of the opaque pixels taken as the logo's ink tone */
const INK_PERCENTILE = 0.75;

// ---------------------------------------------------------------------------------------------
// Loading: every source ends as { data: RGBA bytes, width, height }

async function loadRaster(file, options = {}, rect) {
  // sRGB first: a grayscale PNG would give 2 channels and a CMYK JPG 5
  let image = sharp(file, options);
  if (rect) image = image.extract({ left: rect[0], top: rect[1], width: rect[2], height: rect[3] });
  const { data, info } = await image
    .toColourspace("srgb")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`${file}: expected RGBA, got ${info.channels} channels`);
  return { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: info.width, height: info.height };
}

async function loadSvg(file) {
  const { height } = await sharp(file).metadata(); // at 72 dpi
  return loadRaster(file, { density: Math.min(2400, (72 * WORK_PX) / height) });
}

/** Renders only the region `rect` of a PDF page (the whole page without one), on white */
function loadPdfRegion(file, pageIndex, rect) {
  const doc = mupdf.Document.openDocument(readFileSync(file), "application/pdf");
  const page = doc.loadPage(pageIndex);
  const [x0, y0, x1, y1] = page.getBounds();
  const [x, y, w, h] = rect ?? [x0, y0, x1 - x0, y1 - y0];
  const scale = WORK_PX / h;
  const bbox = [x * scale, y * scale, (x + w) * scale, (y + h) * scale].map(Math.round);
  const pixmap = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, bbox, false);
  pixmap.clear(255);
  const device = new mupdf.DrawDevice(mupdf.Matrix.scale(scale, scale), pixmap);
  page.run(device, mupdf.Matrix.identity);
  device.close();

  const width = pixmap.getWidth();
  const height = pixmap.getHeight();
  const stride = pixmap.getStride();
  const rgb = pixmap.getPixels();
  const data = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const from = row * stride + col * 3;
      const to = (row * width + col) * 4;
      data[to] = rgb[from];
      data[to + 1] = rgb[from + 1];
      data[to + 2] = rgb[from + 2];
      data[to + 3] = 255;
    }
  }
  return { data, width, height };
}

function load(source) {
  const file = path.join(ORIGINALS_DIR, source.file);
  const ext = path.extname(file).toLowerCase();
  if (ext === ".pdf") return loadPdfRegion(file, source.page ?? 0, source.rect);
  if (ext === ".svg") return loadSvg(file);
  return loadRaster(file, {}, source.rect);
}

/**
 * Clears everything outside the circle inscribed in the image, with a 1 px antialiased edge: a
 * round badge delivered as a JPG (no alpha) comes on a square of black or white corners
 */
function circleMask({ data, width, height }, inset = 0) {
  const [cx, cy] = [width / 2, height / 2];
  const radius = Math.min(width, height) / 2 - inset;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = Math.min(1, Math.max(0, radius - distance + 0.5));
      const i = (y * width + x) * 4 + 3;
      data[i] = Math.round(data[i] * coverage);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Processing

/** Near-white pixels (every channel ≥ floor) to pure white: a compressed background (WebP noise
 *  around 245–254) would otherwise survive whiteToAlpha as a faint veil */
function whiteFloor({ data }, floor) {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] >= floor && data[i + 1] >= floor && data[i + 2] >= floor) data[i] = data[i + 1] = data[i + 2] = 255;
  }
}

/** Color-to-alpha against white: the result composited over white is the original, exactly */
function whiteToAlpha({ data }) {
  for (let i = 0; i < data.length; i += 4) {
    const a0 = data[i + 3] / 255;
    if (a0 === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = Math.max(255 - r, 255 - g, 255 - b) / 255;
    if (a === 0) {
      data[i + 3] = 0;
      continue;
    }
    data[i] = 255 - (255 - r) / a;
    data[i + 1] = 255 - (255 - g) / a;
    data[i + 2] = 255 - (255 - b) / a;
    data[i + 3] = a * a0 * 255;
  }
}

/**
 * A logo flattened onto black (a transparent PNG saved as JPG): near-black turns transparent
 * with a short ramp, and every other pixel keeps its color. Not color-to-alpha against black,
 * which would turn dark gray lettering into a faint white veil
 */
function blackToAlpha({ data }, [low, high] = [10, 36]) {
  for (let i = 0; i < data.length; i += 4) {
    const brightest = Math.max(data[i], data[i + 1], data[i + 2]);
    data[i + 3] = Math.round(data[i + 3] * Math.min(1, Math.max(0, (brightest - low) / (high - low))));
  }
}

/**
 * A white mark on a solid color (an app-icon square) becomes the mark in that color on
 * transparency: alpha = how white the pixel is, color = the background's, sampled at a corner
 */
function negative({ data, width }) {
  const [r, g, b] = [data[(2 * width + 2) * 4], data[(2 * width + 2) * 4 + 1], data[(2 * width + 2) * 4 + 2]];
  // The JPG's noise and the square's uneven shade stay below this margin, fully transparent
  const floor = Math.min(r, g, b) + 90;
  for (let i = 0; i < data.length; i += 4) {
    const whiteness = (Math.min(data[i], data[i + 1], data[i + 2]) - floor) / (255 - floor);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = Math.round(data[i + 3] * Math.min(1, Math.max(0, whiteness)));
  }
}

/** Clears stray marks of a compressed original: rects [x, y, width, height] after `rect` */
function erase({ data, width }, rects) {
  for (const [x0, y0, w, h] of rects) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) data[(y * width + x) * 4 + 3] = 0;
  }
}

/** sRGB luma, as CSS grayscale() weighs the channels */
const luma = (data, i) => (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;

/**
 * Box of the pixels that carry the mark. "alpha": every visible pixel, white ones included (Ara's
 * white sticker outline stays whole); "ink": neither transparent nor near-white (drops D1's white
 * margin square)
 */
function markBox({ data, width, height }, mode) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const darkest = Math.min(data[i], data[i + 1], data[i + 2]) / 255;
      const weight = mode === "alpha" ? 1 : 1 - darkest;
      if ((data[i + 3] / 255) * weight < TRIM_INK) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error("No ink found");
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function crop({ data, width }, box) {
  const out = new Uint8ClampedArray(box.width * box.height * 4);
  for (let y = 0; y < box.height; y++) {
    const from = ((box.top + y) * width + box.left) * 4;
    out.set(data.subarray(from, from + box.width * 4), y * box.width * 4);
  }
  return { data: out, width: box.width, height: box.height };
}

/**
 * density: mean darkness over the box (how heavy the mark looks in gray on white)
 * ink:     darkness of its dominant dark tone, the INK_PERCENTILE of the opaque pixels.
 *          Not the mean: the white "D" of D1 would dilute the gray of its red box, which is
 *          what the eye weighs
 */
function measure({ data, width, height }) {
  let dark = 0;
  const histogram = new Float64Array(256);
  let opaque = 0;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    const darkness = 1 - luma(data, i);
    dark += a * darkness;
    if (a > 0.5) {
      histogram[Math.round(darkness * 255)]++;
      opaque++;
    }
  }
  let ink = 0;
  for (let seen = 0, level = 0; level < 256; level++) {
    seen += histogram[level];
    if (seen >= opaque * INK_PERCENTILE) {
      ink = level / 255;
      break;
    }
  }
  return { aspect: width / height, density: dark / (width * height), ink };
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value, digits = 3) => Number(value.toFixed(digits));

function displayHeight({ aspect, density }, referenceDensity, opticalAdjust = 1) {
  const height = clamp(
    BASE_HEIGHT * aspect ** -ASPECT_EXPONENT * (referenceDensity / density) ** DENSITY_EXPONENT * opticalAdjust,
    MIN_HEIGHT,
    MAX_HEIGHT,
  );
  return Math.min(height, MAX_WIDTH / aspect);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// ---------------------------------------------------------------------------------------------

mkdirSync(ASSETS_DIR, { recursive: true });

const logos = [];
for (const source of clientSources) {
  const image = await load(source);
  if (source.circleMask) circleMask(image, source.circleMask === true ? 0 : source.circleMask);
  if (source.blackToAlpha) blackToAlpha(image);
  if (source.negative) negative(image);
  if (source.whiteFloor) whiteFloor(image, source.whiteFloor);
  if (source.whiteToAlpha) whiteToAlpha(image);
  if (source.erase) erase(image, source.erase);
  const trimmed = crop(image, markBox(image, source.trim ?? (source.whiteToAlpha ? "ink" : "alpha")));
  logos.push({ source, image: trimmed, ...measure(trimmed) });
}

const referenceDensity = median(logos.map((logo) => logo.density));
const metrics = {};
const report = [];

for (const logo of logos) {
  const { source, image } = logo;
  const height = displayHeight(logo, referenceDensity, source.opticalAdjust);
  const masterHeight = Math.round(height * ROW_PX * MASTER_SCALE);
  const masterWidth = Math.round(masterHeight * logo.aspect);
  const monoOpacity = Math.min(1, (MONO_TARGET_INK / logo.ink) * (source.monoAdjust ?? 1));
  if (image.height < masterHeight) {
    console.warn(`⚠ ${source.id}: source is ${image.height} px tall, below the ${masterHeight} px master (upscaled)`);
    if (!source.allowUpscale) process.exitCode = 1;
  }

  await sharp(Buffer.from(image.data.buffer), { raw: { width: image.width, height: image.height, channels: 4 } })
    .resize(masterWidth, masterHeight, { kernel: "lanczos3", fit: "fill" })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(`${ASSETS_DIR}/${source.id}.png`);

  metrics[source.id] = {
    aspect: round(logo.aspect),
    height: round(height),
    density: round(logo.density),
    monoOpacity: round(monoOpacity, 2),
    ...(source.monoBrightness && { monoBrightness: source.monoBrightness }),
  };
  report.push({
    id: source.id,
    "source px": `${image.width}×${image.height}`,
    "master px": `${masterWidth}×${masterHeight}`,
    "source ≥ master": image.height >= masterHeight ? "yes" : "NO",
    aspect: round(logo.aspect, 2),
    density: round(logo.density, 3),
    ink: round(logo.ink, 2),
    height: round(height, 2),
    width: round(height * logo.aspect, 2),
    mono: round(monoOpacity, 2),
  });
}

const ts = `// Generated by pnpm clients:build (scripts/clients/build-logos.mjs): do not edit by hand.
// Per client logo (T1.4): aspect = width / height; height = display height as a fraction of
// the row height of the client grid (width = height × aspect); density = mean ink over its
// box (drives the optical normalization); monoOpacity = opacity in the gray grid, so every
// logo reaches a similar gray; monoBrightness (optional) darkens it in gray only.

export type ClientLogoMetrics = { aspect: number; height: number; density: number; monoOpacity: number; monoBrightness?: number };

/** The PNG masters are drawn at MASTER_SCALE × a row of ROW_PX */
export const ROW_PX = ${ROW_PX};
export const MASTER_SCALE = ${MASTER_SCALE};

export const clientLogoMetrics: Record<string, ClientLogoMetrics> = ${JSON.stringify(metrics, null, 2)};
`;
writeFileSync(METRICS_PATH, ts);

console.table(report);
console.log(`Reference density (median): ${round(referenceDensity)} · wrote ${logos.length} logos and ${METRICS_PATH}`);
