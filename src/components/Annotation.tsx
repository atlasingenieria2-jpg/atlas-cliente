import { formatMetric } from "@/lib/format";
import { cn } from "@/lib/utils";

// Dimension lines as in a drawing set (atlas-design, "Una cota mide algo"): a 1 px line with
// oblique ticks and extension lines that draws itself. Styles in globals.css (.annotation and
// .dimension-line). With prefers-reduced-motion, or without support, they are static and
// complete.

type Point = readonly [x: number, y: number];

type DimensionLineProps = {
  /** The two measured points, in the host SVG's coordinates (e.g. the projected supports) */
  from: Point;
  to: Point;
  /** Distance from the measured points to the dimension line, to the left of from → to as seen on
   *  screen (above, for a line drawn left to right) */
  offset?: number;
  /** Length of the oblique ticks, in host units. The extension lines overshoot the dimension line
   *  by tick / 2 and start tick / 4 off the measured point */
  tick?: number;
  /** false hides it; true draws it in (orchestrated by the hero loop, T3.1). With
   *  prefers-reduced-motion: reduce the host keeps it true: static and complete */
  drawn?: boolean;
  className?: string;
};

const fmt = (value: number) => String(Math.round(value * 1000) / 1000);

/**
 * A dimension line inside another SVG (the hero models, T3.1). No text: in a viewBox the text
 * would scale with the drawing; the label goes in HTML or is decided in T3.1. Strokes keep 1 px
 * at any scale (non-scaling-stroke) and take currentColor.
 *
 * Drawn with transforms, not stroke-dashoffset: with non-scaling-stroke the dashes are laid out
 * in screen pixels, so a pathLength dash stops short of the end. The group is rotated onto the
 * line (local x along from → to, local y toward the dimension line), so every part grows along
 * an axis of its own box.
 */
export function DimensionLine({ from, to, offset = 0, tick = 8, drawn = true, className }: DimensionLineProps) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length === 0) return null;
  const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  // Local y points to the left of from → to on screen: (uy, -ux)
  const matrix = [ux, uy, uy, -ux, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2].map(fmt).join(" ");
  const x = length / 2;
  const half = tick / 2;
  const sign = Math.sign(offset) || 1;
  // Extension lines from a small gap off the measured point to just past the dimension line
  const extensionFrom = sign * half * 0.5;
  const extensionTo = offset + sign * half;
  const diagonal = half * Math.SQRT1_2;

  return (
    <g
      className={cn("dimension-line", className)}
      data-drawn={drawn}
      data-side={offset < 0 ? "negative" : "positive"}
      transform={`matrix(${matrix})`}
      aria-hidden
    >
      {offset !== 0
        ? [-x, x].map((end) => (
            <path key={end} data-part="extension" d={`M${fmt(end)} ${fmt(extensionFrom)}V${fmt(extensionTo)}`} />
          ))
        : null}
      {/* One line that grows from its middle */}
      <path data-part="dimension" d={`M${fmt(-x)} ${fmt(offset)}H${fmt(x)}`} />
      {[-x, x].map((end) => (
        <path
          key={end}
          data-part="tick"
          d={`M${fmt(end - diagonal)} ${fmt(offset - diagonal)}L${fmt(end + diagonal)} ${fmt(offset + diagonal)}`}
        />
      ))}
    </g>
  );
}

type AnnotationProps = {
  /** A length from the content, as in projects.ts: { label: "Longitud", value: 80, unit: "m" }.
   *  Only meters: a dimension line under an area or a volume reads as a mistake */
  metric: { label: string; value: number; unit: "m" };
  /** The width of the line is the width of the box: use it only where that width is what it
   *  measures. Anywhere else (card, mobile) the metric is a mono data line (formatMetric) */
  className?: string;
};

// Line geometry in px: 13 px tall, the dimension line on the pixel row 6, the ticks 7 px wide
const H = 13;
const Y = 6.5;
const T = 3.5;

/**
 * The key figure as a dimension: the value in mono over a line with ticks and extension lines
 * that spans the box. The text is HTML (crisp and selectable); the line is decorative. It draws
 * itself with stroke-dashoffset as it scrolls into view (CSS scroll-driven animation): no
 * viewBox here, so every stroke has pathLength 1 and a dash of 1 is the whole stroke.
 */
export function Annotation({ metric, className }: AnnotationProps) {
  return (
    <div className={cn("annotation flex flex-col items-center gap-1", className)}>
      <span className="type-mono">{formatMetric(metric)}</span>
      <svg width="100%" height={H} overflow="visible" className="block text-muted-foreground" aria-hidden>
        <line data-part="extension" x1={0.5} y1={0} x2={0.5} y2={H} pathLength={1} />
        {/* From the middle outward */}
        <line data-part="dimension" x1="50%" y1={Y} x2={0} y2={Y} pathLength={1} />
        <line data-part="dimension" x1="50%" y1={Y} x2="100%" y2={Y} pathLength={1} />
        <line data-part="tick" x1={0.5 - T} y1={Y + T} x2={0.5 + T} y2={Y - T} pathLength={1} />
        {/* Right end: a nested svg placed at 100 % draws at negative x from the edge */}
        <svg x="100%" overflow="visible">
          <line data-part="extension" x1={-0.5} y1={0} x2={-0.5} y2={H} pathLength={1} />
          <line data-part="tick" x1={-0.5 - T} y1={Y + T} x2={-0.5 + T} y2={Y - T} pathLength={1} />
        </svg>
      </svg>
    </div>
  );
}
