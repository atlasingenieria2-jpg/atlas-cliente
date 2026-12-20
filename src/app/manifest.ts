import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Web app manifest (T1.3): name and icons when the site is added to a home screen. The PNGs are
// generated from the symbol by pnpm brand:build. Hex colors: the manifest cannot read CSS tokens.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.tagline,
    lang: "es-CO",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
