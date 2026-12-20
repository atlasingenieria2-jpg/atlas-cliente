import Image from "next/image";
import { MASTER_SCALE } from "@/assets/clients/metrics";
import type { Client } from "@/content/clients";
import { cn } from "@/lib/utils";

// Row height of the client grid (T1.4: every logo measures `height × row`, its cell 1.4 rows) per
// breakpoint, measured against the widest logos (~1.9 rows, MAX_WIDTH in scripts/clients/sources.mjs)
// and the cell: 2 columns of ~160 px at 360; 5 of ~137 px at 768 (a 107 px logo + 16 px of padding);
// 5 of 189–255 px from 1024 (an 80 px row since 2026-12-20: with 25+ logos the widest, ~152 px, fit 165). On mobile the row is larger than on md because at 56 px the subtitle
// of Antioquia and the text of the Córdoba crest (vertical) can't be read. The class sets the CSS
// and the numbers the `sizes` of each logo: keep both in step (checked below). The widest logo
// (~120 px at 64) still fits a 320 px screen (cells of 124 px inside their padding)
export const CLIENT_ROWS = { base: 64, md: 56, lg: 80 } as const;
export const clientRowClassName = "[--row:64px] md:[--row:56px] lg:[--row:80px]";
if (clientRowClassName !== `[--row:${CLIENT_ROWS.base}px] md:[--row:${CLIENT_ROWS.md}px] lg:[--row:${CLIENT_ROWS.lg}px]`) {
  throw new Error("clientRowClassName and CLIENT_ROWS are out of step: the logos would get the wrong sizes");
}

/** Below lg, a short name (one word) gets a bigger type, so it carries as much ink as a logo */
const SHORT_NAME = 14;

/** Width the logo is drawn at, per breakpoint, so a 3× phone picks a 3× candidate */
function logoSizes({ height, aspect }: { height: number; aspect: number }) {
  const width = (row: number) => `${Math.ceil(height * aspect * row)}px`;
  return `(min-width: 64rem) ${width(CLIENT_ROWS.lg)}, (min-width: 48rem) ${width(CLIENT_ROWS.md)}, ${width(CLIENT_ROWS.base)}`;
}

// A client's logo, always in color: the client asked for it on 2026-12-20, replacing the tonal
// monochrome of T1.4 that turned to color on hover. The optical height (`height`) still evens
// them out. The tonal values stay in metrics.ts, and /dev/clients still compares both, in case
// the gray grid comes back. A client without a logo gets its name, in a neutral gray, up to
// 2.2 rows wide: at 768 "Gilsen Pérez Baena" (~118 px at 14 px) fits one line, and the longest
// name takes two, like a logo. Needs --row (clientRowClassName) on an ancestor
export function ClientMark({ client }: { client: Client }) {
  const { logo } = client;
  if (!logo) {
    return (
      <span
        className={cn(
          "max-w-[calc(var(--row)*2.2)] text-center leading-tight font-medium tracking-tight text-balance text-client-placeholder",
          client.name.length < SHORT_NAME
            ? "text-[max(14px,calc(var(--row)*0.24))]"
            : "text-[max(14px,calc(var(--row)*0.19))]",
          // From lg the three share one size: at a 72 px row, 17 px next to the 14 px minimum
          // read as two type styles in the same row
          "lg:text-[15px]",
        )}
      >
        {client.name}
      </span>
    );
  }
  return (
    <Image
      src={logo.src}
      alt={client.name}
      // 1× = the master's row (ROW_PX); `sizes` asks for the width it is drawn at
      width={Math.round(logo.src.width / MASTER_SCALE)}
      height={Math.round(logo.src.height / MASTER_SCALE)}
      sizes={logoSizes(logo)}
      style={{ height: `calc(var(--row) * ${logo.height})` }}
      className="w-auto max-w-none"
    />
  );
}
