import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectDescription, projectPath, projects } from "@/content/projects";
import { ProjectDetail } from "@/features/projects/components/ProjectDetail";
import { JsonLd } from "@/features/seo/components/JsonLd";
import { projectJsonLd } from "@/features/seo/jsonLd";
import { pageMetadata, projectImage } from "@/features/seo/metadata";

// Every slug at build time (T4.2). With cacheComponents there is no dynamicParams = false: an
// unknown slug renders at request time and calls notFound(). All of them must be here, too, so
// usePathname in the header (NavLinks, MobileMenu) never meets an unknown param while prerendering
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

// Title with the place, unless the title already names it ("Estadio de Chigorodó"), so a search
// for the town finds it; the description, from the first paragraph. The image is a JPEG of
// /og/proyectos/[slug] (the WebP cover is refused by LinkedIn and some scrapers)
export async function generateMetadata({ params }: PageProps<"/proyectos/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const title = project.title.includes(project.location) ? project.title : `${project.title} en ${project.location}`;
  return pageMetadata({
    title,
    description: projectDescription(project),
    path: projectPath(project.slug),
    type: "article",
    image: projectImage(project),
  });
}

// Detail of a portfolio project (T4.2, D9). The <main> is the site shell's ((site)/layout.tsx)
export default async function ProjectPage({ params }: PageProps<"/proyectos/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return (
    <>
      <JsonLd data={projectJsonLd(project)} />
      <ProjectDetail project={project} />
    </>
  );
}
