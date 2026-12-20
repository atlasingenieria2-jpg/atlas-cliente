import { PortfolioButton } from "@/components/PortfolioButton";
import { SectionHeading } from "@/components/SectionHeading";
import { projects, projectsIndexLead } from "@/content/projects";
import { ContactCallout } from "./ContactCallout";
import { ProjectCard, type ProjectCardLayout } from "./ProjectCard";

// Card widths (container-page and grid-page): one column on mobile (20 px margins), two of 4 of
// 8 columns from md (40 px margins, 24 px gutter) and three of 4 of 12 from xl, where the
// content measures up to 1280 px: (1280 − 2 × 24) ÷ 3 = 410.67 px (a bit less below 1408 px).
// Uniform 16:9 covers and 4:3 cells: this is an index, not the home's hierarchy
const layout: ProjectCardLayout = {
  base: { width: { vw: 100, px: -40 }, cover: 16 / 9, cell: 4 / 3 },
  md: { width: { vw: 50, px: -52 }, cover: 16 / 9, cell: 4 / 3 },
  xl: { width: { vw: 0, px: 410.67 }, cover: 16 / 9, cell: 4 / 3 },
};

// The first row on xl (three cards) loads eagerly; on mobile Chrome's lazy-load margin fetches
// the next cards on load anyway. The first cover is the LCP on every viewport: high priority
const EAGER_CARDS = 3;

// All the portfolio projects (T4.1, atlas-design "Proyectos y ProjectCard"), in `order` (D4).
// No filters: 22 projects read straight through. The page's h1 heads the section, so each card's
// title is an h2. role="list" because Safari/VoiceOver drops the semantics of a list without bullets
export function ProjectsIndex() {
  return (
    <section aria-labelledby="projects-index-title" className="container-page section-y">
      <SectionHeading
        id="projects-index-title"
        level="h1"
        label="Portafolio"
        title="Proyectos"
        lead={projectsIndexLead}
        // From lg the header already shows this same button in the first screen
        action={<PortfolioButton className="self-start lg:hidden" />}
      />
      <ul role="list" className="grid-page items-start gap-y-12 xl:gap-y-16">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            layout={layout}
            idPrefix="index"
            headingLevel="h2"
            loading={index < EAGER_CARDS ? "eager" : undefined}
            coverFetchPriority={index === 0 ? "high" : undefined}
            className="col-span-4"
          />
        ))}
      </ul>
      <ContactCallout className="mt-16 xl:mt-24" />
    </section>
  );
}
