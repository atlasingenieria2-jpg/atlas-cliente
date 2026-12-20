// Steel tied-arch bridge (San José de Uré, 80 m span), after the cover and the analysis
// views of the portfolio: two parallel arches braced at the top, vertical hangers, a deck
// of tie girders, stringers and cross beams, and abutments of pile cap, seat and piles.
import { cylinder, prism, type Bar, type Face, type Structure, type Vec3 } from "./geometry";

export type BridgeParams = {
  span: number;
  /** Distance between the two arch planes (m) */
  width: number;
  rise: number;
  /** Panels between hangers: hangers = panels − 1 per arch */
  panels: number;
  /** Segments of each arch */
  archSegments: number;
  /** Minimum clearance over the deck for the top bracing (m) */
  bracingClearance: number;
  pileLength: number;
};

export const bridgeDefaults: BridgeParams = {
  span: 80,
  width: 10,
  rise: 17,
  panels: 13,
  archSegments: 26,
  bracingClearance: 11.5,
  pileLength: 12,
};

export function bridgeModel(params: Partial<BridgeParams> = {}): Structure {
  const p = { ...bridgeDefaults, ...params };
  const { span: L, width: W } = p;
  const archZ = (x: number) => (4 * p.rise * x * (L - x)) / (L * L);
  // Field: vertical deflection, largest at mid-span; supports stay green, as on the cover
  const SUPPORT_FIELD = 0.45;
  const field = (x: number) => SUPPORT_FIELD + (1 - SUPPORT_FIELD) * Math.sin((Math.PI * Math.min(L, Math.max(0, x))) / L);

  const bars: Bar[] = [];
  const faces: Face[] = [];
  const addBar = (a: Vec3, b: Vec3, width: number, stage: number) =>
    bars.push({ a, b, width, field: field((a[0] + b[0]) / 2), stage });

  // Stages: piles → abutments → deck → arches from the springings to the crown → hangers → bracing
  const STAGE = { piles: 0, cap: 1, wall: 2, deck: 3, arch: 4 } as const;
  const hangerStage = STAGE.arch + Math.ceil(p.archSegments / 2);
  const bracingStage = hangerStage + 1;

  // Abutments at each end: pile cap, a wall of trapezoidal section across the bridge that
  // takes the arch springings and the deck end, and 2 × 3 piles (cylinders with flat ends)
  const CAP_TOP = -1.2;
  const CAP_BOTTOM = -2.6;
  const WALL_TOP = 3.5;
  for (const side of [1, -1] as const) {
    // x measured from the springing toward the outside of the bridge
    const at = (u: number) => (side === 1 ? -u : L + u);
    const [cx0, cx1] = [at(6), at(-3)].sort((a, b) => a - b);
    const cap = [
      [cx0, CAP_BOTTOM],
      [cx1, CAP_BOTTOM],
      [cx1, CAP_TOP],
      [cx0, CAP_TOP],
    ] as const;
    // In slices like the wall, so its top does not paint over the wall
    faces.push(...prism(cap, -3, W + 3, SUPPORT_FIELD, STAGE.cap, 8));
    const wall = [
      [at(3.2), CAP_TOP],
      [at(-1.6), CAP_TOP],
      [at(-0.4), WALL_TOP],
      [at(1.4), WALL_TOP],
    ] as const;
    faces.push(...prism(wall, -1.6, W + 1.6, SUPPORT_FIELD, STAGE.wall, 7));
    for (const px of [cx0 + 2, cx1 - 2]) {
      for (const py of [-1.5, W / 2, W + 1.5]) {
        faces.push(...cylinder(px, py, 0.85, CAP_BOTTOM - p.pileLength, CAP_BOTTOM, 14, SUPPORT_FIELD, STAGE.piles, false));
      }
    }
  }

  // Deck: tie girders under the arches, stringers and a cross beam at every hanger
  const panel = L / p.panels;
  for (let i = 0; i < p.panels; i++) {
    const [x0, x1] = [i * panel, (i + 1) * panel];
    addBar([x0, 0, 0], [x1, 0, 0], 1.6, STAGE.deck);
    addBar([x0, W, 0], [x1, W, 0], 1.6, STAGE.deck);
    for (const y of [W / 4, W / 2, (3 * W) / 4]) addBar([x0, y, -0.3], [x1, y, -0.3], 0.55, STAGE.deck);
  }
  // Cross beams between the walls (the end ones would lie inside them)
  for (let i = 1; i < p.panels; i++) addBar([i * panel, 0, -0.2], [i * panel, W, -0.2], 0.8, STAGE.deck);

  // Arches, segment by segment from both springings toward the crown
  for (const y of [0, W]) {
    for (let s = 0; s < p.archSegments; s++) {
      const [x0, x1] = [(s * L) / p.archSegments, ((s + 1) * L) / p.archSegments];
      const fromSpringing = Math.min(s, p.archSegments - 1 - s);
      addBar([x0, y, archZ(x0)], [x1, y, archZ(x1)], 2, STAGE.arch + fromSpringing);
    }
  }

  // Hangers, and the top bracing (struts and X) where the arch clears the deck enough
  const braced: number[] = [];
  for (let i = 1; i < p.panels; i++) {
    const x = i * panel;
    const z = archZ(x);
    addBar([x, 0, 0], [x, 0, z], 0.4, hangerStage);
    addBar([x, W, 0], [x, W, z], 0.4, hangerStage);
    if (z >= p.bracingClearance) {
      addBar([x, 0, z], [x, W, z], 0.8, bracingStage);
      braced.push(x);
    }
  }
  for (let k = 0; k < braced.length - 1; k++) {
    const [xa, xb] = [braced[k], braced[k + 1]];
    addBar([xa, 0, archZ(xa)], [xb, W, archZ(xb)], 0.32, bracingStage);
    addBar([xa, W, archZ(xa)], [xb, 0, archZ(xb)], 0.32, bracingStage);
  }

  // Dimension: the span between the springings, along the tie girder nearest to the camera
  // (y = 0), below the deck and the pile caps (negative offset: below the line on screen)
  const dimension = { from: [0, 0, 0], to: [L, 0, 0], offset: -3.5 } as const;

  return { bars, faces, camera: { yaw: 55, pitch: 20 }, dimension };
}
