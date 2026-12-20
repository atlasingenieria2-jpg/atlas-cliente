// Projects a Structure and serializes it to the inner markup of an SVG (T1.2).
// Runs on the server (Server Components): the client gets the SVG, not the generator.
//
// Each element is one <path> in painter's order (farthest first), with:
// - class "f{0–15}": step of the analysis field (color, see colormap.ts)
// - class "s{0–5}": shading by the light; "g{1–5}": specular gloss (faces only)
// - class "m" on faces (filled mesh); bars are strokes with their section width
// - --i (inline style): assembly order (foundation first), renumbered 0 … stages − 1 without gaps,
//   so the hero animation (T3.1) delays each element by --i × step from the first paint
// - pathLength="1" on bars, so the hero draws them with a dash of 1 (stroke-dashoffset 1 → 0)
import { fieldStep, glossLevel, shadeLevel } from "./colormap";
import { centroid, lerp, type Dimension, type Structure } from "./geometry";
import { barNormal, createView, isFacingCamera, lightOn, specularOn, type Projected, type View } from "./projection";

type Point = [x: number, y: number];

/** The model's dimension in viewBox units, ready for DimensionLine */
export type RenderedDimension = {
  from: Point;
  to: Point;
  offset: number;
  tick: number;
};

export type RenderedModel = {
  viewBox: string;
  width: number;
  height: number;
  /** Inner markup of the <svg> */
  markup: string;
  /** Number of drawn elements */
  count: number;
  /** Number of assembly stages (--i goes from 0 to stages − 1) */
  stages: number;
  dimension: RenderedDimension | null;
};

/** Size of the larger side of the viewBox, in user units */
const VIEWBOX_SIZE = 1000;
const MARGIN = 0.02;
/** Tick of the dimension line, in viewBox units */
const DIMENSION_TICK = 14;

type Item = {
  depth: number;
  kind: "bar" | "face";
  points: Projected[];
  width: number;
  step: number;
  shade: number;
  gloss: number;
  stage: number;
};

export function renderModel(model: Structure): RenderedModel {
  const view = createView(model.camera);
  const items: Item[] = [];

  for (const bar of model.bars) {
    items.push({
      kind: "bar",
      depth: view.project(lerp(bar.a, bar.b, 0.5)).depth,
      points: [view.project(bar.a), view.project(bar.b)],
      width: bar.width,
      step: fieldStep(bar.field),
      shade: shadeLevel(lightOn(barNormal(bar.a, bar.b, view), view)),
      gloss: 0,
      stage: bar.stage,
    });
  }
  for (const face of model.faces) {
    if (!isFacingCamera(face.normal, view)) continue;
    items.push({
      kind: "face",
      depth: view.project(centroid(face.points)).depth,
      points: face.points.map(view.project),
      width: 0,
      step: fieldStep(face.field),
      shade: shadeLevel(lightOn(face.normal, view)),
      gloss: glossLevel(specularOn(face.normal, view)),
      stage: face.stage,
    });
  }
  items.sort((a, b) => b.depth - a.depth);

  // The dimension line in screen meters: the measured points moved by the offset to the left
  // of from → to, as DimensionLine draws it
  const dimension = model.dimension ? projectDimension(model.dimension, view) : null;

  // Fit to the viewBox, counting half the stroke width of the bars, and the dimension line
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  const extend = (p: { x: number; y: number }, half: number) => {
    minX = Math.min(minX, p.x - half);
    minY = Math.min(minY, p.y - half);
    maxX = Math.max(maxX, p.x + half);
    maxY = Math.max(maxY, p.y + half);
  };
  for (const item of items) {
    for (const p of item.points) extend(p, item.width / 2);
  }
  for (const p of dimension?.line ?? []) extend(p, 0);
  const span = Math.max(maxX - minX, maxY - minY);
  const k = (VIEWBOX_SIZE * (1 - 2 * MARGIN)) / span;
  const pad = VIEWBOX_SIZE * MARGIN;
  const width = Math.round((maxX - minX) * k + 2 * pad);
  const height = Math.round((maxY - minY) * k + 2 * pad);
  const fmt = (value: number) => String(Math.round(value * 10) / 10);
  const point = (p: Projected) => `${fmt((p.x - minX) * k + pad)} ${fmt((p.y - minY) * k + pad)}`;

  // Dense stages: the generators number them freely (gaps, a start at 1)
  const stageIndex = new Map([...new Set(items.map((item) => item.stage))].sort((a, b) => a - b).map((stage, i) => [stage, i]));

  const markup = items
    .map((item) => {
      const d = `M${item.points.map(point).join("L")}${item.kind === "face" ? "Z" : ""}`;
      const classes = `${item.kind === "face" ? "m " : ""}f${item.step} s${item.shade}${item.gloss ? ` g${item.gloss}` : ""}`;
      const stroke = item.kind === "bar" ? ` stroke-width="${fmt(item.width * k)}" pathLength="1"` : "";
      return `<path d="${d}" class="${classes}"${stroke} style="--i:${stageIndex.get(item.stage)}"/>`;
    })
    .join("");

  const toViewBox = (p: Projected): Point => [Number(fmt((p.x - minX) * k + pad)), Number(fmt((p.y - minY) * k + pad))];

  return {
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    markup,
    count: items.length,
    stages: stageIndex.size,
    dimension: dimension
      ? {
          from: toViewBox(dimension.from),
          to: toViewBox(dimension.to),
          offset: Number(fmt(dimension.offset * k)),
          tick: DIMENSION_TICK,
        }
      : null,
  };
}

function projectDimension({ from, to, offset }: Dimension, view: View) {
  const [a, b] = [view.project(from), view.project(to)];
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  // Left of a → b on screen (y down): (uy, −ux), as in DimensionLine
  const [nx, ny] = [(b.y - a.y) / length, -(b.x - a.x) / length];
  return { from: a, to: b, offset, line: [a, b].map((p) => ({ x: p.x + nx * offset, y: p.y + ny * offset })) };
}
