// Offices of Atlas (D12, T1.5; section "Sedes" in T3.6). The map of each city is generated
// from OpenStreetMap by pnpm map:build (src/assets/maps/officeMaps.ts); here lives what the
// site says about each office and where its marker goes, in the order the client asked for
// (2026-12-20): Bogotá, Cartagena de Indias, Montería. The section and the footer follow it.
// Addresses as the client wrote them (2026-12-20). Each marker is placed by hand, with no
// geocoding at runtime: on the street of the address, between the two cross streets of its
// number, read from OpenStreetMap ("Calle 93 #18-81" = Calle 93, ~81 m from Carrera 18 toward
// Carrera 19). The frame of each map is centered on its marker (scripts/map/config.mjs): if an
// office moves, change both and run pnpm map:fetch && pnpm map:build.
// A new office without an address: `address: null`, so the UI shows "Dirección pendiente"
// (never an invented one), and the marker at the frame's center.
import { z } from "zod";
import { officeMapIds, officeMaps, type OfficeMapId } from "@/assets/maps/officeMaps";

/** The marker must stay this far from the frame's edges, as a fraction of its size */
const MARKER_INSET = 0.1;

const officeSchema = z.object({
  id: z.enum(officeMapIds),
  /** City name as the client writes it, with accents: "Bogotá D.C." */
  city: z.string().trim().min(3),
  /** Department, or "Distrito Capital" for Bogotá (the client's choice, 2026-12-20) */
  region: z.string().trim().min(3),
  address: z
    .object({
      /** Neighborhood, and the building when the client names it */
      area: z.string().trim().min(3),
      street: z.string().trim().min(5),
    })
    .nullable(),
  marker: z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }),
});

export type Office = z.infer<typeof officeSchema>;

const officesSchema = z.array(officeSchema).check((ctx) => {
  const offices = ctx.value;
  const ids = offices.map((office) => office.id);
  for (const id of officeMapIds.filter((id) => !ids.includes(id))) {
    ctx.issues.push({ code: "custom", input: id, message: `Missing office "${id}"` });
  }
  for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) {
    ctx.issues.push({ code: "custom", input: id, message: `Duplicate office "${id}"` });
  }
  for (const office of offices) {
    const [x, y] = markerPosition(office.id, office.marker);
    if ([x, y].some((value) => value < MARKER_INSET || value > 1 - MARKER_INSET)) {
      ctx.issues.push({
        code: "custom",
        input: office.marker,
        message: `The marker of "${office.id}" is outside its map frame or within ${MARKER_INSET * 100}% of its edge: move its center in scripts/map/config.mjs and run pnpm map:fetch && pnpm map:build`,
      });
    }
    // Pending address: the placeholder marker is the frame's center (config.mjs); catches a
    // frame moved without its placeholder, or the other way around
    if (office.address === null && [x, y].some((value) => Math.abs(value - 0.5) > 0.01)) {
      ctx.issues.push({
        code: "custom",
        input: office.marker,
        message: `"${office.id}" has no address, so its marker must be the frame's center in scripts/map/config.mjs`,
      });
    }
  }
});

/** Marker position as a fraction of the map frame: [0, 0] top-left, [1, 1] bottom-right */
export function markerPosition(id: OfficeMapId, { lat, lon }: Office["marker"]): [number, number] {
  const { south, west, north, east } = officeMaps[id].geoBounds;
  return [(lon - west) / (east - west), (north - lat) / (north - south)];
}

export const offices = officesSchema.parse([
  {
    id: "bogota",
    city: "Bogotá D.C.",
    region: "Distrito Capital",
    address: { area: "Chicó Norte II", street: "Calle 93 #18-81" },
    // Calle 93 between Carreras 18 and 19 (OSM corners 4.67794, -74.05415 and 4.67830,
    // -74.05483; a block of ~86 m)
    marker: { lat: 4.678266, lon: -74.054763 },
  },
  {
    id: "cartagena",
    city: "Cartagena de Indias",
    region: "Bolívar",
    address: { area: "Manga – Edificio Portus", street: "Carrera 27 #28-39" },
    // Carrera 27 between Calles 28 and 29 (OSM corners 10.40897, -75.53223 and 10.40939,
    // -75.53182); the Portus building is not in OSM
    marker: { lat: 10.409227, lon: -75.531987 },
  },
  {
    id: "monteria",
    city: "Montería",
    region: "Córdoba",
    address: { area: "La Castellana", street: "Carrera 9 #60-36" },
    // Carrera 9 between Calles 60 and 61 (OSM corners 8.76934, -75.86528 and 8.76995,
    // -75.86483)
    marker: { lat: 8.769607, lon: -75.865085 },
  },
]);
