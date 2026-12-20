// Building frame after the cover of the portfolio: reinforced concrete moment frames
// (columns and beams in a grid), secondary beams, short columns below the first slab and
// a shear wall on the long facade. The number of stories is a parameter; the hero uses the 11
// slab levels counted on the cover (confirmed by the user on 2026-12-19, D3), and its data line
// (src/content/hero.ts) reads them from here.
import { box, clamp01, type Bar, type Face, type Structure, type Vec3 } from "./geometry";

export type BuildingParams = {
  /** Slab levels */
  stories: number;
  baysX: number;
  baysY: number;
  /** Bay length along the long facade (x) and the short one (y), in meters */
  bayX: number;
  bayY: number;
  /** Height of the first slab (short columns below it) and of the stories above */
  firstStoryHeight: number;
  storyHeight: number;
  /** Position of the shear wall along the long facade, 0–1 */
  wallAt: number;
  /** Overhang of every beam line past the outer columns (m), as on the cover */
  cantilever: number;
};

export const buildingDefaults: BuildingParams = {
  stories: 11,
  baysX: 5,
  baysY: 3,
  bayX: 6.5,
  bayY: 6.5,
  firstStoryHeight: 2.4,
  storyHeight: 3.1,
  wallAt: 0.5,
  cantilever: 1.2,
};

export function buildingModel(params: Partial<BuildingParams> = {}): Structure {
  const p = { ...buildingDefaults, ...params };
  p.stories = Math.max(1, p.stories);
  const lengthX = p.baysX * p.bayX;
  const lengthY = p.baysY * p.bayY;
  const levelZ = (level: number) => (level === 0 ? 0 : p.firstStoryHeight + (level - 1) * p.storyHeight);
  const height = levelZ(p.stories);

  // Field: lateral displacement with torsion, as on the cover: it grows with height and
  // is larger on the far end of the short facade (x = 0, y = lengthY)
  const field = ([x, y, z]: Vec3) =>
    clamp01((z / height) * (1.15 - 0.4 * (x / lengthX)) * (0.9 + 0.1 * (y / lengthY)));
  const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const bars: Bar[] = [];
  const addBar = (a: Vec3, b: Vec3, width: number, stage: number) =>
    bars.push({ a, b, width, field: field(mid(a, b)), stage });

  const faces: Face[] = [];
  const wallX = p.wallAt * lengthX;

  for (let level = 1; level <= p.stories; level++) {
    const z0 = levelZ(level - 1);
    const z = levelZ(level);
    const columnStage = 2 * level - 1;
    const beamStage = 2 * level;

    for (let i = 0; i <= p.baysX; i++) {
      for (let j = 0; j <= p.baysY; j++) {
        addBar([i * p.bayX, j * p.bayY, z0], [i * p.bayX, j * p.bayY, z], 0.85, columnStage);
      }
    }
    // Shear wall segment of this story, in front of the long facade (y = 0)
    const wall = box([wallX - 1.2, -0.9, z0], [wallX + 1.2, 0.3, z], field([wallX, 0, (z0 + z) / 2]), columnStage);
    // Only the sides: the top of each segment is hidden by the next one, except the last
    faces.push(...wall.filter((f) => Math.abs(f.normal[2]) < 0.5 || (level === p.stories && f.normal[2] > 0)));

    // Main beams along x and y on every grid line, cantilevered past the outer columns
    // (one bar per bay and per overhang, so the painter's order stays local), and
    // secondary beams at mid-bay
    const o = p.cantilever;
    for (let j = 0; j <= p.baysY; j++) {
      const y = j * p.bayY;
      addBar([-o, y, z], [0, y, z], 0.7, beamStage);
      for (let i = 0; i < p.baysX; i++) addBar([i * p.bayX, y, z], [(i + 1) * p.bayX, y, z], 0.7, beamStage);
      addBar([lengthX, y, z], [lengthX + o, y, z], 0.7, beamStage);
    }
    for (let i = 0; i <= p.baysX; i++) {
      const x = i * p.bayX;
      addBar([x, -o, z], [x, 0, z], 0.7, beamStage);
      for (let j = 0; j < p.baysY; j++) addBar([x, j * p.bayY, z], [x, (j + 1) * p.bayY, z], 0.7, beamStage);
      addBar([x, lengthY, z], [x, lengthY + o, z], 0.7, beamStage);
    }
    // Edge joists tying the cantilever tips around the perimeter, segment by segment
    const alongX = [-o, ...Array.from({ length: p.baysX + 1 }, (_, i) => i * p.bayX), lengthX + o];
    const alongY = [-o, ...Array.from({ length: p.baysY + 1 }, (_, j) => j * p.bayY), lengthY + o];
    for (let k = 0; k < alongX.length - 1; k++) {
      for (const y of [-o, lengthY + o]) addBar([alongX[k], y, z], [alongX[k + 1], y, z], 0.55, beamStage);
    }
    for (let k = 0; k < alongY.length - 1; k++) {
      for (const x of [-o, lengthX + o]) addBar([x, alongY[k], z], [x, alongY[k + 1], z], 0.55, beamStage);
    }
    for (let i = 0; i < p.baysX; i++) {
      for (let j = 0; j < p.baysY; j++) {
        const x = (i + 0.5) * p.bayX;
        addBar([x, j * p.bayY, z], [x, (j + 1) * p.bayY, z], 0.45, beamStage);
      }
    }
  }

  return { bars, faces, camera: { yaw: 42, pitch: 25 } };
}
