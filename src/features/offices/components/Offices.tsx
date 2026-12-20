import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { markerPosition, offices, type Office } from "@/content/offices";
import { OfficeMap } from "./OfficeMap";

// On mobile the 4:3 map is cropped to 16:9 (three stacked 4:3 maps took 1.6 screens): the
// window is 3/4 of the map's height, centered on the marker and clamped to the map, so a real
// address far from the frame's center stays in view. As a fraction of the map's height
const CROP_WINDOW = 9 / 16 / (3 / 4);
function cropOffset(office: Office) {
  const [, y] = markerPosition(office.id, office.marker);
  const top = Math.min(Math.max(y - CROP_WINDOW / 2, 0), 1 - CROP_WINDOW);
  return `${(-top * 100).toFixed(2)}%`;
}

// The address only, with no "Cómo llegar" link: the client asked to remove it (2026-12-20)
function OfficeAddress({ office: { address } }: { office: Office }) {
  // Pending (D1): a discreet, marked placeholder, never an example address
  if (address === null) return <p className="type-small text-muted-foreground">Dirección pendiente</p>;
  return (
    // Neighborhood (and building) over the street, as the client writes it
    <address className="type-body not-italic text-muted-foreground">
      {address.area}
      <br />
      {address.street}
    </address>
  );
}

// "Sedes" (T3.6, D12, atlas-design "Sedes"): the three office cities with their maps (T1.5),
// on paper, after Clientes (paper-alt) and before Contacto. One column on mobile (no
// carousel; maps cropped to 16:9, cropOffset), three from md. The OpenStreetMap credit goes
// once under the set, legible and with a 44 px link, instead of on every map. role="list"
// because Safari/VoiceOver drops the semantics of a list without bullets
export function Offices() {
  return (
    <section id="sedes" aria-labelledby="offices-title" className="container-page section-y">
      <SectionHeading id="offices-title" label="Sedes" title="Nuestras sedes" />
      <ul role="list" className="grid gap-y-8 md:grid-cols-3 md:gap-x-6">
        {offices.map((office) => (
          <li key={office.id} className="flex flex-col">
            {/* The h3 first in the DOM (heading navigation lands before the map), the map first
                on screen; the map has nothing focusable, so focus order doesn't change */}
            <h3 className="type-h3 mt-4">{office.city}</h3>
            <p className="type-label mt-1 mb-2 text-muted-foreground">{office.region}</p>
            <OfficeAddress office={office} />
            <div className="order-first aspect-video overflow-hidden md:aspect-auto">
              <OfficeMap
                office={office}
                attribution={false}
                className="max-md:translate-y-(--crop)"
                style={{ "--crop": cropOffset(office) } as CSSProperties}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="type-small mt-6 text-muted-foreground xl:mt-8">
        Mapas:{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          className="inline-flex min-h-11 items-center underline decoration-current/35 underline-offset-4 transition-surface hover:text-foreground hover:decoration-current"
        >
          © colaboradores de OpenStreetMap
        </a>
      </p>
    </section>
  );
}
