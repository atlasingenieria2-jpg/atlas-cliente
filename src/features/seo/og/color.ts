// OKLCH → sRGB hex for the Open Graph images (T6.1). ImageResponse (Satori + resvg) understands
// neither CSS variables nor color-mix(), so the colors of globals.css are recomputed here: the same
// values (CLAUDE.md allows fixed colors in the OG image), mixed in OKLCH as color-mix() does.
// Out-of-gamut colors (the saturated analysis field) are clipped to sRGB.

export type Oklch = { l: number; c: number; h: number | null };

/** oklch(L C H) of globals.css; a null hue is "none" (black, white, grays) */
export const oklch = (l: number, c: number, h: number | null = null): Oklch => ({ l, c, h });

export const black = oklch(0, 0);
export const white = oklch(1, 0);

/** color-mix(in oklch, a, b `amount`): `amount` from 0 (a) to 1 (b). A missing hue takes the other
 *  color's; the hue goes the shorter way around, as CSS does by default */
export function mix(a: Oklch, b: Oklch, amount: number): Oklch {
  const lerp = (x: number, y: number) => x + (y - x) * amount;
  let h: number | null;
  if (a.h === null || b.h === null) h = a.h ?? b.h;
  else {
    let delta = b.h - a.h;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    h = (a.h + delta * amount + 360) % 360;
  }
  return { l: lerp(a.l, b.l), c: lerp(a.c, b.c), h };
}

/** OKLCH → "#rrggbb" (Björn Ottosson's OKLab matrices, sRGB transfer function) */
export function toHex({ l, c, h }: Oklch): string {
  const rad = ((h ?? 0) * Math.PI) / 180;
  const [a, b] = [c * Math.cos(rad), c * Math.sin(rad)];
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return `#${linear
    .map((value) => {
      const v = Math.min(1, Math.max(0, value));
      const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(encoded * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

// The tokens the OG images use (mirror of globals.css: update both together)
export const ogColors = {
  paper: "#ffffff",
  ink: toHex(oklch(0.15, 0.0015, 84.6)), // --neutral-950 (foreground)
  muted: toHex(oklch(0.45, 0.0035, 84.6)), // --neutral-600 (muted-foreground)
  border: toHex(oklch(0.925, 0.0025, 84.6)), // --neutral-200 (hairlines)
  brandBlack: "#000000",
  brandGraphite: "#565553",
  brandRed: "#e50005",
} as const;

/** The analysis field of globals.css (--field-blue … --field-red), in scale order */
export const fieldStops = [
  oklch(0.47, 0.3, 264),
  oklch(0.83, 0.15, 210),
  oklch(0.8, 0.25, 143),
  oklch(0.93, 0.19, 104),
  oklch(0.63, 0.25, 30),
];
