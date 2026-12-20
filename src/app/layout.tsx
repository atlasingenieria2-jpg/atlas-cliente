import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { LogoDefs } from "@/components/Logo";
import { site } from "@/content/site";
import { env } from "@/data/env/client";
import { env as serverEnv } from "@/data/env/server";
import { siteDescription, siteLocale, siteTitle, siteTitleTemplate } from "@/features/seo/metadata";
import { fontVariables } from "./fonts";
import "./globals.css";

// Defaults of every route (T6.1). Each public page sets its own title, description, canonical and
// Open Graph with pageMetadata (src/features/seo/metadata.ts); the image comes from the
// opengraph-image file of the segment (this folder or the project detail)
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_BASE_URL),
  title: { default: siteTitle, template: siteTitleTemplate },
  description: siteDescription,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: siteLocale },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* The stacked logo's paths, once per page, for every <Logo> (header, footer) */}
        <LogoDefs />
        {children}
        {/* Visits (D11, T6.1): Vercel Web Analytics, without cookies, only in the production
            deployment (previews would count the client's reviews; locally its script is a 404).
            It collects once Web Analytics is enabled in the Vercel project (T6.5) */}
        {serverEnv.VERCEL_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
