import Image from "next/image";
import Link from "next/link";
import { type Project, projectCategoryLabels } from "@/content/projectSchema";
import { siteNav } from "@/content/site";
import { textLinkClassName } from "@/lib/styles";
import { ContactCallout } from "./ContactCallout";
import { ProjectCoverTransition } from "./ProjectCoverTransition";
import { ProjectFacts } from "./ProjectFacts";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectPager } from "./ProjectPager";

const projectsLink = siteNav.find((link) => link.label === "Proyectos");

// Content width of the page (container-page), for the cover's `sizes`: capped at the image's
// native width, the most it is ever drawn at
function coverSizes(width: number) {
  return [
    `(min-width: 1280px) min(${width}px, min(100vw, 1408px) - 128px)`,
    `(min-width: 768px) min(${width}px, 100vw - 80px)`,
    `min(${width}px, 100vw - 40px)`,
  ].join(", ");
}

// Most covers are 1272–1275 px wide against a 1280 px column: capped at their width they would
// stop 5–8 px short of the column's edge (the gallery and the hairlines below reach it). Within
// 2.5 % of the column they fill it, an enlargement nobody can see; a narrower file (Hotel Santiago
// de Tolú, 1060 px) keeps its own width
const CONTENT_MAX = 1280;

function coverMaxWidth(width: number) {
  return width >= CONTENT_MAX * 0.975 ? undefined : width;
}

// Detail page of a project (T4.2, D9; atlas-design "Imágenes" and "Proyectos"): the portfolio page
// of the project, image first. Breadcrumb, kind and full title (h1), the cover in its own
// proportion (never cropped or enlarged), the facts beside the text, the analysis gallery with its
// lightbox, previous / next and the way to contact (the screen's only red).
// One technical resource leads: the analyses (the color map). No dimension line: no box width here
// measures anything
export function ProjectDetail({ project }: { project: Project }) {
  if (!projectsLink) throw new Error("Projects link missing from siteNav");
  const { cover, analysis, extra } = project.images;
  // Per slug: Next keeps visited pages in the DOM (hidden), so a fixed id would repeat
  const ids = {
    title: `project-${project.slug}-title`,
    highlight: `project-${project.slug}-highlight`,
    analysis: `project-${project.slug}-analysis`,
  };

  // The page opens with its breadcrumb right under the header: section-y on top (112 px) pushed the
  // cover below the fold. The bottom keeps the rhythm of section-y
  return (
    <article aria-labelledby={ids.title} className="container-page pt-8 pb-16 xl:pt-12 xl:pb-28">
      <nav aria-label="Ruta de navegación" className="mb-6 xl:mb-8">
        <ol role="list" className="type-small flex flex-wrap items-center gap-x-2 text-muted-foreground">
          <li>
            <Link href={projectsLink.href} className={textLinkClassName}>
              Proyectos
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page">{project.shortTitle}</li>
        </ol>
      </nav>

      <header className="mb-8 flex flex-col gap-3 xl:mb-12">
        <p className="type-label text-muted-foreground">{projectCategoryLabels[project.category]}</p>
        <h1 id={ids.title} className="type-h2 max-w-[28ch]">
          {project.title}
        </h1>
      </header>

      {/* The LCP of the page: preloaded with high priority. Its own ratio, as wide as the column
          and never wider than the file */}
      <ProjectCoverTransition slug={project.slug}>
        <div className="bg-secondary" style={{ maxWidth: coverMaxWidth(cover.src.width) }}>
          <Image
            src={cover.src}
            alt={cover.alt}
            sizes={coverSizes(cover.src.width)}
            placeholder="blur"
            preload
            fetchPriority="high"
            className="block h-auto w-full"
          />
        </div>
      </ProjectCoverTransition>

      <div className="mt-10 grid-page gap-y-10 xl:mt-16">
        {/* Facts first in the markup and on mobile; from md, the right column */}
        <ProjectFacts
          project={project}
          className="col-span-4 md:col-span-3 md:col-start-6 md:row-start-1 xl:col-span-4 xl:col-start-9"
        />
        <div className="col-span-4 flex flex-col gap-10 md:col-span-5 md:row-start-1 xl:col-span-7">
          <div className="flex flex-col gap-4">
            {project.summary.map((paragraph) => (
              <p key={paragraph} className="type-lead max-w-[60ch]">
                {paragraph}
              </p>
            ))}
          </div>
          {project.highlight ? (
            <section aria-labelledby={ids.highlight} className="flex flex-col gap-3">
              <h2 id={ids.highlight} className="type-h3">
                {project.highlight.label}
              </h2>
              <p className="type-body max-w-[60ch]">{project.highlight.text}</p>
            </section>
          ) : null}
        </div>
      </div>

      <section aria-labelledby={ids.analysis} className="mt-16 flex flex-col gap-6 xl:mt-24 xl:gap-8">
        <h2 id={ids.analysis} className="type-h3">
          Análisis estructural
        </h2>
        <ProjectGallery analysis={analysis} extra={extra} title={project.title} />
      </section>

      <div className="mt-16 flex flex-col gap-12 xl:mt-24 xl:gap-16">
        <ProjectPager project={project} />
        <ContactCallout />
      </div>
    </article>
  );
}
