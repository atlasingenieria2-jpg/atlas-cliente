// Turns the OpenStreetMap downloads (scripts/map/.cache/, see fetch-osm.mjs) into
// src/assets/maps/officeMaps.ts: one minimal map per office city (D12, T1.5), as SVG path
// data per layer (sea, land, water, rivers, canals and roads by class, trunk to tertiary) in a
// 1200 × 900 viewBox, whole units of 5 m. OfficeMap (src/features/offices) draws it inline with the
// color tokens of globals.css and places the marker from src/content/offices.ts.
// Usage: pnpm map:build
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { CITIES, FRAME, METERS_PER_UNIT, geoBounds, projector } from "./config.mjs";

const W = FRAME.width / METERS_PER_UNIT;
const H = FRAME.height / METERS_PER_UNIT;
const box = { minX: 0, minY: 0, maxX: W, maxY: H };
/** Douglas–Peucker tolerance, in viewBox units (5 m) */
const TOLERANCE = 0.6;
/** Water bodies smaller than this are dropped (ponds, pools, tanks): 2 ha in units² */
const MIN_WATER_AREA = 20_000 / METERS_PER_UNIT ** 2;
const EPSILON = 1e-6;

// ---- geometry (clip and simplify, as in ../arkipedia/scripts/map/build-map-data.mjs) ----
function outcode([x, y]) {
  return (x < box.minX ? 1 : x > box.maxX ? 2 : 0) | (y < box.minY ? 4 : y > box.maxY ? 8 : 0);
}
// Cohen–Sutherland: the visible part of one segment, or null
function clipSegment(a, b) {
  let [p, q] = [[...a], [...b]];
  let [cp, cq] = [outcode(p), outcode(q)];
  for (;;) {
    if (!(cp | cq)) return [p, q];
    if (cp & cq) return null;
    const c = cp || cq;
    const [[x0, y0], [x1, y1]] = [p, q];
    let x, y;
    if (c & 8) [x, y] = [x0 + ((x1 - x0) * (box.maxY - y0)) / (y1 - y0), box.maxY];
    else if (c & 4) [x, y] = [x0 + ((x1 - x0) * (box.minY - y0)) / (y1 - y0), box.minY];
    else if (c & 2) [x, y] = [box.maxX, y0 + ((y1 - y0) * (box.maxX - x0)) / (x1 - x0)];
    else [x, y] = [box.minX, y0 + ((y1 - y0) * (box.minX - x0)) / (x1 - x0)];
    if (c === cp) [p, cp] = [[x, y], outcode([x, y])];
    else [q, cq] = [[x, y], outcode([x, y])];
  }
}
// A polyline cut into its visible pieces
function clipPolyline(points) {
  const pieces = [];
  let current = null;
  for (let i = 1; i < points.length; i++) {
    const segment = clipSegment(points[i - 1], points[i]);
    if (!segment) {
      current = null;
      continue;
    }
    const [p, q] = segment;
    const last = current?.at(-1);
    if (last && last[0] === p[0] && last[1] === p[1]) current.push(q);
    else pieces.push((current = [p, q]));
    if (q[0] !== points[i][0] || q[1] !== points[i][1]) current = null;
  }
  return pieces;
}
// Douglas–Peucker
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy) || 1;
  let [maxDistance, index] = [0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const d = Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / length;
    if (d > maxDistance) [maxDistance, index] = [d, i];
  }
  if (maxDistance <= tolerance) return [a, b];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}
// Closed ring: split it at the farthest point, or Douglas–Peucker would measure every point
// against a zero-length chord and drop them all
function simplifyRing(points, tolerance) {
  let [far, farDistance] = [0, 0];
  points.forEach(([x, y], i) => {
    const d = Math.hypot(x - points[0][0], y - points[0][1]);
    if (d > farDistance) [far, farDistance] = [i, d];
  });
  return [...simplify(points.slice(0, far + 1), tolerance).slice(0, -1), ...simplify(points.slice(far), tolerance)];
}
/** Signed area (shoelace); positive = clockwise on screen (y down) */
const signedArea = points =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + (x * ny - nx * y);
  }, 0) / 2;
const sameNode = (a, b) => a.lat === b.lat && a.lon === b.lon;
const isClosed = geometry => geometry.length > 2 && sameNode(geometry[0], geometry.at(-1));
const inBox = ([x, y]) => x >= -EPSILON && x <= W + EPSILON && y >= -EPSILON && y <= H + EPSILON;
const onEdge = ([x, y]) =>
  Math.abs(x) < EPSILON || Math.abs(x - W) < EPSILON || Math.abs(y) < EPSILON || Math.abs(y - H) < EPSILON;

/**
 * Joins ways that share end nodes into longer lines. `reversible`: a way may be flipped to
 * fit (multipolygon members); the coastline keeps its direction (water on the right).
 */
function joinWays(ways, { reversible }) {
  const pending = ways.map(way => [...way]);
  const lines = [];
  while (pending.length) {
    let line = pending.shift();
    for (let grown = true; grown && !isClosed(line); ) {
      grown = false;
      for (let i = 0; i < pending.length; i++) {
        const way = pending[i];
        let joined = null;
        if (sameNode(line.at(-1), way[0])) joined = [...line, ...way.slice(1)];
        else if (sameNode(way.at(-1), line[0])) joined = [...way, ...line.slice(1)];
        else if (reversible && sameNode(line.at(-1), way.at(-1))) joined = [...line, ...way.toReversed().slice(1)];
        else if (reversible && sameNode(way[0], line[0])) joined = [...way.toReversed(), ...line.slice(1)];
        if (joined) {
          line = joined;
          pending.splice(i, 1);
          grown = true;
          break;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}

// ---- serialization: whole units, implicit lineto, consecutive duplicates dropped ----
function serialize(points, close) {
  const out = [];
  let last = null;
  for (const [x, y] of points) {
    const p = `${Math.round(x)} ${Math.round(y)}`;
    if (p !== last) out.push(p);
    last = p;
  }
  if (close && out.length > 1 && out[0] === out.at(-1)) out.pop();
  if (out.length < (close ? 3 : 2)) return "";
  return `M${out.join(" ")}${close ? "Z" : ""}`;
}
const linesPath = lines => lines.map(line => serialize(simplify(line, TOLERANCE), false)).join("");
const ringsPath = rings => rings.map(ring => serialize(simplifyRing(ring, TOLERANCE), true)).join("");

// ---- coastline → sea polygons ----
// Position along the frame's border, clockwise from the top-left corner
function perimeter([x, y]) {
  if (Math.abs(y) < EPSILON) return x;
  if (Math.abs(x - W) < EPSILON) return W + y;
  if (Math.abs(y - H) < EPSILON) return W + H + (W - x);
  return 2 * W + H + (H - y);
}
const PERIMETER = 2 * (W + H);
const CORNERS = [
  [W, [W, 0]],
  [W + H, [W, H]],
  [2 * W + H, [0, H]],
  [PERIMETER, [0, 0]],
];
// Frame corners passed walking clockwise from position a to position b
function cornersBetween(a, b) {
  const span = (b - a + PERIMETER) % PERIMETER;
  return CORNERS.flatMap(([t, point]) => [t - PERIMETER, t, t + PERIMETER].map(c => [c - a, point]))
    .filter(([offset]) => offset > EPSILON && offset < span - EPSILON)
    .sort(([a], [b]) => a - b)
    .map(([, point]) => point);
}

/**
 * OSM coastlines have the land on the left and the water on the right. Each piece cut by the
 * frame runs border to border; the sea is closed by walking the border clockwise from a
 * piece's exit to the next entry. Closed rings inside the frame are islands (land).
 */
function buildCoast(cityId, ways, project) {
  const sea = [];
  const land = [];
  const pieces = [];
  for (const chain of joinWays(ways, { reversible: false })) {
    const points = chain.map(project);
    if (isClosed(chain) && points.every(inBox)) {
      land.push(points);
      continue;
    }
    let cut = clipPolyline(points);
    // A closed chain that starts inside the frame: its last and first pieces are one
    if (isClosed(chain) && inBox(points[0]) && cut.length > 1) cut = [[...cut.at(-1), ...cut[0].slice(1)], ...cut.slice(1, -1)];
    for (const piece of cut) {
      if (!onEdge(piece[0]) || !onEdge(piece.at(-1))) {
        throw new Error(`${cityId}: a coastline ends inside the frame; grow FETCH_MARGIN or check the data`);
      }
      pieces.push({ points: piece, entry: perimeter(piece[0]), exit: perimeter(piece.at(-1)) });
    }
  }
  const used = new Set();
  for (const start of pieces) {
    if (used.has(start)) continue;
    const ring = [];
    let piece = start;
    for (;;) {
      used.add(piece);
      ring.push(...piece.points);
      // The next entry clockwise from this exit (possibly this same piece's entry)
      const next = pieces
        .filter(p => p === start || !used.has(p))
        .map(p => ({ p, offset: (p.entry - piece.exit + PERIMETER) % PERIMETER }))
        .sort((a, b) => a.offset - b.offset)[0].p;
      ring.push(...cornersBetween(piece.exit, next.entry));
      if (next === start) break;
      piece = next;
    }
    // Water on the right of a coastline closes clockwise: a counterclockwise ring means a
    // coastline way reversed in OSM, and the sea would cover the land
    if (signedArea(ring) <= 0) throw new Error(`${cityId}: a sea ring runs counterclockwise; check the coastline`);
    sea.push(ring);
  }
  const seaArea = sea.reduce((sum, ring) => sum + signedArea(ring), 0);
  if (seaArea >= W * H - EPSILON) throw new Error(`${cityId}: the sea covers the whole frame; check the coastline`);
  if (land.length && !pieces.length) throw new Error(`${cityId}: islands without a coast crossing the frame`);
  return { sea, land };
}

// ---- water bodies ----
// Sutherland–Hodgman: a ring clipped to the frame (its orientation kept). Concave rings may
// leave zero-width slivers along the border: invisible when filled.
function clipRing(points) {
  const edges = [
    [p => p[0] >= box.minX, (a, b) => [box.minX, a[1] + ((b[1] - a[1]) * (box.minX - a[0])) / (b[0] - a[0])]],
    [p => p[0] <= box.maxX, (a, b) => [box.maxX, a[1] + ((b[1] - a[1]) * (box.maxX - a[0])) / (b[0] - a[0])]],
    [p => p[1] >= box.minY, (a, b) => [a[0] + ((b[0] - a[0]) * (box.minY - a[1])) / (b[1] - a[1]), box.minY]],
    [p => p[1] <= box.maxY, (a, b) => [a[0] + ((b[0] - a[0]) * (box.maxY - a[1])) / (b[1] - a[1]), box.maxY]],
  ];
  let ring = points;
  for (const [inside, cross] of edges) {
    const out = [];
    ring.forEach((point, i) => {
      const previous = ring.at(i - 1);
      if (inside(point)) {
        if (!inside(previous)) out.push(cross(previous, point));
        out.push(point);
      } else if (inside(previous)) out.push(cross(previous, point));
    });
    ring = out;
    if (!ring.length) break;
  }
  return ring.length >= 3 ? ring : null;
}
function pointInRing([x, y], ring) {
  let inside = false;
  ring.forEach(([xi, yi], i) => {
    const [xj, yj] = ring.at(i - 1);
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  });
  return inside;
}

/**
 * Rings of a natural=water way or multipolygon, outer clockwise and inner counterclockwise,
 * so one path with the nonzero rule keeps the holes (islands) without cancelling overlaps.
 * Members are deduplicated by way id; an inner role wins over a repeated empty one, and a
 * ring with an empty role is inner when it lies inside an outer one.
 */
function waterRings(element, project) {
  const roles = new Map();
  if (element.type === "way") roles.set(element.id, { role: "outer", geometry: element.geometry });
  for (const m of element.members ?? []) {
    if (m.type !== "way" || !m.geometry?.length) continue;
    const seen = roles.get(m.ref);
    if (!seen || (seen.role !== "inner" && m.role === "inner")) roles.set(m.ref, { role: m.role, geometry: m.geometry });
  }
  const members = [...roles.values()];
  const ringsOf = role =>
    joinWays(members.filter(m => m.role === role).map(m => m.geometry), { reversible: true })
      .filter(isClosed) // incomplete relation: members outside the download
      .map(line => line.map(project).slice(0, -1));
  const outer = ringsOf("outer");
  const inner = ringsOf("inner");
  for (const ring of ringsOf("")) (outer.some(o => pointInRing(ring[0], o)) ? inner : outer).push(ring);

  const orient = (ring, clockwise) => (signedArea(ring) > 0 === clockwise ? ring : ring.toReversed());
  return [
    ...outer.filter(ring => Math.abs(signedArea(ring)) >= MIN_WATER_AREA).map(ring => orient(ring, true)),
    ...inner.map(ring => orient(ring, false)),
  ]
    .map(clipRing)
    .filter(Boolean);
}

// ---- per city ----
const ROAD_CLASS = {
  roadsMajor: /^(motorway|trunk)(_link)?$/,
  roadsPrimary: /^primary(_link)?$/,
  roadsSecondary: /^secondary(_link)?$/,
  roadsTertiary: /^tertiary(_link)?$/,
};

function buildCity(id, city) {
  const project = projector(city);
  const { elements } = JSON.parse(readFileSync(new URL(`./.cache/${id}.json`, import.meta.url), "utf8"));
  const lines = { rivers: [], canals: [], roadsTertiary: [], roadsSecondary: [], roadsPrimary: [], roadsMajor: [] };
  const water = [];
  const coastWays = [];

  // A way tagged natural=water that is also a member of a natural=water relation would be
  // drawn twice (and fill the relation's islands under the nonzero rule)
  const inWaterRelation = new Set(
    elements
      .filter(e => e.type === "relation" && e.tags?.natural === "water")
      .flatMap(e => (e.members ?? []).filter(m => m.type === "way").map(m => m.ref)),
  );

  for (const element of elements) {
    const tags = element.tags ?? {};
    if (tags.natural === "coastline") {
      coastWays.push(element.geometry);
      continue;
    }
    if (tags.natural === "water") {
      if (element.type === "way" && inWaterRelation.has(element.id)) continue;
      water.push(...waterRings(element, project));
      continue;
    }
    const layer = tags.waterway
      ? tags.waterway === "river"
        ? "rivers"
        : "canals"
      : Object.keys(ROAD_CLASS).find(key => ROAD_CLASS[key].test(tags.highway ?? ""));
    if (!layer || !element.geometry) continue;
    lines[layer].push(...clipPolyline(element.geometry.map(project)));
  }

  const { sea, land } = buildCoast(id, coastWays, project);
  const bounds = geoBounds(city);
  const round = value => Math.round(value * 1e6) / 1e6;
  return {
    geoBounds: Object.fromEntries(Object.entries(bounds).map(([key, value]) => [key, round(value)])),
    riverWidth: city.riverWidthMeters ? city.riverWidthMeters / METERS_PER_UNIT : null,
    layers: {
      sea: ringsPath(sea),
      land: ringsPath(land),
      water: ringsPath(water),
      ...Object.fromEntries(Object.entries(lines).map(([key, value]) => [key, linesPath(value)])),
    },
  };
}

const maps = Object.fromEntries(Object.entries(CITIES).map(([id, city]) => [id, buildCity(id, city)]));
for (const [id, map] of Object.entries(maps)) {
  const svg = Object.values(map.layers).join("");
  const counts = Object.entries(map.layers)
    .filter(([, d]) => d)
    .map(([key, d]) => `${key} ${d.split("M").length - 1}`)
    .join(", ");
  console.log(
    `${id}: ${(svg.length / 1024).toFixed(1)} KB raw, ${(gzipSync(svg).length / 1024).toFixed(1)} KB gzip (${counts})`,
  );
}

const ids = Object.keys(CITIES);
const source = `// Generated by scripts/map/build-maps.mjs (pnpm map:build): do not edit by hand.
// Minimal map of each office city (D12, T1.5) from OpenStreetMap: SVG path data per layer in
// a ${W} × ${H} viewBox (1 unit = ${METERS_PER_UNIT} m, x east, y south). The frame is the same size for
// every city. geoBounds maps lat/lon to the viewBox linearly (local equirectangular).
// Data © OpenStreetMap contributors, ODbL: OfficeMap shows the "© OpenStreetMap" credit.

export type OfficeMapId = ${ids.map(id => JSON.stringify(id)).join(" | ")};

export type OfficeMapLayer =
  | "sea"
  | "land"
  | "water"
  | "rivers"
  | "canals"
  | "roadsTertiary"
  | "roadsSecondary"
  | "roadsPrimary"
  | "roadsMajor";

export type OfficeMapData = {
  geoBounds: { south: number; west: number; north: number; east: number };
  /** Stroke width of the rivers in viewBox units, where OSM has only their centerline */
  riverWidth: number | null;
  /** One path \`d\` per layer; "" when the city has none */
  layers: Record<OfficeMapLayer, string>;
};

export const officeMapSize = { width: ${W}, height: ${H}, metersPerUnit: ${METERS_PER_UNIT} } as const;

export const officeMapIds = ${JSON.stringify(ids)} as const satisfies readonly OfficeMapId[];

export const officeMaps: Record<OfficeMapId, OfficeMapData> = ${JSON.stringify(maps, null, 2)};
`;
writeFileSync(new URL("../../src/assets/maps/officeMaps.ts", import.meta.url), source);
console.log("src/assets/maps/officeMaps.ts");
