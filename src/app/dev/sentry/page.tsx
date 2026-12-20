import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/data/env/server";
import { SentryTests } from "./SentryTests";

// Development only (T6.2): fires each kind of error to check Sentry. Unlike the other /dev pages it
// also works with `next build` + `next start` locally (404 only on a Vercel deployment), because
// the tunnel and the source maps are checked on a production build. Add ?email=a@b.co to the URL
// to check that unknown query params arrive as [Filtered]
export const metadata: Metadata = { title: "Sentry", robots: { index: false } };

export default function SentryPage() {
  if (env.VERCEL_ENV !== undefined) notFound();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Sentry (T6.2)</h1>
      <p className="max-w-[60ch] text-muted-foreground">
        Sin NEXT_PUBLIC_SENTRY_DSN los errores solo salen en la consola. Con el DSN, cada botón debe crear un issue
        en el proyecto atlas y los eventos del navegador deben ir a /sentry-tunnel.
      </p>
      <SentryTests />
    </main>
  );
}
