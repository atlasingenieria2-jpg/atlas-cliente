import { gzipSync } from "node:zlib";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { officeMapSize, officeMaps } from "@/assets/maps/officeMaps";
import { offices } from "@/content/offices";
import { env } from "@/data/env/server";
import { OfficeMap } from "@/features/offices/components/OfficeMap";

// Development only (T1.5): the three office maps (pnpm map:build) side by side, as the
// "Sedes" section will show them (T3.6), and one by one with their weight. T2.2 links it
// from /dev/design.
export const metadata: Metadata = { title: "Mapas de las sedes", robots: { index: false } };

/** Weight budget of each map's path data (T1.5) */
const BUDGET_KB = 20;

export default function OfficeMapsPage() {
  if (env.NODE_ENV === "production") notFound();
  const { width, height, metersPerUnit } = officeMapSize;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Mapas de las sedes (T1.5)</h1>
        <p className="text-muted-foreground font-mono text-xs">
          Encuadre {(width * metersPerUnit) / 1000} × {(height * metersPerUnit) / 1000} km, misma escala en las tres
        </p>
      </header>

      <section aria-labelledby="set" className="flex flex-col gap-4">
        <h2 id="set" className="font-mono text-sm">
          En grupo
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {offices.map((office) => (
            <div key={office.id} className="flex flex-col gap-2">
              <OfficeMap office={office} />
              <p className="text-sm font-medium">{office.city}</p>
              <p className="text-muted-foreground text-xs">
                {office.address ? `${office.address.area} · ${office.address.street}` : "Dirección pendiente"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {offices.map((office) => {
        const svg = Object.values(officeMaps[office.id].layers).join("");
        const rawKb = Buffer.byteLength(svg) / 1024;
        const gzipKb = gzipSync(svg).length / 1024;
        return (
          <section key={office.id} aria-labelledby={`map-${office.id}`} className="flex flex-col gap-2">
            <h2 id={`map-${office.id}`} className="font-mono text-sm">
              {office.id} · {rawKb.toFixed(1)} KB · {gzipKb.toFixed(1)} KB gzip{" "}
              {gzipKb < BUDGET_KB ? "✓" : `✗ (> ${BUDGET_KB} KB)`}
            </h2>
            <OfficeMap office={office} />
          </section>
        );
      })}
    </main>
  );
}
