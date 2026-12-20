// Structured data (schema.org, JSON-LD) of the public pages (T6.1). Only facts the site already
// shows: an office's address only once it is confirmed (D1, D12; delivered on 2026-12-20).
import { projectCategoryLabels, type Project } from "@/content/projectSchema";
import { projectDescription, projectPath } from "@/content/projects";
import { offices } from "@/content/offices";
import { site, siteNav } from "@/content/site";
import { env } from "@/data/env/client";
import { siteDescription } from "./metadata";

type JsonLdNode = { "@type": string | string[] } & Record<string, unknown>;

export type JsonLdDocument = { "@context": "https://schema.org" } & ({ "@graph": JsonLdNode[] } | JsonLdNode);

/** Absolute URL of a path of the site (JSON-LD has no metadataBase) */
export const absoluteUrl = (path: string) => new URL(path, env.NEXT_PUBLIC_BASE_URL).href;

const organizationId = absoluteUrl("/#organization");
const websiteId = absoluteUrl("/#website");

// The projects link of the main navigation: the breadcrumb says what the page's breadcrumb says
const projectsNav = siteNav.find((link) => link.href === "/proyectos");

/** Home: the firm and the site */
export function homeJsonLd(): JsonLdDocument {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: site.name,
        alternateName: site.shortName,
        url: absoluteUrl("/"),
        // The symbol, square (Google asks for at least 112 × 112 px)
        logo: { "@type": "ImageObject", url: absoluteUrl("/icons/icon-512.png"), width: 512, height: 512 },
        description: siteDescription,
        slogan: site.slogan,
        email: site.email,
        telephone: site.phone.e164,
        sameAs: site.socials.map((social) => social.url),
        // The three offices, with the address the Sedes section shows. The region is the
        // department, or "Distrito Capital" for Bogotá. No geo: the markers are read by hand
        // from the street, within a block
        location: offices.map(({ city, region, address }) => ({
          "@type": "Place",
          name: `Sede ${city}`,
          address: {
            "@type": "PostalAddress",
            ...(address && { streetAddress: `${address.street}, ${address.area}` }),
            addressLocality: city,
            addressRegion: region,
            addressCountry: "CO",
          },
        })),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: absoluteUrl("/"),
        name: site.name,
        inLanguage: "es-CO",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

/** Project detail: the project as a work of the firm, and the page's breadcrumb */
export function projectJsonLd(project: Project): JsonLdDocument {
  const url = absoluteUrl(projectPath(project.slug));
  const { cover } = project.images;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: project.title,
        description: projectDescription(project),
        url,
        genre: projectCategoryLabels[project.category],
        inLanguage: "es-CO",
        image: { "@type": "ImageObject", url: absoluteUrl(cover.src.src), width: cover.src.width, height: cover.src.height, caption: cover.alt },
        locationCreated: {
          "@type": "Place",
          name: project.location,
          address: { "@type": "PostalAddress", addressLocality: project.location, addressCountry: "CO" },
        },
        creator: { "@type": "Organization", "@id": organizationId, name: site.name, url: absoluteUrl("/") },
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: projectsNav?.label ?? "Proyectos", item: absoluteUrl("/proyectos") },
          { "@type": "ListItem", position: 2, name: project.shortTitle, item: url },
        ],
      },
    ],
  };
}
