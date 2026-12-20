// Office maps (D12, T1.5): one frame per city, all the same size and scale, so the three
// maps read as a set. The frame is centered on `center`: the office itself, the same point as
// its marker in src/content/offices.ts (addresses delivered on 2026-12-20). If an office
// moves, change both and run pnpm map:fetch && pnpm map:build.

/** Frame size in meters (4:3): the same for every city */
export const FRAME = { width: 6000, height: 4500 };
/** Meters per viewBox unit: the viewBox is 1200 × 900 and coordinates are whole units */
export const METERS_PER_UNIT = 5;
/** Extra area downloaded around the frame, as a fraction of its size, so lines leave it cleanly */
export const FETCH_MARGIN = 0.25;

export const CITIES = {
  // Carrera 9 #60-36, La Castellana
  monteria: {
    name: "Montería",
    center: { lat: 8.769607, lon: -75.865085 },
    // The Sinú's area in OSM covers only part of the frame: its centerline is drawn this wide
    // to fill the stretches without one
    riverWidthMeters: 130,
  },
  // Calle 93 #18-81, Chicó Norte II
  bogota: {
    name: "Bogotá",
    center: { lat: 4.678266, lon: -74.054763 },
    riverWidthMeters: null,
  },
  // Carrera 27 #28-39, Manga
  cartagena: {
    name: "Cartagena de Indias",
    center: { lat: 10.409227, lon: -75.531987 },
    riverWidthMeters: null,
  },
};

// ---- projection: local equirectangular, accurate to well under 1% at city scale ----
const M_PER_DEG_LAT = 110574;
const mPerDegLon = lat => 111320 * Math.cos((lat * Math.PI) / 180);

/** Geographic bounds of a frame grown by `margin` (fraction of its size on each side) */
export function geoBounds({ center }, margin = 0) {
  const halfW = (FRAME.width / 2) * (1 + 2 * margin);
  const halfH = (FRAME.height / 2) * (1 + 2 * margin);
  const dLat = halfH / M_PER_DEG_LAT;
  const dLon = halfW / mPerDegLon(center.lat);
  return { south: center.lat - dLat, west: center.lon - dLon, north: center.lat + dLat, east: center.lon + dLon };
}

/** lat/lon → viewBox units: origin at the frame's top-left corner, x east, y south */
export function projector({ center }) {
  const kLon = mPerDegLon(center.lat);
  return ({ lat, lon }) => [
    ((lon - center.lon) * kLon + FRAME.width / 2) / METERS_PER_UNIT,
    ((center.lat - lat) * M_PER_DEG_LAT + FRAME.height / 2) / METERS_PER_UNIT,
  ];
}
