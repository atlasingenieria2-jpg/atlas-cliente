"use client";

import { useState } from "react";
import { DimensionLine } from "@/components/Annotation";
import { Button } from "@/components/ui/button";

// Development only: toggles DimensionLine's `drawn`, as the hero loop will (T3.1), on a schematic
// beam between two supports. Not a project: no figure is shown
export function DimensionLineDemo() {
  const [drawn, setDrawn] = useState(true);
  return (
    <figure className="flex flex-col gap-3">
      <svg viewBox="0 0 400 120" className="w-full max-w-md text-foreground" aria-hidden>
        <path d="M40 72H360" fill="none" stroke="currentColor" strokeWidth={3} />
        <path d="M40 72l-9 14h18zM360 72l-9 14h18z" fill="none" stroke="currentColor" strokeWidth={1.5} />
        <DimensionLine from={[40, 72]} to={[360, 72]} offset={44} tick={10} drawn={drawn} className="text-muted-foreground" />
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="type-small text-muted-foreground">
          DimensionLine dentro de un SVG: viga esquemática entre dos apoyos.
        </span>
        <Button variant="secondary" size="sm" onClick={() => setDrawn((value) => !value)}>
          {drawn ? "Borrar la cota" : "Dibujar la cota"}
        </Button>
      </figcaption>
    </figure>
  );
}
