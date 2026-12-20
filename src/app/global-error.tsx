"use client";

import { ErrorScreen } from "@/components/ErrorScreen";
import { Logo } from "@/components/Logo";
import { site } from "@/content/site";
import { useReportBoundaryError } from "@/hooks/useReportBoundaryError";
import { fontVariables } from "./fonts";
import "./globals.css";

// Replaces the root layout when it fails (T6.2), so it brings its own <html>, <body>, fonts and
// styles. No site header or footer: they may be what failed. Only the logo, linking home with a
// full reload
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useReportBoundaryError(error, "root");

  return (
    <html lang="es-CO" className={`${fontVariables} h-full antialiased`}>
      {/* Client component: no `metadata` export (Next.js docs), so plain head tags. The <title>
          comes from ErrorScreen */}
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="flex min-h-full flex-col">
        {/* The site header's height and logo at rest (D13, globals.css): 72 px with the logo at
            56 px; 136 px and 112 px from lg on screens at least 800 px tall. Without the
            compacting animation (no .site-header / .site-header-brand) */}
        <header className="container-page flex h-(--site-header-h) items-center">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload on purpose */}
          <a href="/" aria-label={site.name} className="flex min-h-11 items-center">
            {/* Inline: the root layout, with LogoDefs, is what this page replaces */}
            <Logo variant="stacked" inline className="site-header-logo w-auto" />
          </a>
        </header>
        <main className="flex-1">
          <ErrorScreen retry={retry} />
        </main>
      </body>
    </html>
  );
}
