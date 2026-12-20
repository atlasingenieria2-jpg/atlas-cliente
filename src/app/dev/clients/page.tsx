import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MASTER_SCALE } from "@/assets/clients/metrics";
import { clients, type Client } from "@/content/clients";
import { env } from "@/data/env/server";
import { clientRowClassName } from "@/features/clients/components/ClientMark";
import { CLIENT_COLS, ClientGrid, clientColsClassName } from "@/features/clients/components/Clients";
import { cn } from "@/lib/utils";

// Development only (T1.4): contact sheet of the client logos, to check that none outweighs
// the others. Logos come from pnpm clients:build (heights as a fraction of the row, set here
// with --row). The first grid and the mobile one are the grid of the home (T3.5); color and
// measured use the preview below. T2.2 links it from /dev/design.
export const metadata: Metadata = { title: "Clientes", robots: { index: false } };

type Tone = "mono" | "color";

/** A short name (one word) gets a bigger type so it carries as much ink as a logo */
const SHORT_NAME = 14;

/** Preview with color and measured variants; the home uses ClientMark (T3.5) */
function ClientPreview({ client, tone, measured = false }: { client: Client; tone: Tone; measured?: boolean }) {
  const { logo } = client;
  if (!logo) {
    return (
      <span
        className={cn(
          "text-center leading-tight font-medium tracking-tight text-balance text-neutral-500",
          client.name.length < SHORT_NAME ? "text-[calc(var(--row)*0.24)]" : "text-[calc(var(--row)*0.19)]",
          "max-w-[calc(var(--row)*1.9)]",
          measured && "outline-brand-red outline-1 outline-dashed",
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
      // 1× = the master's row (ROW_PX): next/image derives the 2× candidate from it
      width={Math.round(logo.src.width / MASTER_SCALE)}
      height={Math.round(logo.src.height / MASTER_SCALE)}
      style={{ height: `calc(var(--row) * ${logo.height})`, opacity: tone === "mono" ? logo.monoOpacity : undefined }}
      className={cn(
        "w-auto max-w-none",
        tone === "mono" && "grayscale transition-[filter,opacity] duration-300 hover:opacity-100! hover:grayscale-0",
        measured && "outline-brand-red outline-1 outline-dashed",
      )}
    />
  );
}

function PreviewGrid({ tone, measured = false, className }: { tone: Tone; measured?: boolean; className?: string }) {
  return (
    <ul className={cn("grid border-t border-l", className)}>
      {clients.map((client) => (
        <li key={client.id} className="flex flex-col border-r border-b">
          <div className="flex h-[calc(var(--row)*1.4)] items-center justify-center p-4">
            <ClientPreview client={client} tone={tone} measured={measured} />
          </div>
          {measured && (
            <p className="text-muted-foreground px-3 pb-2 font-mono text-[11px] leading-snug">
              {client.id}
              <br />
              {client.logo
                ? `r ${client.logo.aspect} · d ${client.logo.density} · h ${client.logo.height} · op ${client.logo.monoOpacity}`
                : "placeholder"}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function ClientsPage() {
  if (env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Clientes (T1.4)</h1>

      <section className="flex flex-col gap-4" aria-labelledby="mono">
        <h2 id="mono" className="font-mono text-sm">
          Monocromo, como en la home (color al pasar el puntero), en el orden de la grilla
        </h2>
        <ClientGrid cols={CLIENT_COLS} className={cn(clientColsClassName, clientRowClassName)} />
      </section>

      <section className="flex flex-col gap-4 [--row:56px] md:[--row:72px]" aria-labelledby="color">
        <h2 id="color" className="font-mono text-sm">
          Color
        </h2>
        <PreviewGrid tone="color" className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
      </section>

      <section className="flex flex-col gap-4 [--row:72px]" aria-labelledby="measured">
        <h2 id="measured" className="font-mono text-sm">
          Medidas: aspecto (r), densidad de tinta (d), alto en filas (h), opacidad en gris (op)
        </h2>
        <PreviewGrid tone="mono" measured className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
      </section>

      <section className="flex flex-col gap-4 [--row:64px]" aria-labelledby="mobile">
        <h2 id="mobile" className="font-mono text-sm">
          Móvil (360 px)
        </h2>
        <div className="w-[360px] max-w-full border bg-muted px-5 py-6">
          <ClientGrid cols={{ base: 2 }} className="[--cols:2]" />
        </div>
      </section>
    </main>
  );
}
