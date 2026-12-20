"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

// Body of the error boundaries (T6.2): (site)/error.tsx, inside the site frame, and
// global-error.tsx, on its own. Same composition as not-found.tsx; the red is the retry.
// "Ir al inicio" is a plain <a>: a full reload, instead of reusing the client state that failed
export function ErrorScreen({ retry }: { retry: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The page turns into this screen on the client, after it mounted: move the focus to the
  // heading so a screen reader announces the change. Not a control, so no ring (as the contact
  // form's confirmation heading): it would look like one after a keyboard action
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="container-page section-y flex flex-col items-start gap-6">
      {/* React hoists it to <head>: the tab no longer names the page that failed */}
      <title>{`Algo salió mal | ${site.name}`}</title>
      <p className="type-label text-muted-foreground">Error</p>
      <h1 ref={headingRef} tabIndex={-1} className="type-h1 max-w-[16ch] focus-visible:outline-none">
        Algo salió mal
      </h1>
      <p className="type-lead max-w-[60ch] text-muted-foreground">
        Tuvimos un problema al cargar esta página. Intente de nuevo en un momento.
      </p>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
        <Button type="button" onClick={() => retry()}>
          Intentar de nuevo
        </Button>
        <Button variant="link" asChild>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload on purpose */}
          <a href="/">Ir al inicio</a>
        </Button>
      </div>
    </div>
  );
}
