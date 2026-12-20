import { SectionHeading } from "@/components/SectionHeading";
import { clientsInGridOrder } from "@/content/clients";
import { cn } from "@/lib/utils";
import { ClientMark, clientRowClassName } from "./ClientMark";

/** Columns of the grid per breakpoint; the class sets --cols for the CSS: keep both in step */
export const CLIENT_COLS = { base: 2, md: 5 } as const;
export const clientColsClassName = "[--cols:2] md:[--cols:5]";
if (
  clientColsClassName !==
  `[--cols:${CLIENT_COLS.base}] md:[--cols:${CLIENT_COLS.md}]`
) {
  throw new Error(
    "clientColsClassName and CLIENT_COLS are out of step: the last row would get the wrong lines",
  );
}

type ClientCols = { base: number; md?: number };
type Edge = "ring" | "top" | "topDivider";

// Lines of a cell, drawn into the 1 px gap around it: a full ring; or, in an incomplete last row,
// only the line above and the divider on the right (none after the last cell), so the row hangs
// from the last full line with no side lines (with them it read as a box hanging in the middle,
// off the columns above). Literal classes per breakpoint, so Tailwind finds them
const EDGES = {
  all: {
    ring: "shadow-[0_0_0_1px_var(--color-border)]",
    top: "shadow-[0_-1px_0_0_var(--color-border)]",
    topDivider:
      "shadow-[0_-1px_0_0_var(--color-border),1px_0_0_0_var(--color-border)]",
  },
  belowMd: {
    ring: "max-md:shadow-[0_0_0_1px_var(--color-border)]",
    top: "max-md:shadow-[0_-1px_0_0_var(--color-border)]",
    topDivider:
      "max-md:shadow-[0_-1px_0_0_var(--color-border),1px_0_0_0_var(--color-border)]",
  },
  md: {
    ring: "md:shadow-[0_0_0_1px_var(--color-border)]",
    top: "md:shadow-[0_-1px_0_0_var(--color-border)]",
    topDivider:
      "md:shadow-[0_-1px_0_0_var(--color-border),1px_0_0_0_var(--color-border)]",
  },
} satisfies Record<string, Record<Edge, string>>;

function edge(index: number, total: number, cols: number): Edge {
  const tail = total % cols;
  if (tail === 0 || index < total - tail) return "ring";
  return index === total - 1 ? "top" : "topDivider";
}

// The grid of the clients, on paper-alt: hairlines between the cells only, no outer box.
// role="list" because Safari/VoiceOver drops the semantics of a list without bullets. Rows that
// wrap and center (`cols`, with --cols from className; /dev/clients shows it at a fixed width
// too): an incomplete last row (27 logos: 2 under 5 columns, 1 under 2) sits in the middle with
// cells of the same size, instead of leaving a gray block or stretching a cell. Each cell draws
// its hairlines into the 1 px gap (EDGES; the ul clips the ones on its outer edge); the 0.1 px
// off each width keeps rounding from wrapping a full row. Cells of 1.25 rows on mobile (1.4 from
// md): in 2 columns the list runs long, and the tallest logo is 1 row
export function ClientGrid({
  cols,
  className,
}: {
  cols: ClientCols;
  className?: string;
}) {
  const total = clientsInGridOrder.length;
  return (
    <ul
      role="list"
      className={cn(
        "flex flex-wrap justify-center gap-px overflow-hidden",
        className,
      )}
    >
      {clientsInGridOrder.map((client, index) => (
        <li
          key={client.id}
          className={cn(
            "flex h-[calc(var(--row)*1.25)] w-[calc((100%_-_(var(--cols)_-_1)_*_1px)_/_var(--cols)_-_0.1px)] items-center justify-center bg-muted px-2 md:h-[calc(var(--row)*1.4)] lg:px-3",
            cols.md === undefined
              ? EDGES.all[edge(index, total, cols.base)]
              : [
                  EDGES.belowMd[edge(index, total, cols.base)],
                  EDGES.md[edge(index, total, cols.md)],
                ],
          )}
        >
          <ClientMark client={client} />
        </li>
      ))}
    </ul>
  );
}

// "Nuestros clientes" (T3.5, atlas-design "Clientes"): a static grid of 27 logos (2026-12-20),
// 5 columns from md and 2 on mobile. No carousel: they fit, so nothing moves by itself. On
// paper-alt, between Servicios and Sedes (both on paper). The only centered heading of the site:
// the client asked to try it here (2026-12-20); a grid of logos has no left edge for the eye to
// follow, so it centers well
export function Clients() {
  return (
    <section
      id="clientes"
      aria-labelledby="clients-title"
      className="hairline-t hairline-b bg-muted"
    >
      <div className="container-page section-y">
        <SectionHeading
          id="clients-title"
          label="Clientes"
          title="Algunos de nuestros clientes"
          align="center"
        />
        <ClientGrid
          cols={CLIENT_COLS}
          className={cn(clientColsClassName, clientRowClassName)}
        />
      </div>
    </section>
  );
}
