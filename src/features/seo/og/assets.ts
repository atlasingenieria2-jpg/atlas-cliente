// Fonts and logo of the Open Graph images (T6.1), read once per process. The images are
// prerendered at build; next.config.ts (outputFileTracingIncludes) ships the fonts with the
// functions for a later regeneration.
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { brandLogos, type BrandTone } from "@/assets/brand/logo";
import { ogColors } from "./color";

// Static instances fetched by pnpm og:fonts. Archivo at wdth 125 (Google Fonts serves only named
// widths; the site's display uses 120). Synchronous reads at module scope: with Cache Components an
// awaited read inside an image route is uncached IO
const fontFile = (file: string) => readFileSync(path.join(process.cwd(), "src/assets/fonts", file));
const [archivoExpanded, mono] = [fontFile("archivo-expanded-500.ttf"), fontFile("jetbrains-mono-400.ttf")];

export const ogFonts = [
  { name: "Archivo Expanded", data: archivoExpanded, weight: 500 as const, style: "normal" as const },
  { name: "JetBrains Mono", data: mono, weight: 400 as const, style: "normal" as const },
];

export const ogFontFamily = {
  display: "Archivo Expanded",
  mono: "JetBrains Mono",
};

const toneFill: Record<BrandTone, string> = {
  black: ogColors.brandBlack,
  graphite: ogColors.brandGraphite,
  red: ogColors.brandRed,
};

/** The client's stacked logo (D13) as a data: URL, with its proportions */
export const ogLogo = (() => {
  const { width, height, paths } = brandLogos.stacked;
  const body = paths
    .map(({ tone, fillRule, d }) => `<path d="${d}" fill="${toneFill[tone]}"${fillRule ? ` fill-rule="${fillRule}"` : ""}/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, ratio: width / height };
})();
