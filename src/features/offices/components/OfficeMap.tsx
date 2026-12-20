import { officeMapSize } from "@/assets/maps/officeMaps";
import { markerPosition, type Office } from "@/content/offices";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { OfficeMapLayers } from "./OfficeMapLayers";

type Props = {
  office: Office;
  /** The "© OpenStreetMap" credit on the map. Off where one credit covers a set of maps (Offices) */
  attribution?: boolean;
  className?: string;
  style?: CSSProperties;
};

const { width, height } = officeMapSize;
const percent = (fraction: number) => `${(fraction * 100).toFixed(2)}%`;

// Server Component: the map of an office city (D12) from OpenStreetMap, in SVG so its colors are
// the tokens of globals.css. The frame, the land and the label go in the HTML; the roads and the
// water are fetched when the map nears the viewport (OfficeMapLayers, T6.4). The marker is an
// HTML overlay placed from src/content/offices.ts, with a fixed size in rem so it stays visible
// on small maps; while the address is pending it is drawn hollow, so it doesn't read as a
// confirmed location.
export function OfficeMap({ office, attribution = true, className, style }: Props) {
  const [x, y] = markerPosition(office.id, office.marker);
  const { address } = office;
  const pending = address === null;
  const label = address
    ? `Mapa de ${office.city}: ubicación de la sede en ${address.street}, ${address.area}`
    : `Mapa de ${office.city}: vías principales y agua, con el centro de la ciudad marcado (dirección pendiente)`;

  return (
    <div className={cn("office-map relative", className)} style={style}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={label}
        className="block h-auto w-full"
      >
        <rect className="land" width={width} height={height} />
        <OfficeMapLayers src={`/api/office-maps/${office.id}`} />
      </svg>
      <span
        aria-hidden
        className={cn("marker", pending && "pending")}
        style={{ left: percent(x), top: percent(y) }}
      />
      {attribution ? (
        <small className="absolute right-0 bottom-0 bg-(--map-land)/85 px-1.5 py-0.5 text-[0.625rem] leading-none text-muted-foreground">
          ©{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline-offset-2 hover:underline">
            OpenStreetMap
          </a>
        </small>
      ) : null}
    </div>
  );
}
