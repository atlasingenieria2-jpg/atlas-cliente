import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

// The public frame, shared by (site)/layout.tsx and the root not-found.tsx (which renders inside
// the root layout only, so it composes the frame itself). The header is fixed: main starts below
// its full height (--site-header-h: 72 px, 128 px from lg); anchors and focus clear it through
// scroll-padding-top (globals.css)
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* First focusable element: kept off screen until focused, then over the header */}
      <a
        href="#contenido"
        className="fixed top-3 left-3 z-50 -translate-y-20 bg-background px-4 py-3 type-control text-foreground focus-visible:translate-y-0"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" className="flex-1 site-main-offset">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
