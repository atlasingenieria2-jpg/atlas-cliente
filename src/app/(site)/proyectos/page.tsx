import type { Metadata } from "next";
import { projectsIndexDescription } from "@/content/projects";
import { ProjectsIndex } from "@/features/projects/components/ProjectsIndex";
import { pageMetadata } from "@/features/seo/metadata";

// No params, so a static object is enough. The image is the site's (src/app/opengraph-image.tsx)
export const metadata: Metadata = pageMetadata({
  title: "Proyectos de análisis y diseño estructural",
  description: projectsIndexDescription,
  path: "/proyectos",
});

// Index of the portfolio projects (T4.1). The <main> is the site shell's ((site)/layout.tsx)
export default function ProjectsPage() {
  return <ProjectsIndex />;
}
