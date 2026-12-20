import Link from "next/link";
import { PortfolioButton } from "@/components/PortfolioButton";
import { SectionHeading } from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { featuredProjects } from "@/content/projects";
import { siteNav } from "@/content/site";
import { ProjectCard, type ProjectCardLayout } from "./ProjectCard";

const projectsLink = siteNav.find((link) => link.label === "Proyectos");

// Card widths (container-page and grid-page): 20 px margins on mobile; from md, two cards of 4
// of 8 columns (40 px margins, 24 px gutter); from xl, the content measures up to 1280 px, so
// 7, 6 and 5 of 12 columns measure 737, 628 and 519 px (a bit less between 1280 and 1408 px)
const mobile = { vw: 100, px: -40 };
const half = { vw: 50, px: -52 };
const XL = { seven: 736.67, six: 628, five: 519.33 };

// Featured, first: 2:1, because in 16:9 a panoramic cover loses a third of its width (the bridge
// loses the springings of its arch). From md it shares its row with the companion. On xl its
// cells are 3:2, a lower strip, so the row fits a 900 px screen with its titles
const featuredCell = 3 / 2;
const featured: ProjectCardLayout = {
  base: { width: mobile, cover: 2, cell: 4 / 3 },
  md: { width: half, cover: 2, cell: 4 / 3 },
  xl: { width: { vw: 0, px: XL.seven }, cover: 2, cell: featuredCell },
};

// Companion, second: next to the featured one, its cover and strip take the same height, so
// the strips and titles of the row line up (from md). On xl it is narrower (5 columns), so its
// ratios are the featured ones scaled by its width: the cover is 519 × 368 px and each cell
// 258 × 245 px. The proportion between both widths is the same from 1280 to 1440 px (± 0.1 %)
// (the 3 px are the strip's two borders and its 1 px gap)
const featuredCellHeight = (XL.seven - 3) / 2 / featuredCell;
const companion: ProjectCardLayout = {
  base: { width: mobile, cover: 16 / 9, cell: 4 / 3 },
  md: { width: half, cover: 2, cell: 4 / 3 },
  xl: {
    width: { vw: 0, px: XL.five },
    cover: XL.five / (XL.seven / 2),
    cell: (XL.five - 3) / 2 / featuredCellHeight,
  },
};

// The rest: 16:9, two per row from md (no cover is drawn taller than its native height)
const regular: ProjectCardLayout = {
  base: { width: mobile, cover: 16 / 9, cell: 4 / 3 },
  md: { width: half, cover: 16 / 9, cell: 4 / 3 },
  xl: { width: { vw: 0, px: XL.six }, cover: 16 / 9, cell: 4 / 3 },
};

const slots = [
  { layout: featured, className: "col-span-4 xl:col-span-7" },
  { layout: companion, className: "col-span-4 xl:col-span-5" },
];
const regularSlot = { layout: regular, className: "col-span-4 xl:col-span-6" };

// Projects of the home (T3.4, atlas-design "Proyectos y ProjectCard"): the first six by order
// (D4) with hierarchy, not six equal cards. The first one leads (7 of 12 columns, 2:1) with the
// second beside it; the other four go in pairs. Then the full index and the portfolio PDF.
// Its section has no bottom padding: the services that follow, on the same paper, bring theirs.
// role="list" because Safari/VoiceOver drops the semantics of a list without bullets
export function FeaturedProjects() {
  if (!projectsLink) throw new Error("Projects link missing from siteNav");
  return (
    <section id="proyectos" aria-labelledby="projects-title" className="container-page section-t">
      <SectionHeading id="projects-title" label="Portafolio" title="Proyectos destacados" />
      <ul role="list" className="grid-page items-start gap-y-12 xl:gap-y-16">
        {featuredProjects.map((project, index) => {
          const slot = slots[index] ?? regularSlot;
          return <ProjectCard key={project.slug} project={project} idPrefix="home" {...slot} />;
        })}
      </ul>
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 xl:mt-12">
        <Button variant="link" asChild>
          <Link href={projectsLink.href}>Ver todos los proyectos</Link>
        </Button>
        <PortfolioButton />
      </div>
    </section>
  );
}
