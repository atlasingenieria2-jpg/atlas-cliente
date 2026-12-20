import { getProject, projects } from "@/content/projects";
import { renderProjectOgImage } from "@/features/seo/og/projectOgImage";

// Preview image of a project when shared (T6.1), a JPEG prerendered for every slug. A Route Handler
// with a stable URL, not an opengraph-image file: the page declares it itself (projectImage in
// metadata.ts) with its alt and a version, which the file convention could not do and still be
// prerendered (generateImageMetadata left it dynamic)
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/og/proyectos/[slug]">) {
  const { slug } = await params;
  // Before the cached render: an unknown slug would otherwise leave a cache entry ("max") behind
  if (!getProject(slug)) return new Response("Not found", { status: 404 });
  const image = await renderProjectOgImage(slug);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg" } });
}
