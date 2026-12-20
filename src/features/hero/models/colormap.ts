// Color scale of the analysis software (blue → cyan → green → yellow → red), quantized
// so each step is one CSS class (.structure-model .f0 … .f15 in globals.css). The colors
// themselves are tokens (--field-*): here only the step index is computed.
import { clamp01 } from "./geometry";

export const FIELD_STEPS = 16;

/** Analysis field normalized to 0–1 → step 0 (blue) … 15 (red) */
export const fieldStep = (field: number) => Math.round(clamp01(field) * (FIELD_STEPS - 1));

/** Shading levels (.s0 lit … .s5 dark), from the Lambert term of the light */
export const SHADE_LEVELS = 6;

export const shadeLevel = (light: number) =>
  Math.min(SHADE_LEVELS - 1, Math.floor((1 - clamp01(light)) * SHADE_LEVELS));

/** Gloss levels (no class … .g5 brightest), from the specular term: faces only */
export const GLOSS_LEVELS = 6;

export const glossLevel = (specular: number) =>
  Math.min(GLOSS_LEVELS - 1, Math.floor(clamp01(specular) * GLOSS_LEVELS));
