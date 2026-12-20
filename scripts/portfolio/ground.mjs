// Grounds of the analysis renders (T3.4, atlas-design "Imágenes de análisis": the analyses are
// always on white, and sit in white cells).
//
// liftWhitePoint: most renders come on an off-white ground (253, 250 in one), which shows as a
// grey box inside the white cell. A levels stretch maps the ground's color to pure white; the
// change in the model's colors is under 2 %.
//
// whitenOffWhiteBand: an off-white band inside a white ground (box-culvert-triple-carepa/analysis-1,
// config.mjs OFF_WHITE_BAND), which liftWhitePoint misses because the border is already white.
//
// whitenBlackGround: only puente-arco-atirantado-san-jose-de-ure/analysis-1 comes on black in
// the PDF (config.mjs, BLACK_GROUND).
// 1. Ground: every dark pixel (max channel ≤ GROUND_MAX, the JPEG noise of the black) in a
//    dark region that touches the border or is large. Regions enclosed by the model (under the
//    arch, between hangers) are ground too; tiny dark specks inside the model are kept.
// 2. Halo: the antialiased edge was blended over black (P = a·F). Each edge pixel within
//    HALO px of the ground takes its coverage `a` from the solid foreground F next to it, and
//    the missing (1 − a) is filled with white instead of black: P + (1 − a)·255.

// A border pixel is light ground when its darkest channel reaches this; the ground is lifted
// only if most of the border is light (a cropped model can touch the border)
const LIGHT_GROUND_MIN = 240;
const LIGHT_BORDER_SHARE = 0.5;

/**
 * Stretches each channel so the median color of the light border becomes white.
 * @param {Buffer} data raw RGB pixels (3 channels), changed in place
 * @param {number} width
 * @param {number} height
 */
export function liftWhitePoint(data, width, height) {
  const channels = [[], [], []];
  let border = 0;
  const sample = (x, y) => {
    border++;
    const i = (y * width + x) * 3;
    if (Math.min(data[i], data[i + 1], data[i + 2]) < LIGHT_GROUND_MIN) return;
    for (let c = 0; c < 3; c++) channels[c].push(data[i + c]);
  };
  for (let x = 0; x < width; x++) {
    sample(x, 0);
    sample(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    sample(0, y);
    sample(width - 1, y);
  }
  if (channels[0].length < border * LIGHT_BORDER_SHARE) return;
  const white = channels.map((values) => values.sort((a, b) => a - b)[values.length >> 1]);
  if (white.every((value) => value === 255)) return;
  for (let i = 0; i < data.length; i += 3) {
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.round((data[i + c] * 255) / white[c]));
  }
}

// A pixel of the off-white band: neutral (channels within NEUTRAL_SPREAD) and at least BAND_MIN
const BAND_MIN = 248;
const NEUTRAL_SPREAD = 3;

/**
 * Turns an off-white band inside a white ground white (OFF_WHITE_BAND in config.mjs): every
 * neutral pixel from BAND_MIN up. The model's light colors (lavender, pink) are not neutral
 * and stay; only the band and the near-white antialiasing around it change.
 * @param {Buffer} data raw RGB pixels (3 channels), changed in place
 */
export function whitenOffWhiteBand(data) {
  for (let i = 0; i < data.length; i += 3) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (Math.min(r, g, b) >= BAND_MIN && Math.max(r, g, b) - Math.min(r, g, b) <= NEUTRAL_SPREAD) {
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
  }
}

const GROUND_MAX = 28;
const MIN_ENCLOSED_REGION = 4;
const HALO = 2;
const SOLID_WINDOW = 3;

/**
 * @param {Buffer} data raw RGB pixels (3 channels), changed in place
 * @param {number} width
 * @param {number} height
 */
export function whitenBlackGround(data, width, height) {
  const count = width * height;
  const maxChannel = (i) => Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);

  // 1. Dark regions (4-connected), ground if they touch the border or are large
  const ground = new Uint8Array(count);
  const seen = new Uint8Array(count);
  const stack = [];
  for (let start = 0; start < count; start++) {
    if (seen[start] || maxChannel(start) > GROUND_MAX) continue;
    const region = [];
    let touchesBorder = false;
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop();
      region.push(i);
      const x = i % width;
      const y = (i - x) / width;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) touchesBorder = true;
      for (const n of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, y > 0 ? i - width : -1, y < height - 1 ? i + width : -1]) {
        if (n >= 0 && !seen[n] && maxChannel(n) <= GROUND_MAX) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (touchesBorder || region.length >= MIN_ENCLOSED_REGION) for (const i of region) ground[i] = 1;
  }

  // Chebyshev distance to the ground, up to HALO + SOLID_WINDOW
  const limit = HALO + SOLID_WINDOW;
  const distance = new Uint8Array(count).fill(255);
  for (let i = 0; i < count; i++) if (ground[i]) distance[i] = 0;
  for (let d = 1; d <= limit; d++) {
    for (let i = 0; i < count; i++) {
      if (distance[i] !== 255) continue;
      const x = i % width;
      const y = (i - x) / width;
      search: for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          if (distance[ny * width + nx] === d - 1) {
            distance[i] = d;
            break search;
          }
        }
      }
    }
  }

  // 2. Halo: coverage from the brightest solid pixel nearby (solid = farther than HALO)
  const output = Buffer.from(data);
  for (let i = 0; i < count; i++) {
    if (ground[i]) {
      output[i * 3] = output[i * 3 + 1] = output[i * 3 + 2] = 255;
      continue;
    }
    if (distance[i] > HALO) continue;
    const x = i % width;
    const y = (i - x) / width;
    let solid = 0;
    for (let dy = -limit; dy <= limit; dy++) {
      for (let dx = -limit; dx <= limit; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const n = ny * width + nx;
        if (distance[n] > HALO) solid = Math.max(solid, maxChannel(n));
      }
    }
    // A thin member has no solid core: its brightest pixel is the best estimate of F
    if (!solid) solid = maxChannel(i);
    const coverage = solid ? Math.min(1, maxChannel(i) / solid) : 0;
    const fill = (1 - coverage) * 255;
    for (let c = 0; c < 3; c++) output[i * 3 + c] = Math.min(255, Math.round(data[i * 3 + c] + fill));
  }
  output.copy(data);
}
