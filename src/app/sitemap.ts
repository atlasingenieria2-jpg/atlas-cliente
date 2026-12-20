import type { MetadataRoute } from "next";
import { projectPath, projects } from "@/content/projects";
import { absoluteUrl } from "@/features/seo/jsonLd";

// Sitemap (T6.1): the home, the index and every project, with its cover (the site is image-led).
// No lastModified: the content has no reliable date, and an invented one teaches the crawler to
// ignore it. Out while it is a draft with noindex (D5): /politica-de-datos (it goes in at T6.5)
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/proyectos") },
    ...projects.map((project) => ({
      url: absoluteUrl(projectPath(project.slug)),
      images: [absoluteUrl(project.images.cover.src.src)],
    })),
  ];
}
