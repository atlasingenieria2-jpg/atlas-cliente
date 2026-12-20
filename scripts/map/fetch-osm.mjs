// Downloads what makes each office city readable (D12, T1.5) from OpenStreetMap (Overpass
// API) into scripts/map/.cache/{city}.json: trunk to tertiary roads, rivers and
// canals, water bodies and the coastline. Run rarely: the map changes little and the public
// instances are shared. Then: pnpm map:build
// Data © OpenStreetMap contributors, ODbL: the "© OpenStreetMap" credit is mandatory.
// Usage: pnpm map:fetch [city…]
import { mkdirSync, writeFileSync } from "node:fs";
import { CITIES, FETCH_MARGIN, geoBounds } from "./config.mjs";
import { overpass } from "./overpass.mjs";

const dir = new URL("./.cache/", import.meta.url);
mkdirSync(dir, { recursive: true });

const HIGHWAYS =
  "motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link";
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CITIES);

for (const id of ids) {
  const city = CITIES[id];
  if (!city) throw new Error(`Unknown city "${id}": ${Object.keys(CITIES).join(", ")}`);
  const { south, west, north, east } = geoBounds(city, FETCH_MARGIN);
  const bbox = [south, west, north, east].map(value => value.toFixed(6)).join(",");
  console.log(id);
  writeFileSync(
    new URL(`${id}.json`, dir),
    await overpass(
      `[out:json][timeout:180];(` +
        `way["highway"~"^(${HIGHWAYS})$"](${bbox});` +
        `way["waterway"~"^(river|canal)$"](${bbox});` +
        `wr["natural"="water"](${bbox});` +
        `way["natural"="coastline"](${bbox});` +
        `);out geom;`,
    ),
  );
}
