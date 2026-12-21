// Vectorizes the Atlas logo (T1.3): references/logos/atlas-logo.png → SVG and icons.
//   symbol    6 parallelograms + red triangle, rebuilt as exact geometry from measurements
//   "ATLAS"   traced with potrace (an extended grotesque: no open font matched it, IoU < 0.77)
//   subtitle  "INGENIERÍA ESTRUCTURAL" from Montserrat Bold outlines (IoU 0.91 against the PNG),
//             each letter centered on the one measured in the PNG; with the accent (user, 2026-12-16)
// Writes:
//   src/assets/brand/{symbol,logo,logo-horizontal,logo-horizontal-short}[-mono].svg
//                                                                (color via --brand-* tokens with fallback)
//   src/assets/brand/logo.ts                                     (path data for the inline Logo, T2.3)
//   src/assets/brand/reference-logo.webp                         (the PNG, for the overlay in /dev/brand)
//   src/app/{icon.svg,favicon.ico,apple-icon.png} and public/icons/*.png (web manifest)
//   public/email/logo.png and src/features/emails/templates/static/logo.png (email header, T5.1)
// Prints the IoU of each part against the PNG.
// Usage: pnpm brand:build   (potrace, opentype.js and the sharp bundled with Next.js)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";
import potrace from "potrace";

const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));

const PNG_PATH = "references/logos/atlas-logo.png";
const FONT_PATH = "scripts/brand/fonts/Montserrat-Bold.ttf";
const BRAND_DIR = "src/assets/brand";
const LABEL = "Atlas Ingeniería Estructural";
const REFERENCE_SIZE = 1254; // the PNG is square

// Measured colors (median inside each shape of atlas-logo.png). They live as tokens in
// globals.css; the SVG files reference the tokens with these values as fallback.
const TONES = {
  black: { token: "--brand-black", hex: "#000000" },
  graphite: { token: "--brand-graphite", hex: "#565553" },
  red: { token: "--brand-red", hex: "#e50005" },
};

// ---------------------------------------------------------------------------------------------
// Paths: lists of absolute commands { c: "M" | "L" | "C" | "Q" | "Z", p: [[x, y], ...] }

function parsePathData(d) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const arity = { M: 1, L: 1, C: 3, Q: 2, Z: 0 };
  const out = [];
  let i = 0;
  let cmd = null;
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) {
      cmd = tokens[i++];
      if (!(cmd in arity)) throw new Error(`Unsupported path command "${cmd}"`);
      if (cmd === "Z") {
        out.push({ c: "Z", p: [] });
        continue;
      }
    }
    const p = [];
    for (let k = 0; k < arity[cmd]; k++) p.push([+tokens[i++], +tokens[i++]]);
    out.push({ c: cmd, p });
    if (cmd === "M") cmd = "L"; // implicit lineto after moveto
  }
  return out;
}

const mapPath = (path, f) => path.map(({ c, p }) => ({ c, p: p.map(f) }));
const transform = (path, s, tx, ty) => mapPath(path, ([x, y]) => [x * s + tx, y * s + ty]);
const fmt = (v, decimals = 2) => String(+v.toFixed(decimals));
const serialize = (path, decimals) =>
  path.map(({ c, p }) => c + p.map(([x, y]) => `${fmt(x, decimals)} ${fmt(y, decimals)}`).join(" ")).join("");
// Lockups are in pixels of the 1254 px PNG: 0.1 is invisible at any size. The favicon grid is 32 units.
const decimalsFor = (logo) => (logo.width >= 100 ? 1 : 2);
const polygon = (pts) => [{ c: "M", p: [pts[0]] }, ...pts.slice(1).map((pt) => ({ c: "L", p: [pt] })), { c: "Z", p: [] }];

function bounds(parts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { path } of parts)
    for (const { p } of path)
      for (const [x, y] of p) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

// ---------------------------------------------------------------------------------------------
// Symbol, in pixels of atlas-logo.png. Edges fitted with sub-pixel precision; the design intent
// is regular: slope 2/3 (33.7°) on every diagonal, equal bars at an equal pitch, and mirror symmetry.

const SYMBOL = {
  cx: 626.8, // axis of symmetry
  halfGap: 2.78, // half of the vertical slit between the black and the graphite halves
  halfWidth: 138.94, // axis → outer vertical edge
  slope: 2 / 3,
  firstTop: 236.6, // top of the first bar at the slit
  pitch: 111.6,
  thickness: 64.9, // vertical thickness of each bar
  triangle: { apexY: 559.8, baseY: 625.9, halfBase: 99.15 },
};

function buildSymbol(overrides = {}) {
  const { cx, halfGap, halfWidth, slope, firstTop, pitch, thickness, triangle } = { ...SYMBOL, ...overrides };
  const drop = slope * (halfWidth - halfGap); // the outer end of each bar sits lower
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const top = firstTop + i * pitch;
    for (const side of [-1, 1]) {
      const inner = cx + side * halfGap;
      const outer = cx + side * halfWidth;
      parts.push({
        tone: side < 0 ? "black" : "graphite",
        path: polygon([
          [inner, top],
          [outer, top + drop],
          [outer, top + drop + thickness],
          [inner, top + thickness],
        ]),
      });
    }
  }
  parts.push({
    tone: "red",
    path: polygon([
      [cx, triangle.apexY],
      [cx + triangle.halfBase, triangle.baseY],
      [cx - triangle.halfBase, triangle.baseY],
    ]),
  });
  return parts;
}

// ---------------------------------------------------------------------------------------------
// "ATLAS": crop, upscale 4× (sharper corners) and blur a little before tracing: the PNG edges
// wobble, and without the blur potrace follows them with twice as many curves (same IoU)

const WORD_CROP = { left: 86, top: 686, width: 1084, height: 184 };
const TRACE_SCALE = 4;

async function traceWord() {
  const input = await sharp(PNG_PATH)
    .flatten({ background: "#ffffff" })
    .extract(WORD_CROP)
    .resize(WORD_CROP.width * TRACE_SCALE, WORD_CROP.height * TRACE_SCALE, { kernel: "lanczos3" })
    .blur(3)
    .greyscale()
    .png()
    .toBuffer();
  const tracer = new potrace.Potrace({ threshold: 128, turdSize: 50, alphaMax: 0.9, optCurve: true, optTolerance: 1 });
  await new Promise((resolve, reject) => tracer.loadImage(input, (err) => (err ? reject(err) : resolve())));
  const d = tracer.getPathTag().match(/ d="([^"]+)"/)?.[1];
  if (!d) throw new Error("potrace returned no path");
  const path = transform(parsePathData(d), 1 / TRACE_SCALE, WORD_CROP.left, WORD_CROP.top);
  return [{ tone: "black", path, evenOdd: true }];
}

// ---------------------------------------------------------------------------------------------
// Subtitle: Montserrat Bold, cap height and letter centers measured in the PNG (spaces skipped)

const SUBTITLE = {
  text: "INGENIERÍA ESTRUCTURAL",
  capTop: 907,
  baseline: 941,
  // [left, right] pixel columns of each letter in the PNG
  boxes: [
    [179, 188], [207, 239], [256, 289], [307, 335], [352, 384], [402, 411], [430, 457], [475, 505],
    [522, 531], [547, 583], [625, 652], [668, 695], [709, 738], [754, 784], [801, 832], [848, 880],
    [896, 925], [942, 973], [992, 1021], [1038, 1074], [1090, 1116],
  ],
};

function buildSubtitle() {
  const file = readFileSync(FONT_PATH);
  const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  const size = ((SUBTITLE.baseline - SUBTITLE.capTop) / font.tables.os2.sCapHeight) * font.unitsPerEm;
  const scale = size / font.unitsPerEm;
  const letters = [...SUBTITLE.text].filter((ch) => ch !== " ");
  if (letters.length !== SUBTITLE.boxes.length) throw new Error("Subtitle letters and boxes differ");
  const d = letters
    .map((ch, i) => {
      // Center on the base letter (Í → I) so the accent does not shift it
      const bb = font.charToGlyph(ch.normalize("NFD")[0]).getBoundingBox();
      const [left, right] = SUBTITLE.boxes[i];
      const x = (left + right + 1) / 2 - ((bb.x1 + bb.x2) / 2) * scale;
      return font.charToGlyph(ch).getPath(x, SUBTITLE.baseline, size).toPathData({ decimalPlaces: 3, flipY: false });
    })
    .join("");
  return [{ tone: "black", path: parsePathData(d) }];
}

// ---------------------------------------------------------------------------------------------
// Lockups: viewBox tight to the ink, origin at 0 0

function place(parts, s, tx, ty) {
  return parts.map((part) => ({ ...part, path: transform(part.path, s, tx, ty) }));
}

function normalize(parts) {
  const b = bounds(parts);
  return { parts: place(parts, 1, -b.x0, -b.y0), width: b.w, height: b.h };
}

function horizontal(symbol, word, subtitle) {
  // Symbol from the cap top of "ATLAS" to the subtitle baseline; gap = half the symbol width.
  // Derived from the client's stacked logo (pending client approval).
  const wordmark = [...word, ...subtitle];
  const wb = bounds(wordmark);
  const sb = bounds(symbol);
  const top = 699; // cap top of "ATLAS" (the S overshoots it)
  const s = (SUBTITLE.baseline - top) / sb.h;
  const placedSymbol = place(symbol, s, -sb.x0 * s, top - sb.y0 * s);
  const gap = (sb.w * s) / 2;
  const placedWord = place(wordmark, 1, sb.w * s + gap - wb.x0, 0);
  return normalize([...placedSymbol, ...placedWord]);
}

// "ATLAS" cap top and baseline, measured in the PNG (flat tops and bottoms of A, T, L; the S
// overshoots both)
const WORD_CAP_TOP = 699;
const WORD_BASELINE = 857;

function horizontalShort(symbol, word) {
  // Without the subtitle, for the header and the footer: under 48 px of height the subtitle is
  // about 5 px of text (T1.3). Symbol from the cap top to the baseline of "ATLAS"; gap = half
  // the symbol width, as in horizontal() (pending client approval)
  const wb = bounds(word);
  const sb = bounds(symbol);
  const s = (WORD_BASELINE - WORD_CAP_TOP) / sb.h;
  const placedSymbol = place(symbol, s, -sb.x0 * s, WORD_CAP_TOP - sb.y0 * s);
  const gap = (sb.w * s) / 2;
  const placedWord = place(word, 1, sb.w * s + gap - wb.x0, 0);
  return normalize([...placedSymbol, ...placedWord]);
}

// ---------------------------------------------------------------------------------------------
// SVG output

const fillRule = (part) => (part.evenOdd ? ' fill-rule="evenodd"' : "");

function mergeByTone(parts, decimals = 2) {
  // One <path> per tone (and fill rule) keeps the files small
  const groups = new Map();
  for (const part of parts) {
    const key = `${part.tone}${part.evenOdd ? ":eo" : ""}`;
    const group = groups.get(key) ?? { tone: part.tone, evenOdd: part.evenOdd, d: "" };
    group.d += serialize(part.path, decimals);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function svgDocument({ parts, width, height }, { mono = false, darkScheme = false, size } = {}) {
  const viewBox = `0 0 ${fmt(width)} ${fmt(height)}`;
  const dims = size ? ` width="${size.width}" height="${size.height}"` : "";
  const groups = mergeByTone(parts, decimalsFor({ width }));
  const paths = groups
    .map((g) => {
      const fill = mono ? ' fill="currentColor"' : ` class="atlas-${g.tone}"`;
      return `<path${fill}${fillRule(g)} d="${g.d}"/>`;
    })
    .join("");
  const tones = [...new Set(groups.map((g) => g.tone))];
  const dark = darkScheme
    ? "@media (prefers-color-scheme: dark){.atlas-black{fill:#ffffff}.atlas-graphite{fill:#a3a29f}}"
    : "";
  const style = mono
    ? ""
    : `<style>${tones.map((t) => `.atlas-${t}{fill:var(${TONES[t].token},${TONES[t].hex})}`).join("")}${dark}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${dims} role="img"><title>${LABEL}</title>${style}${paths}</svg>\n`;
}

// Flat colors for rasterizing (librsvg does not resolve var())
function svgRaster(logo, { width, height, scale, background, radius = 0 }) {
  const tones = Object.fromEntries(Object.entries(TONES).map(([k, v]) => [k, v.hex]));
  const s = scale;
  const tx = (width - logo.width * s) / 2;
  const ty = (height - logo.height * s) / 2;
  const bg = background ? `<rect width="${width}" height="${height}" rx="${radius}" fill="${background}"/>` : "";
  const paths = mergeByTone(place(logo.parts, s, tx, ty))
    .map((g) => `<path fill="${tones[g.tone]}"${fillRule(g)} d="${g.d}"/>`)
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${bg}${paths}</svg>`);
}

const rasterize = (svg) => sharp(svg).png({ compressionLevel: 9, palette: false }).toBuffer();

/** ICO container with PNG payloads (supported by every current browser) */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

function logoModule(lockups, stackedOrigin) {
  const entries = Object.entries(lockups).map(([name, logo]) => {
    const paths = mergeByTone(logo.parts, decimalsFor(logo))
      .map((g) => `      { tone: "${g.tone}", ${g.evenOdd ? 'fillRule: "evenodd", ' : ""}d: "${g.d}" },`)
      .join("\n");
    return `  ${name}: {\n    width: ${fmt(logo.width)},\n    height: ${fmt(logo.height)},\n    paths: [\n${paths}\n    ],\n  },`;
  });
  return `// Generated by scripts/brand/build-logo.mjs (pnpm brand:build): do not edit by hand.
// Vector logo of Atlas (T1.3). Each path has a tone that maps to a token in globals.css
// (--brand-black, --brand-graphite, --brand-red) or to currentColor in the one-color version.

export type BrandTone = "black" | "graphite" | "red";

export type BrandLogo = {
  width: number;
  height: number;
  paths: readonly { tone: BrandTone; fillRule?: "evenodd"; d: string }[];
};

/** Fill of each tone in the inline logo (Logo, T2.3) */
export const brandToneVar: Record<BrandTone, string> = {
${Object.entries(TONES).map(([tone, { token }]) => `  ${tone}: "var(${token})",`).join("\n")}
};

export type BrandLogoVariant = ${Object.keys(lockups).map((k) => `"${k}"`).join(" | ")};

export const brandLogos: Record<BrandLogoVariant, BrandLogo> = {
${entries.join("\n")}
};

/** Where the stacked logo sits in reference-logo.webp (the client's PNG), for the overlay in /dev/brand */
export const brandReferenceFrame = { size: ${REFERENCE_SIZE}, x: ${fmt(stackedOrigin.x0)}, y: ${fmt(stackedOrigin.y0)} } as const;
`;
}

// ---------------------------------------------------------------------------------------------
// Fidelity: IoU of each part against the PNG, rasterized in the PNG's own pixel space

async function fidelity(png, regions) {
  const { data, info } = await sharp(png).flatten({ background: "#ffffff" }).raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  // Anti-aliased black and graphite look alike, so the tone of a neutral pixel comes from its
  // side of the symbol's axis; each tone counts as ink past half its contrast with white
  const classify = (r, g, b, x, splitX) => {
    if (r - g > 115) return "red";
    if (Math.abs(r - g) > 60) return null;
    const lum = (r + g + b) / 3;
    if (splitX && x > splitX) return lum < 170 ? "graphite" : null;
    return lum < 128 ? "black" : null;
  };
  for (const { name, parts, box, splitX } of regions) {
    const svg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${mergeByTone(parts)
        .map((g) => `<path fill="${TONES[g.tone].hex}"${fillRule(g)} d="${g.d}"/>`)
        .join("")}</svg>`,
    );
    const out = await sharp(svg).removeAlpha().raw().toBuffer();
    let inter = 0;
    let union = 0;
    for (let y = box[1]; y <= box[3]; y++)
      for (let x = box[0]; x <= box[2]; x++) {
        const i = (y * W + x) * info.channels;
        const j = (y * W + x) * 3;
        const a = classify(data[i], data[i + 1], data[i + 2], x, splitX);
        const b = classify(out[j], out[j + 1], out[j + 2], x, splitX);
        if (a && a === b) inter++;
        if (a || b) union++;
      }
    console.log(`  ${name.padEnd(9)} IoU ${(inter / union).toFixed(3)}`);
  }
}

// ---------------------------------------------------------------------------------------------

const symbol = buildSymbol();
const word = await traceWord();
const subtitle = buildSubtitle();

console.log("Fidelity against", PNG_PATH);
await fidelity(PNG_PATH, [
  { name: "symbol", parts: symbol, box: [470, 225, 785, 640], splitX: SYMBOL.cx },
  { name: "ATLAS", parts: word, box: [86, 686, 1170, 870] },
  // Below the accent of the Í, which the PNG does not have
  { name: "subtitle", parts: subtitle, box: [170, 904, 1125, 948] },
]);

const lockups = {
  symbol: normalize(symbol),
  stacked: normalize([...symbol, ...word, ...subtitle]),
  horizontal: horizontal(symbol, word, subtitle),
  horizontalShort: horizontalShort(symbol, word),
};

const files = {
  symbol: "symbol",
  stacked: "logo",
  horizontal: "logo-horizontal",
  horizontalShort: "logo-horizontal-short",
};
for (const [name, file] of Object.entries(files)) {
  writeFileSync(`${BRAND_DIR}/${file}.svg`, svgDocument(lockups[name]));
  writeFileSync(`${BRAND_DIR}/${file}-mono.svg`, svgDocument(lockups[name], { mono: true }));
}
writeFileSync(`${BRAND_DIR}/logo.ts`, logoModule(lockups, bounds([...symbol, ...word, ...subtitle])));
await sharp(PNG_PATH).webp({ lossless: true }).toFile(`${BRAND_DIR}/reference-logo.webp`);

// Favicon: optical-size variant of the symbol on a 32-unit grid. The bar pitch is exactly 8 units
// (4 px at 16 px, 8 px at 32 px) and the bars are half the pitch instead of 58 %, so the white
// between them survives at 16 px. The SVG switches to light tones on a dark browser theme.
const ICON_GRID = 32;
const iconScale = 8 / SYMBOL.pitch;
const favicon = {
  parts: place(
    buildSymbol({ thickness: SYMBOL.pitch / 2 }),
    iconScale,
    ICON_GRID / 2 - SYMBOL.cx * iconScale,
    2 - SYMBOL.firstTop * iconScale, // first bar on y = 2
  ),
  width: ICON_GRID,
  height: ICON_GRID,
};
writeFileSync("src/app/icon.svg", svgDocument(favicon, { darkScheme: true }));

// The .ico (browsers without SVG favicons) cannot follow the theme: white rounded tile
const icoImages = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    png: await rasterize(
      svgRaster(favicon, { width: size, height: size, scale: size / ICON_GRID, background: "#ffffff", radius: size * 0.1875 }),
    ),
  })),
);
writeFileSync("src/app/favicon.ico", ico(icoImages));

// App icons from the full symbol on opaque tiles: iOS and Android paint transparent areas black
const mark = lockups.symbol;
const fit = (box, ratio) => (box * ratio) / mark.height; // symbol height as a fraction of the box

const tile = (size, ratio) => svgRaster(mark, { width: size, height: size, scale: fit(size, ratio), background: "#ffffff" });
writeFileSync("src/app/apple-icon.png", await rasterize(tile(180, 0.62)));
writeFileSync("public/icons/icon-192.png", await rasterize(tile(192, 0.62)));
writeFileSync("public/icons/icon-512.png", await rasterize(tile(512, 0.62)));
// Maskable: the symbol stays inside the 80 % safe circle
writeFileSync("public/icons/icon-maskable-512.png", await rasterize(tile(512, 0.5)));

// Email logo (T5.1, D13): Gmail shows no SVG, so the client's stacked logo goes as a PNG at 3×
// its display size in the email header (logo in src/features/emails/templates/shared/theme.ts:
// 145 × 96, where the subtitle still reads), on opaque white like the header. Sized by height,
// so the canvas matches the display box exactly. The copy in templates/static serves the preview
const EMAIL_LOGO = { displayHeight: 96, density: 3 };
const emailLogo = lockups.stacked;
const emailHeight = EMAIL_LOGO.displayHeight * EMAIL_LOGO.density;
const emailScale = emailHeight / emailLogo.height;
const emailWidth = Math.round((emailLogo.width * emailScale) / EMAIL_LOGO.density) * EMAIL_LOGO.density;
const emailPng = await rasterize(
  svgRaster(emailLogo, { width: emailWidth, height: emailHeight, scale: emailScale, background: "#ffffff" }),
);
console.log(`Email logo: ${emailWidth} × ${emailHeight} (shown at ${emailWidth / EMAIL_LOGO.density} × ${EMAIL_LOGO.displayHeight})`);
mkdirSync("public/email", { recursive: true });
writeFileSync("public/email/logo.png", emailPng);
writeFileSync("src/features/emails/templates/static/logo.png", emailPng);
// The same PNG as a module, for the inline attachment of the emails (src/features/emails/logoPng.ts)
writeFileSync(
  "src/features/emails/logoPng.ts",
  `// Generated by pnpm brand:build (scripts/brand/build-logo.mjs) from public/email/logo.png: do not edit.
// The email's logo travels inside the email as an inline attachment (cid:), not as a link: webmails
// that block external images (Zoho, Outlook) showed a broken image until "load images"
export const EMAIL_LOGO_PNG_BASE64 =\n  "${emailPng.toString("base64")}";\n`,
);

console.log("Wrote", BRAND_DIR, "src/app/{icon.svg,favicon.ico,apple-icon.png}, public/icons/ and the email logo");
