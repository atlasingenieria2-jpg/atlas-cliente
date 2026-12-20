import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

// Unmatched URLs and notFound() (project detail, T4.2). It renders inside the root layout only,
// so it brings the site frame itself. Next adds noindex
export default function NotFound() {
  return (
    <SiteShell>
      <div className="container-page section-y flex flex-col items-start gap-6">
        <p className="type-label text-muted-foreground">Error 404</p>
        <h1 className="type-h1 max-w-[16ch]">Esta página no existe</h1>
        <p className="type-lead max-w-[60ch] text-muted-foreground">
          Puede que la dirección esté mal escrita o que la página haya cambiado de lugar.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
          <Button asChild>
            <Link href="/">Ir al inicio</Link>
          </Button>
          <Button variant="link" asChild>
            <Link href="/proyectos">Ver proyectos</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
