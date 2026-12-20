// Elevated Intze tank (Sicarare, 680 m³, H = 36 m), after the cover of the portfolio:
// a frustum-shaped shaft of columns in a ring braced by ring beams at every level, the
// main ring beam at the top, and the vessel (conical bottom, cylinder, top dome) as a
// shell mesh. Proportions measured on the cover; it is a faithful reinterpretation in
// typology and proportions, not a copy of the analysis model (D3).
import { polyline, revolve, ring, type Bar, type Structure } from "./geometry";

export type TankParams = {
  columns: number;
  /** Radius of the column ring at the ground and below the vessel (m) */
  baseRadius: number;
  topRadius: number;
  /** Height of the shaft up to the main ring beam (m) */
  shaftHeight: number;
  /** Ring beams between the first one and the main ring beam, both included */
  ringBeams: number;
  /** Height of the first ring beam above the ground (m) */
  firstRingHeight: number;
  /** Total height, top of the dome (m) */
  height: number;
  /** Outer radius of the vessel's cylinder (m) */
  vesselRadius: number;
};

export const tankDefaults: TankParams = {
  columns: 12,
  baseRadius: 7.5,
  topRadius: 4.8,
  shaftHeight: 25.1,
  ringBeams: 9,
  firstRingHeight: 3,
  height: 36,
  vesselRadius: 7.6,
};

export function tankModel(params: Partial<TankParams> = {}): Structure {
  const p = { ...tankDefaults, ...params };
  p.ringBeams = Math.max(2, p.ringBeams);
  const radiusAt = (z: number) => p.baseRadius + ((p.topRadius - p.baseRadius) * z) / p.shaftHeight;
  // Field: lateral displacement of the shaft, growing with height; the vessel moves as a block
  const shaftField = (z: number) => Math.pow(z / p.shaftHeight, 1.15);

  const levels = [
    0,
    ...Array.from(
      { length: p.ringBeams },
      (_, k) => p.firstRingHeight + ((p.shaftHeight - p.firstRingHeight) * k) / (p.ringBeams - 1),
    ),
  ];
  const phase = Math.PI / p.columns;
  const rings = levels.map((z) => ring(p.columns, radiusAt(z), z, phase));

  const bars: Bar[] = [];
  for (let level = 1; level < levels.length; level++) {
    const z = levels[level];
    // Column segments of the story below, then the ring beam: the shaft rises level by level
    for (let i = 0; i < p.columns; i++) {
      bars.push({
        a: rings[level - 1][i],
        b: rings[level][i],
        width: 0.6,
        field: shaftField((levels[level - 1] + z) / 2),
        stage: 2 * level - 1,
      });
    }
    const isMainRing = level === levels.length - 1;
    bars.push(
      ...polyline(
        rings[level],
        { width: isMainRing ? 0.9 : 0.45, field: shaftField(z), stage: 2 * level },
        true,
      ),
    );
  }

  // Vessel profile [radius, z], measured on the cover: a rounded bowl from the main ring
  // beam out to the cylinder (3.3 m), the cylinder (4.4 m) and a shallow elliptical dome
  // (3.2 m). Fine rings give the mesh lines and a smooth gloss.
  const { shaftHeight: z0, height: h, vesselRadius: r } = p;
  const BOWL = 3.3;
  const DOME = 3.2;
  const cylinderBottom = z0 + BOWL;
  const cylinderTop = h - DOME;
  const neck = p.topRadius / r;
  const bowl = Array.from({ length: 9 }, (_, k) => {
    const d = BOWL * (1 - k / 8); // depth below the cylinder
    return [r * (neck + (1 - neck) * (1 - (d / BOWL) ** 2)), cylinderBottom - d] as const;
  });
  const cylinder = Array.from({ length: 8 }, (_, k) => [r, cylinderBottom + ((k + 1) * (cylinderTop - cylinderBottom)) / 8] as const);
  const dome = Array.from({ length: 12 }, (_, k) => {
    const angle = ((k + 1) / 12) * (Math.PI / 2);
    return [k === 11 ? 0 : r * Math.cos(angle), cylinderTop + DOME * Math.sin(angle)] as const;
  });
  const vessel = [[0, z0] as const, ...bowl, ...cylinder, ...dome];
  // The vessel moves as a block (red–orange); the cover shows orange bands on the cylinder
  // around a darker red one at mid-height, which the field reproduces
  const band = (z: number) => {
    if (z > cylinderTop) return 1; // dome: red, the gloss lightens its front
    const t = (z - cylinderBottom) / (cylinderTop - cylinderBottom);
    return (t > 0.15 && t < 0.35) || t > 0.6 ? 0.93 : 1;
  };
  const faces = revolve(vessel, 40, [0, 0, (z0 + h) / 2], band, 2 * levels.length - 1);

  // Dimension: the total height H, from the ground to the top of the dome, on the left
  // silhouette of the vessel (yaw 0: screen left is −x) and 3 m away from it
  const dimension = { from: [-r, 0, 0], to: [-r, 0, h], offset: 3 } as const;

  return { bars, faces, camera: { yaw: 0, pitch: 8 }, dimension };
}
