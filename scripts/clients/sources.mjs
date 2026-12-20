// Official logo sources of the clients (T1.4, D6). The originals live in ./originals/[id]/,
// downloaded once from each client's own site or brand manual (URLs in src/content/clients.ts);
// they are kept so the build is reproducible when the sites change. Clients without a logo
// (no web presence) are not listed here: they get a typographic placeholder.
//
// Fields:
//   file          original, relative to ./originals
//   page, rect    PDF: 0-based page and crop [x, y, width, height] in PDF points. Raster: rect
//                 alone, a crop in px (a tagline left out)
//   circleMask    keep only the inscribed circle (a round badge in a JPG, corners and all); a
//                 number shrinks its radius by that many px (drops the dark rim of a gray disk)
//   whiteToAlpha  turn white into transparency (color-to-alpha: exact over white, so text
//                 counters and white backgrounds disappear without a halo). Off where white
//                 is a color of the mark (D1's "D" on its red box, Ara's sticker outline)
//   trim          "alpha" keeps every visible pixel (white parts of the mark included);
//                 "ink" also drops near-white (a white backing square). Default: "ink" with
//                 whiteToAlpha (no white left anyway), "alpha" without it
//   opticalAdjust manual fine-tuning of the normalized height (1 = as computed)
//   monoAdjust    multiplies the computed gray opacity, for thin line marks that fade (1 = as computed)
//   monoBrightness CSS brightness() in the gray grid only (hover keeps the original colors):
//                 a light color (yellow) that grayscale() leaves pale. With it, monoAdjust is rarely needed
//   whiteFloor    channels from this value up count as white (a noisy compressed background)
//   blackToAlpha  a logo flattened onto black (a transparent PNG saved as JPG): black turns
//                 transparent, dark gray lettering keeps its tone
//   negative      a white mark on a solid color square becomes the mark in that color
//   erase         rects [x, y, width, height] (after `rect`) cleared: stray marks of a JPG
//   allowUpscale  the only original there is falls short of the 3× master: warn instead of failing
// A PDF without `rect` uses its whole page (the ink is trimmed afterwards).

/** @typedef {{ id: string; file: string; page?: number; rect?: [number, number, number, number]; circleMask?: boolean | number; whiteToAlpha: boolean; trim?: "alpha" | "ink"; opticalAdjust?: number; monoAdjust?: number; monoBrightness?: number; whiteFloor?: number; blackToAlpha?: boolean; negative?: boolean; erase?: [number, number, number, number][]; allowUpscale?: boolean }} ClientSource */

/** @type {ClientSource[]} */
export const clientSources = [
  {
    id: "universidad-de-cordoba",
    file: "universidad-de-cordoba/escudo-unicordoba-2025.png",
    whiteToAlpha: true,
    monoAdjust: 1.15, // light crest and "UNIVERSIDAD DE": it opens the grid (T3.5 review)
  },
  {
    id: "gobernacion-de-antioquia",
    // Page 15 of the 2026 visual identity manual: "Fondos blancos sin contenedor"
    file: "gobernacion-de-antioquia/manual-identidad-visual-2026-p15.pdf",
    page: 0,
    rect: [210, 340, 350, 180],
    whiteToAlpha: true,
    opticalAdjust: 1.2, // thin lettering under a small shield
    monoAdjust: 1.15, // pale yellow shield
  },
  {
    id: "gobernacion-de-cordoba",
    file: "gobernacion-de-cordoba/bloque29.png",
    whiteToAlpha: true,
    monoAdjust: 1.35, // fine line drawing, already at MAX_HEIGHT: only its gray can grow
  },
  {
    id: "gobernacion-de-cundinamarca",
    // Page 4 of the brand manual: "Aplicación en positivo", horizontal version
    file: "gobernacion-de-cundinamarca/manual-de-marca-preliminar-p4.pdf",
    page: 0,
    rect: [795, 320, 590, 170],
    whiteToAlpha: true,
    opticalAdjust: 1.1, // light serif "Gobernación"
  },
  { id: "tiendas-ara", file: "tiendas-ara/logo-ara.svg", whiteToAlpha: false },
  // The header icon draws a white square behind the red box: trimmed away as non-ink
  {
    id: "tiendas-d1",
    file: "tiendas-d1/bnd-logo.svg",
    whiteToAlpha: false,
    trim: "ink",
    opticalAdjust: 0.93,
    monoAdjust: 0.8, // a solid square: at the computed gray it read as a broken image (T3.5 review)
  },
  { id: "urra", file: "urra/logo-urra-a-color.jpg", whiteToAlpha: true, opticalAdjust: 0.88 }, // heavy bold block
  // Delivered by the client (2026-12-19): these three have no web presence (D6)
  // A round badge in a 150 px JPG on black corners: masked to the disk; its white lettering is
  // part of the mark
  // opticalAdjust: a solid disk, the densest mark of the grid, shrank to a gray dot. 150 px, under
  // the 172 px master (3×) but enough at 2× (the original the client delivered)
  { id: "inversiones-ebenezer", file: "inversiones-ebenezer/logo-ebenezer.jpg", whiteToAlpha: false, circleMask: true, opticalAdjust: 1.4, allowUpscale: true },
  { id: "constructora-gilsen-perez-baena", file: "constructora-gilsen-perez-baena/logo-gilsen-perez.png", whiteToAlpha: true },

  // Delivered by the client on 2026-12-20, as WhatsApp JPGs (Ingelabcon left the list that day).
  // Most are small: allowUpscale where the only original falls short of the 3× master
  // A round avatar: gray disk on black corners. Disk masked, its gray to white, then to alpha;
  // a red speck the JPG left beside the frame is erased
  { id: "mb-gerencia-y-construcciones", file: "mb-gerencia-y-construcciones/logo-mb.jpg", circleMask: 14, whiteFloor: 200, whiteToAlpha: true, erase: [[160, 318, 30, 14]] },
  { id: "arquitectura-y-concreto", file: "arquitectura-y-concreto/logo-arquitectura-y-concreto.jpg", whiteFloor: 245, whiteToAlpha: true, allowUpscale: true },
  { id: "arquiciviles", file: "arquiciviles/logo-arquiciviles.jpg", whiteFloor: 245, whiteToAlpha: true, allowUpscale: true },
  { id: "bohio-consultores", file: "bohio-consultores/logo-bohio.jpg", whiteFloor: 245, whiteToAlpha: true, allowUpscale: true },
  // White on a green square: the green mark alone, so it doesn't read as a solid block
  { id: "confuturo", file: "confuturo/logo-confuturo.jpg", whiteToAlpha: false, negative: true, allowUpscale: true },
  // Without the name lines under "H&A" (rows 534–584 of 594): ~6 px tall in the grid, they read
  // as gray lines; the full name is in the alt, as with Ingelabcon's tagline. Tall cyan block: a
  // little smaller (design review)
  { id: "hernandez-y-angulo", file: "hernandez-y-angulo/logo-hernandez-angulo.jpg", rect: [0, 0, 335, 528], whiteFloor: 245, whiteToAlpha: true, opticalAdjust: 0.85 },
  // White lettering over a photo inside a red ring: it only works as the round badge. The mask
  // goes 4 px inside the ring, which the JPG cut unevenly (only its lower arc showed)
  { id: "minerva-foods", file: "minerva-foods/logo-minerva.jpg", whiteToAlpha: false, circleMask: 4, opticalAdjust: 1.1, allowUpscale: true },
  // 224 px avatar on a light gray band; its crest read small next to the wordmarks
  { id: "alcaldia-de-san-jose-de-ure", file: "alcaldia-de-san-jose-de-ure/logo-san-jose-de-ure.jpg", whiteFloor: 230, whiteToAlpha: true, opticalAdjust: 1.15, allowUpscale: true },
  { id: "construagro", file: "construagro/logo-construagro.jpg", whiteFloor: 245, whiteToAlpha: true, allowUpscale: true },
  // Flattened onto black, where its black "A" of "S.A.S" was lost: cropped before "S.A.S"
  { id: "cons-inversiones", file: "cons-inversiones/logo-cons-inversiones.jpg", rect: [0, 0, 1270, 470], whiteToAlpha: false, blackToAlpha: true, opticalAdjust: 0.9 },
  { id: "aguas-de-cartagena", file: "aguas-de-cartagena/logo-aguas-de-cartagena.jpg", whiteFloor: 245, whiteToAlpha: true, allowUpscale: true },
  // The label alone, without the round social-media frame around it (200 px avatar). Cropped
  // tight and its JPG shadow cleaned (a green glow showed below and right); a little smaller, so
  // its low resolution shows less
  { id: "la-soberana", file: "la-soberana/logo-la-soberana.jpg", rect: [33, 75, 133, 50], whiteFloor: 235, whiteToAlpha: true, opticalAdjust: 0.9, allowUpscale: true },
  { id: "alcaldia-de-monteria", file: "alcaldia-de-monteria/logo-monteria.jpg", whiteFloor: 245, whiteToAlpha: true },
  { id: "alcaldia-de-planeta-rica", file: "alcaldia-de-planeta-rica/logo-planeta-rica.jpg", whiteFloor: 240, whiteToAlpha: true, allowUpscale: true },
  { id: "alcaldia-de-carepa", file: "alcaldia-de-carepa/logo-carepa.jpg", whiteFloor: 238, whiteToAlpha: true, allowUpscale: true },
  { id: "alcaldia-de-apartado", file: "alcaldia-de-apartado/logo-apartado.jpg", whiteToAlpha: false, blackToAlpha: true },
  // Two more the same afternoon (2026-12-20)
  // Its name under the crest reads small at the computed height
  { id: "alcaldia-de-arboletes", file: "alcaldia-de-arboletes/logo-arboletes.jpg", whiteFloor: 240, whiteToAlpha: true, opticalAdjust: 1.15, allowUpscale: true },
  // The seal whole: its red ring carries the name (the shield alone repeats it too small to read).
  // As a round badge, like the discs: larger, so the lettering of the ring can be read, short of
  // the heaviest mark of the grid (a full saturated ring; at 1.4 it outweighed the discs)
  { id: "alcaldia-de-necocli", file: "alcaldia-de-necocli/logo-necocli.jpg", whiteFloor: 235, whiteToAlpha: true, opticalAdjust: 1.25 },
];

// Display model. Heights are fractions of the row height of the client grid (T3.5 sets the
// row in CSS); masters are written at 3× a row of ROW_PX so they stay sharp on retina.
export const ROW_PX = 80;
export const MASTER_SCALE = 3;
/** Height of a square logo of reference density, as a fraction of the row */
export const BASE_HEIGHT = 0.82;
/** 0.5 = equal area; lower keeps wide wordmarks a little bigger */
export const ASPECT_EXPONENT = 0.42;
/** Damped compensation of ink density: heavy marks (solid boxes) shrink, light ones grow */
export const DENSITY_EXPONENT = 0.3;
export const MIN_HEIGHT = 0.3;
export const MAX_HEIGHT = 1;
/** Max width, as a multiple of the row height: the widest logo the narrowest cell fits (2
 *  columns at 320 px: ~124 px inside the padding, a 64 px row). Was 3 while no logo came near;
 *  the very wide marks of 2026-12-20 (Alcaldía de Montería, 4.5:1) reach it */
export const MAX_WIDTH = 1.9;
/** Mean gray of the ink in the monochrome grid: darker marks get a lower opacity */
export const MONO_TARGET_INK = 0.55;
