// Extracts the 22 projects of the client's portfolio (T1.1):
// - images → src/assets/projects/[slug]/{cover,analysis-1,analysis-2,extra-n}.webp, with the black
//   analyses and extras on pure white (ground.mjs)
// - texts  → a draft of src/content/projects.ts, corrected by hand afterwards (D10).
//   It is written only if the file does not exist; otherwise the draft goes to
//   .cache/projects.draft.ts, so hand corrections are never overwritten
// - the PDF → public/portafolio-atlas.pdf (lossless garbage collection + compression)
// - raw dump (.cache/portfolio.json) and a render of each page (.cache/pages/) for review
// Usage: pnpm portfolio:extract   (mupdf + the sharp bundled with Next.js)
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import * as mupdf from "mupdf";
import {
  ASSETS_DIR,
  CACHE_DIR,
  CONTENT_PATH,
  ANALYSIS_QUALITY,
  BLACK_GROUND,
  OFF_WHITE_BAND,
  COVER_QUALITY,
  MIN_IMAGE_SIDE,
  PAGES,
  PDF_PATH,
  PUBLIC_PDF_PATH,
} from "./config.mjs";
import { liftWhitePoint, whitenBlackGround, whitenOffWhiteBand } from "./ground.mjs";

const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));

// Bold lead-in of the highlight paragraph: "Por destacar,", "POR DESTACAR:", "Criterio de diseño estructural"
const HIGHLIGHT_LABEL = /^(por destacar|criterio de diseño estructural)\s*[,:]?\s*/i;
const METRIC_LABEL = /^(área diseñada|longitud|capacidad|volumen)$/i;
const METRIC_VALUE = /^([\d.,]+)\s*(m[²³]?)$/;

const pdfBytes = readFileSync(PDF_PATH);
const doc = mupdf.Document.openDocument(pdfBytes, "application/pdf");
mkdirSync(path.join(CACHE_DIR, "pages"), { recursive: true });

const projects = [];
for (const entry of PAGES) {
  const page = doc.loadPage(entry.page - 1);
  const text = parseText(page);
  const images = await extractImages(page, entry.slug);
  const render = page.toPixmap(mupdf.Matrix.scale(1.25, 1.25), mupdf.ColorSpace.DeviceRGB);
  writeFileSync(path.join(CACHE_DIR, "pages", `${String(entry.page).padStart(2, "0")}.png`), render.asPNG());
  render.destroy();
  page.destroy();

  projects.push({ ...entry, ...text, images });
  const roles = images.map((image) => `${image.role} ${image.width}×${image.height}`).join(", ");
  console.log(`p.${entry.page} ${entry.slug}: ${roles}`);
  if (!images.some((image) => image.role === "cover") || images.filter((i) => i.role.startsWith("analysis")).length !== 2) {
    throw new Error(`p.${entry.page}: expected a cover and two analysis images`);
  }
}

writeFileSync(path.join(CACHE_DIR, "portfolio.json"), JSON.stringify(projects, null, 2));
const draft = renderDraft(projects);
const draftPath = existsSync(CONTENT_PATH) ? path.join(CACHE_DIR, "projects.draft.ts") : CONTENT_PATH;
writeFileSync(draftPath, draft);
console.log(`draft → ${draftPath}`);

writePublicPdf();
doc.destroy();

// ─── Images ──────────────────────────────────────────────────────────────────

/** Collects the page images, drops icons and assigns a role to each one. */
async function extractImages(page, slug) {
  const found = [];
  page.toStructuredText("preserve-images").walk({
    onImageBlock(bbox, _matrix, image) {
      if (Math.min(image.getWidth(), image.getHeight()) < MIN_IMAGE_SIDE) return;
      const [x0, y0, x1, y1] = bbox;
      found.push({ image, bbox: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } });
    },
  });

  // Cover: the largest image touching the top edge (all pages open with a full-width photo)
  const area = (item) => item.bbox.w * item.bbox.h;
  const top = found.filter((item) => item.bbox.y < 10);
  const cover = (top.length ? top : found).toSorted((a, b) => area(b) - area(a))[0];
  // Analysis: the two largest of the rest, left to right (model, then results).
  // Extras (tank parts, the second pair of pool models): the rest, in reading order
  const rest = found.filter((item) => item !== cover).toSorted((a, b) => area(b) - area(a));
  const analysis = rest.slice(0, 2).toSorted((a, b) => a.bbox.x - b.bbox.x);
  // (same row when the tops differ by less than 20 pt: the pool models are 3 pt apart)
  const readingOrder = (a, b) => (Math.abs(a.bbox.y - b.bbox.y) > 20 ? a.bbox.y - b.bbox.y : a.bbox.x - b.bbox.x);
  const extras = rest.slice(2).toSorted(readingOrder);

  const roles = [
    { ...cover, role: "cover" },
    ...analysis.map((item, i) => ({ ...item, role: `analysis-${i + 1}` })),
    ...extras.map((item, i) => ({ ...item, role: `extra-${i + 1}` })),
  ];

  const dir = path.join(ASSETS_DIR, slug);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const out = [];
  for (const { image, bbox, role } of roles) {
    let pixmap = image.toPixmap();
    const colorspace = pixmap.getColorSpace();
    if (colorspace && !colorspace.isRGB() && !colorspace.isGray()) {
      const rgb = pixmap.convertToColorSpace(mupdf.ColorSpace.DeviceRGB);
      pixmap.destroy();
      pixmap = rgb;
    }
    const png = pixmap.asPNG();
    pixmap.destroy();
    // Raw pixels, not the page placement: p.20 stretches its cover 1.2× horizontally
    const webp = { quality: role === "cover" ? COVER_QUALITY : ANALYSIS_QUALITY };
    const file = path.join(dir, `${role}.webp`);
    // Analyses and extras go on pure white (ground.mjs): black ground to white, off-white lifted
    let input = sharp(png);
    if (role !== "cover") {
      const { data, info: raw } = await input
        .toColourspace("srgb")
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      if (raw.channels !== 3) throw new Error(`${slug}/${role}: expected RGB, got ${raw.channels} channels`);
      if (BLACK_GROUND.has(`${slug}/${role}`)) whitenBlackGround(data, raw.width, raw.height);
      liftWhitePoint(data, raw.width, raw.height);
      if (OFF_WHITE_BAND.has(`${slug}/${role}`)) whitenOffWhiteBand(data);
      input = sharp(data, { raw: { width: raw.width, height: raw.height, channels: 3 } });
    }
    const info = await input.webp(webp).toFile(file);
    out.push({ role, file, width: info.width, height: info.height, bytes: info.size, bbox: roundBox(bbox) });
  }
  return out;
}

// ─── Text ────────────────────────────────────────────────────────────────────

/** Reads title, client, description, highlight and the key figure from the page lines. */
function parseText(page) {
  const json = JSON.parse(page.toStructuredText("preserve-whitespace").asJSON());
  const lines = json.blocks
    .flatMap((block) => block.lines ?? [])
    .map((line) => ({
      text: line.text.replace(/\s+/g, " ").trim(),
      size: line.font.size,
      bold: /bold/i.test(line.font.name),
      x: line.bbox.x,
      y: line.bbox.y,
    }))
    // Stray single characters (p.4 "d", p.6 "G", p.5 "H")
    .filter((line) => line.text.length > 1)
    .toSorted((a, b) => a.y - b.y || a.x - b.x)
    // The key figure: a known label over a number with its unit. It sits anywhere on the
    // page (next to the title on p.9, between paragraphs on p.14)
    .map((line) => ({ ...line, metric: METRIC_LABEL.test(line.text) || METRIC_VALUE.test(line.text) }));

  const metricLines = lines.filter((line) => line.metric);
  const body = lines.filter((line) => !line.metric);

  const titleSize = Math.max(...body.map((line) => line.size));
  const title = body.filter((line) => line.size === titleSize).map((line) => line.text).join(" ");
  const clientIndex = body.findIndex((line) => line.text.startsWith("Cliente:"));
  const client = body[clientIndex].text.replace(/^Cliente:\s*/, "");

  // Paragraphs: a vertical gap larger than 1.75 line sizes starts a new one
  const paragraphs = [];
  let previous;
  for (const line of body.slice(clientIndex + 1)) {
    const startsHighlight = line.bold && HIGHLIGHT_LABEL.test(line.text);
    if (!previous || startsHighlight || line.y - previous.y > previous.size * 1.75) {
      paragraphs.push({ lines: [], highlight: startsHighlight });
    }
    paragraphs.at(-1).lines.push(line.text);
    previous = line;
  }

  const texts = paragraphs
    .map((paragraph) => ({ ...paragraph, text: joinLines(paragraph.lines) }))
    // Lone punctuation left over in the PDF (p.21 ".")
    .filter((paragraph) => /\p{L}/u.test(paragraph.text));
  const highlightIndex = texts.findIndex((paragraph) => paragraph.highlight);
  const summary = texts.slice(0, highlightIndex === -1 ? undefined : highlightIndex).map((p) => p.text);
  let highlight;
  if (highlightIndex !== -1) {
    const raw = texts.slice(highlightIndex).map((p) => p.text).join(" ");
    const label = raw.match(HIGHLIGHT_LABEL)[1];
    const text = raw.replace(HIGHLIGHT_LABEL, "").trim();
    if (text) highlight = { label, text };
  }

  let metric;
  const label = metricLines.find((line) => METRIC_LABEL.test(line.text));
  const value = metricLines.find((line) => METRIC_VALUE.test(line.text));
  if (label && value) {
    const [, number, unit] = value.text.match(METRIC_VALUE);
    metric = { label: label.text, value: Number(number.replace(/[.,]/g, "")), unit };
  }

  // "Título – Ciudad" or "Título - Ciudad"
  const [name, ...place] = title.split(/\s+[–-]\s+/);
  return { rawTitle: title, name, location: place.join(" – ") || null, client, summary, highlight, metric };
}

/** Joins wrapped lines; keeps a hyphenated word together ("suelo-" + "estructura"). */
function joinLines(lines) {
  return lines.reduce((text, line) => (text.endsWith("-") ? text + line : `${text} ${line}`)).replace(/\s+/g, " ").trim();
}

// ─── Draft of src/content/projects.ts ────────────────────────────────────────

function renderDraft(items) {
  const camel = (slug) => slug.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const roleKey = (role) => camel(role.replace(/-(\d)/, "$1"));
  const imports = [];
  const entries = items.map((project, index) => {
    const id = camel(project.slug);
    const ref = (role) => {
      const name = `${id}${roleKey(role)[0].toUpperCase()}${roleKey(role).slice(1)}`;
      imports.push(`import ${name} from "@/assets/projects/${project.slug}/${role}.webp";`);
      return name;
    };
    const image = (role) => `{ src: ${ref(role)}, alt: ${JSON.stringify(`TODO ${role}`)} }`;
    const extras = project.images.filter((i) => i.role.startsWith("extra"));
    return `  {
    slug: ${JSON.stringify(project.slug)},
    order: ${index + 1},
    title: ${JSON.stringify(project.name)},
    shortTitle: ${JSON.stringify(project.name)},
    location: ${JSON.stringify(project.location ?? "TODO")},
    client: ${JSON.stringify(project.client)},
    category: ${JSON.stringify(project.category)},
${project.metric ? `    metric: ${JSON.stringify(project.metric)},\n` : ""}    summary: ${JSON.stringify(project.summary)},
${project.highlight ? `    highlight: ${JSON.stringify(project.highlight)},\n` : ""}    images: {
      cover: ${image("cover")},
      analysis: [${image("analysis-1")}, ${image("analysis-2")}],
${extras.length ? `      extra: [${extras.map((i) => image(i.role)).join(", ")}],\n` : ""}    },
  },`;
  });

  return `// Portfolio projects (T1.1). Draft generated by scripts/portfolio/extract.mjs from
// references/proyectos/portafolio-atlas.pdf and corrected by hand (D10).
import { projectsSchema, type ProjectInput } from "@/content/projectSchema";
${imports.join("\n")}

const data = [
${entries.join("\n")}
] satisfies ProjectInput[];

export const projects = projectsSchema.parse(data).toSorted((a, b) => a.order - b.order);
`;
}

// ─── Public PDF ──────────────────────────────────────────────────────────────

/** Publishes the portfolio; garbage collection and stream compression are lossless. */
function writePublicPdf() {
  const compressed = doc.asPDF().saveToBuffer("garbage=4,compress").asUint8Array();
  const smaller = compressed.length < pdfBytes.length;
  writeFileSync(PUBLIC_PDF_PATH, smaller ? compressed : pdfBytes);
  const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  console.log(`pdf → ${PUBLIC_PDF_PATH}: ${mb(pdfBytes.length)} → ${smaller ? mb(compressed.length) : "unchanged"}`);
}

function roundBox(box) {
  return Object.fromEntries(Object.entries(box).map(([key, value]) => [key, Math.round(value)]));
}
