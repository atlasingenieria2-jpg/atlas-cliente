// Metadata shared by the public pages (T6.1). Next merges metadata shallowly: a page that sets
// `openGraph` replaces the root layout's whole object, image included, so every page builds it
// here, with the fields that must always be there (site name, locale, URL = canonical, image).
// Relative URLs resolve against metadataBase (NEXT_PUBLIC_BASE_URL, root layout).
import type { Metadata } from "next";
import type { Project } from "@/content/projectSchema";
import { heroModels } from "@/content/hero";
import { offices } from "@/content/offices";
import { site, standards } from "@/content/site";

export const siteLocale = "es_CO";

/** Title of the home and of every page through the template ("%s | Atlas Ingeniería Estructural") */
export const siteTitle = `${site.name} · Diseño de edificaciones y puentes`;
export const siteTitleTemplate = `%s | ${site.name}`;

/** Meta description of the home and fallback of the rest. The facts come from site.ts (design
 *  codes), the services note (references/servicios) and the offices (D12) */
export const siteDescription = `Análisis y diseño estructural de edificaciones y puentes en concreto reforzado y acero, bajo ${Object.keys(standards).join(" y ")}. Sedes en ${new Intl.ListFormat("es", { type: "conjunction" }).format(offices.map((office) => office.city))}.`;

/** 1200 × 630: the size every network accepts for a large preview (both OG images) */
export const ogSize = { width: 1200, height: 630 };

/** Version of the preview images, in their URLs. WhatsApp, LinkedIn and Facebook cache an image
 *  by URL for days: bump it when the design of the images changes */
const OG_IMAGE_VERSION = 1;

type OgImage = { url: string; width: number; height: number; type: string; alt: string };

// The site's preview image (src/app/opengraph-image.tsx): the logo, the slogan and the first model
// of the hero (the bridge, the featured project)
export const siteImageModel = heroModels[0];
export const siteImage: OgImage = {
  url: `/opengraph-image?v=${OG_IMAGE_VERSION}`,
  ...ogSize,
  type: "image/png",
  alt: `${site.name}: ${siteImageModel.label.charAt(0).toLowerCase()}${siteImageModel.label.slice(1)}`,
};

/** A project's preview image (src/app/og/proyectos/[slug]/route.ts): its cover and its facts */
export const projectImage = (project: Project): OgImage => ({
  url: `/og/proyectos/${project.slug}?v=${OG_IMAGE_VERSION}`,
  ...ogSize,
  type: "image/jpeg",
  alt: project.images.cover.alt,
});

type PageMetadataInput = {
  /** Page title without the brand: the template adds it. The home passes `absolute` */
  title: string | { absolute: string };
  description: string;
  /** Path of the page, from the root: canonical and og:url */
  path: string;
  /** "article" for a project; "website" for the rest */
  type?: "website" | "article";
  /** Preview image: the site's unless the page has its own */
  image?: OgImage;
  robots?: Metadata["robots"];
};

/** Metadata of a public page: title, description, canonical and Open Graph, image included */
export function pageMetadata({ title, description, path, type = "website", image = siteImage, robots }: PageMetadataInput): Metadata {
  const ogTitle = typeof title === "string" ? title : title.absolute;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: site.name,
      locale: siteLocale,
      url: path,
      title: ogTitle,
      description,
      images: [image],
    },
    ...(robots ? { robots } : {}),
  };
}
