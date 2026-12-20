import "server-only";
import { officeMaps, type OfficeMapId, type OfficeMapLayer } from "@/assets/maps/officeMaps";

// Bottom to top (styles in globals.css, .office-map). The land is the <rect> of OfficeMap
const AREAS: readonly OfficeMapLayer[] = ["sea", "land", "water"];
const LINES: readonly OfficeMapLayer[] = ["canals", "rivers", "roadsTertiary", "roadsSecondary", "roadsPrimary", "roadsMajor"];

/** Path data from map:build is only commands and numbers; anything else means a broken file */
const PATH_DATA = /^[MLZmlz\d\s.,-]*$/;

/**
 * Inner markup of an office map (T1.5, D12): one <path> per layer, with the classes of
 * globals.css (.office-map) so its colors stay tokens. Served by /api/office-maps/[id] and
 * fetched by OfficeMapLayers when the "Sedes" section nears the viewport (T6.4): inline, the
 * three maps weighed ~60 KB gzip of the home's HTML (each one went twice, in the HTML and in
 * the RSC payload).
 */
export function renderOfficeMapMarkup(id: OfficeMapId): string {
  const map = officeMaps[id];
  const path = (layer: OfficeMapLayer, className: string, style = "") => {
    const d = map.layers[layer];
    if (!d) return "";
    if (!PATH_DATA.test(d)) throw new Error(`Unexpected path data in the ${layer} layer of the ${id} map`);
    return `<path class="${className}" d="${d}"${style ? ` style="${style}"` : ""}/>`;
  };
  return [
    ...AREAS.map((layer) => path(layer, layer)),
    ...LINES.map((layer) =>
      path(
        layer,
        `line ${layer}`,
        // Rivers drawn from their centerline: their real width, in meters, scales with the map
        layer === "rivers" && map.riverWidth ? `stroke-width:${map.riverWidth};vector-effect:none` : "",
      ),
    ),
  ].join("");
}
