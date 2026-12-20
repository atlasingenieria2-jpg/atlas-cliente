// 3D primitives of the hero structure models (T1.2, D3). Units are meters, z points up.
// The generators (tank.ts, building.ts, bridge.ts) build a Structure out of bars
// (frame elements: columns, beams, hangers, piles) and faces (shells and solids: the
// tank's vessel, the bridge's abutments). render.ts projects it and serializes it to SVG.

export type Vec3 = readonly [x: number, y: number, z: number];

export type Bar = {
  a: Vec3;
  b: Vec3;
  /** Section width in meters, drawn as the stroke width */
  width: number;
  /** Analysis field (displacement or stress), normalized to 0–1: blue → red */
  field: number;
  /** Assembly order for the hero animation: foundation first */
  stage: number;
};

export type Face = {
  /** Planar polygon, 3 or more points */
  points: Vec3[];
  /** Outward normal: faces pointing away from the camera are culled */
  normal: Vec3;
  field: number;
  stage: number;
};

export type Camera = {
  /** Rotation of the model around the vertical axis, in degrees */
  yaw: number;
  /** Elevation of the viewer above the horizon, in degrees */
  pitch: number;
};

/**
 * A dimension of the model (the hero's cota, T3.1): two measured points and the distance to
 * the dimension line, in meters on screen. Positive offset = to the left of from → to as seen
 * on screen, as DimensionLine (src/components/Annotation.tsx) draws it.
 */
export type Dimension = {
  from: Vec3;
  to: Vec3;
  offset: number;
};

export type Structure = {
  bars: Bar[];
  faces: Face[];
  camera: Camera;
  dimension?: Dimension;
};

// ─── Vector math ────────────────────────────────────────────────────────────

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => scale(a, 1 / (length(a) || 1));
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => add(a, scale(sub(b, a), t));

export const centroid = (points: readonly Vec3[]): Vec3 =>
  scale(points.reduce<Vec3>((sum, p) => add(sum, p), [0, 0, 0]), 1 / points.length);

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// ─── Builders ───────────────────────────────────────────────────────────────

/** Face whose normal points away from `inside` (a point inside the solid or shell) */
export function face(points: Vec3[], inside: Vec3, field: number, stage: number): Face {
  let normal = normalize(cross(sub(points[1], points[0]), sub(points[2], points[0])));
  if (dot(normal, sub(centroid(points), inside)) < 0) normal = scale(normal, -1);
  return { points, normal, field, stage };
}

/** Points of a horizontal regular polygon (a ring of columns) of radius r at height z */
export function ring(n: number, r: number, z: number, phase = 0): Vec3[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = phase + (i / n) * Math.PI * 2;
    return [r * Math.cos(angle), r * Math.sin(angle), z] as const;
  });
}

/** Bars joining consecutive points; `closed` also joins the last one with the first */
export function polyline(
  points: readonly Vec3[],
  bar: Omit<Bar, "a" | "b">,
  closed = false,
): Bar[] {
  const count = closed ? points.length : points.length - 1;
  return Array.from({ length: count }, (_, i) => ({
    ...bar,
    a: points[i],
    b: points[(i + 1) % points.length],
  }));
}

/**
 * Closed convex surface of revolution around the vertical axis through `inside`, as a
 * quad mesh: `profile` is a list of [radius, z] from bottom to top (a radius of 0 closes
 * it with triangles). `inside` is any point within the volume, used to orient the normals.
 */
export function revolve(
  profile: readonly (readonly [r: number, z: number])[],
  segments: number,
  inside: Vec3,
  field: (z: number) => number,
  stage: number,
): Face[] {
  const faces: Face[] = [];
  const offset: Vec3 = [inside[0], inside[1], 0];
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, z0] = profile[k];
    const [r1, z1] = profile[k + 1];
    const lower = ring(segments, r0, z0).map((p) => add(p, offset));
    const upper = ring(segments, r1, z1).map((p) => add(p, offset));
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      const points =
        r1 === 0
          ? [lower[i], lower[j], upper[i]]
          : r0 === 0
            ? [lower[i], upper[j], upper[i]]
            : [lower[i], lower[j], upper[j], upper[i]];
      faces.push(face(points, inside, field((z0 + z1) / 2), stage));
    }
  }
  return faces;
}

/** Rectangular box (axis aligned) as six faces */
export function box(min: Vec3, max: Vec3, field: number, stage: number): Face[] {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const inside = lerp(min, max, 0.5);
  const quads: Vec3[][] = [
    [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
  ];
  return quads.map((points) => face(points, inside, field, stage));
}

/**
 * Prism extruded along y from a convex section in the x–z plane (a trapezoidal wall, for
 * instance): the two end caps and one side face per edge of the section. A long prism is
 * built in slices (`slices`): the painter's order sorts by centroid, and one big face
 * would hide or show whatever crosses it (the springing of an arch) as a whole.
 */
export function prism(
  section: readonly (readonly [x: number, z: number])[],
  y0: number,
  y1: number,
  field: number,
  stage: number,
  slices = 1,
): Face[] {
  if (slices > 1) {
    const step = (y1 - y0) / slices;
    return Array.from({ length: slices }, (_, k) =>
      prism(section, y0 + k * step, y0 + (k + 1) * step, field, stage).filter(
        // Keep the end caps only at both ends of the whole prism
        (f) => Math.abs(f.normal[1]) < 0.99 || (k === 0 && f.normal[1] < 0) || (k === slices - 1 && f.normal[1] > 0),
      ),
    ).flat();
  }
  const near = section.map(([x, z]) => [x, y0, z] as const);
  const far = section.map(([x, z]) => [x, y1, z] as const);
  const inside = lerp(centroid(near), centroid(far), 0.5);
  const sides = section.map((_, i) => {
    const j = (i + 1) % section.length;
    return face([near[i], near[j], far[j], far[i]], inside, field, stage);
  });
  return [face(near, inside, field, stage), face(far, inside, field, stage), ...sides];
}

/**
 * Vertical cylinder with a flat bottom, as a mesh of `segments` sides. `closedTop: false`
 * for a pile under a cap: its top is hidden and would be painted over the cap.
 */
export function cylinder(
  x: number,
  y: number,
  radius: number,
  z0: number,
  z1: number,
  segments: number,
  field: number,
  stage: number,
  closedTop = true,
): Face[] {
  const profile: (readonly [number, number])[] = [
    [0, z0],
    [radius, z0],
    [radius, z1],
  ];
  if (closedTop) profile.push([0, z1]);
  return revolve(profile, segments, [x, y, (z0 + z1) / 2], () => field, stage);
}
