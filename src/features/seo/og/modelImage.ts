// A hero model (T1.2) as a standalone SVG for the Open Graph image (T6.1). The hero colors its
// paths with classes and color-mix() in globals.css (.structure-model); resvg understands neither,
// so each path gets its color inline, computed from the same tables: field step f0–f15, shade
// s0–s5 (toward black) and, on faces, gloss g1–g5 (toward white).
import "server-only";
import type { HeroModelId } from "@/content/hero";
import { renderHeroModel } from "@/features/hero/models";
import { FIELD_STEPS } from "@/features/hero/models/colormap";
import { black, fieldStops, mix, toHex, white, type Oklch } from "./color";

// Mirror of globals.css (.structure-model .s0–.s5, .g1–.g5)
const SHADE = [0, 0.06, 0.12, 0.18, 0.25, 0.33];
const GLOSS = [0, 0.06, 0.12, 0.19, 0.27, 0.36];
/** Faces are outlined 14 % darker than their fill */
const FACE_OUTLINE_SHADE = 0.14;
const FACE_OUTLINE_WIDTH = 0.6;

/** Step 0 (blue) … 15 (red) along the four segments of the scale, as the .f0–.f15 classes */
function fieldColor(step: number): Oklch {
  const position = (step / (FIELD_STEPS - 1)) * (fieldStops.length - 1);
  const segment = Math.min(fieldStops.length - 2, Math.floor(position));
  return mix(fieldStops[segment], fieldStops[segment + 1], position - segment);
}

const PATH = /<path d="([^"]+)" class="([^"]+)"(?: stroke-width="([^"]+)" pathLength="1")? style="[^"]*"\/>/g;

const classLevel = (classes: string[], prefix: string) => {
  const found = classes.find((name) => new RegExp(`^${prefix}\\d+$`).test(name));
  return found ? Number(found.slice(1)) : 0;
};

/** The model as a data: URL of an SVG, with its size in viewBox units */
export function heroModelImage(id: HeroModelId) {
  const model = renderHeroModel(id);
  const paths = [...model.markup.matchAll(PATH)].map(([, d, classAttr, strokeWidth]) => {
    const classes = classAttr.split(" ");
    const field = fieldColor(classLevel(classes, "f"));
    const shade = SHADE[classLevel(classes, "s")];
    if (!classes.includes("m")) {
      return `<path d="${d}" fill="none" stroke="${toHex(mix(field, black, shade))}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`;
    }
    const gloss = GLOSS[classLevel(classes, "g")];
    const fill = toHex(mix(mix(field, black, shade), white, gloss));
    const stroke = toHex(mix(mix(field, black, shade + FACE_OUTLINE_SHADE), white, gloss));
    return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${FACE_OUTLINE_WIDTH}" stroke-linejoin="round"/>`;
  });
  if (paths.length !== model.count) {
    throw new Error(`heroModelImage(${id}): parsed ${paths.length} of ${model.count} paths; did render.ts change?`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${model.viewBox}" width="${model.width}" height="${model.height}">${paths.join("")}</svg>`;
  return { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, width: model.width, height: model.height };
}
