import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projectSchema";
import { projectPath } from "@/content/projects";
import { formatMetric } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProjectCoverTransition } from "./ProjectCoverTransition";

/** The card's box at one breakpoint: its CSS width (vw + px) and the proportions of its media */
type Frame = {
  width: { vw: number; px: number };
  /** Width ÷ height of the cover box */
  cover: number;
  /** Width ÷ height of each analysis cell */
  cell: number;
};

/** Frames of the card on mobile, from md (768 px) and from xl (1280 px): the single source of
 *  the aspect ratios (as CSS variables) and of the `sizes` of every image */
export type ProjectCardLayout = { base: Frame; md: Frame; xl: Frame };

type Props = {
  project: Project;
  layout: ProjectCardLayout;
  /** eager for the first row when it is in the first screen (/proyectos, T4.1) */
  loading?: "lazy" | "eager";
  /** high for the cover that is the page's LCP (the first card of /proyectos) */
  coverFetchPriority?: "high";
  /** Prefix of the card's ids: the home and /proyectos can be in the DOM at once (the router
   *  keeps the previous page hidden with Activity), so each list needs its own */
  idPrefix: "home" | "index";
  /** h3 under a section's h2 (home); h2 under the page's h1 (/proyectos) */
  headingLevel?: "h2" | "h3";
  className?: string;
};

// `calc()` term of a width scaled by a factor: { vw: 100, px: -40 } × 1.32 → "132vw - 52.8px"
function scaledWidth({ vw, px }: Frame["width"], factor: number) {
  const round = (value: number) => Math.round(value * 100) / 100;
  if (!vw) return `${Math.round(px * factor)}px`;
  const fixed = round(px * factor);
  if (!fixed) return `${round(vw * factor)}vw`;
  return `calc(${round(vw * factor)}vw ${fixed < 0 ? "-" : "+"} ${Math.abs(fixed)}px)`;
}

const breakpoints = [
  ["xl", "(min-width: 1280px) "],
  ["md", "(min-width: 768px) "],
  ["base", ""],
] as const;

// `sizes` is the width the image is drawn at, not the box (atlas-design, "Imágenes"):
// - cover, object-cover: an image wider than its box overflows it by imageRatio ÷ boxRatio
// - analysis, object-contain in half the strip: one narrower than its cell shrinks by the same
//   ratio (the tanks are tall). The cell padding is left out: a few px of margin, never less
function imageSizes(layout: ProjectCardLayout, image: { width: number; height: number }, kind: "cover" | "cell") {
  const ratio = image.width / image.height;
  return breakpoints
    .map(([key, query]) => {
      const frame = layout[key];
      if (kind === "cover") return query + scaledWidth(frame.width, Math.max(1, ratio / frame.cover));
      return query + scaledWidth(frame.width, 0.5 * Math.min(1, ratio / frame.cell));
    })
    .join(", ");
}

// Project card (T3.4, atlas-design "Proyectos y ProjectCard"), shared by the home and
// /proyectos. It renders an <li>: its parent is a <ul role="list">. The cover (which morphs into
// the detail page, ProjectCoverTransition), a strip with the two analyses whole on white (the color map of the
// card), the short title and place · key figure in mono.
// - One link per card: the title's link stretches over the whole card (::after), so the link's
//   name is the title and the images keep their own alt. The focus ring goes on that overlay,
//   around the whole card.
// - With a fine pointer, hover raises the strip's contrast (hairlines to foreground) and
//   underlines the title; keyboard focus does both too. On touch there is nothing to reveal: everything is always visible.
// - Cover and cells take their ratios from `layout` through CSS variables, so a row of cards of
//   different widths can share the height of its covers and strips (FeaturedProjects).
export function ProjectCard({
  project,
  layout,
  loading,
  coverFetchPriority,
  idPrefix,
  headingLevel = "h3",
  className,
}: Props) {
  const Title = headingLevel;
  const { cover, analysis } = project.images;
  // Place · key figure describes the link (its name is the title) for whoever lists the links
  const metaId = `${idPrefix}-project-${project.slug}-meta`;
  const ratios = {
    "--cover": layout.base.cover,
    "--cover-md": layout.md.cover,
    "--cover-xl": layout.xl.cover,
    "--cell": layout.base.cell,
    "--cell-md": layout.md.cell,
    "--cell-xl": layout.xl.cell,
  } as CSSProperties;

  return (
    <li style={ratios} className={cn("group relative flex flex-col gap-4", className)}>
      <ProjectCoverTransition slug={project.slug}>
        <div className="relative aspect-(--cover) overflow-hidden bg-secondary md:aspect-(--cover-md) xl:aspect-(--cover-xl)">
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={imageSizes(layout, cover.src, "cover")}
            placeholder="blur"
            loading={loading}
            fetchPriority={coverFetchPriority}
            className="object-cover"
          />
        </div>
      </ProjectCoverTransition>
      <div className="grid grid-cols-2 gap-px border border-border bg-border transition-surface group-hover:border-foreground group-hover:bg-foreground group-has-[a:focus-visible]:border-foreground group-has-[a:focus-visible]:bg-foreground">
        {analysis.map((image) => (
          <div
            key={image.src.src}
            className="relative aspect-(--cell) bg-background md:aspect-(--cell-md) xl:aspect-(--cell-xl)"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={imageSizes(layout, image.src, "cell")}
              loading={loading}
              className="object-contain p-2 md:p-3"
            />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <Title className="type-h3">
          <Link
            href={projectPath(project.slug)}
            aria-describedby={metaId}
            className="underline decoration-transparent decoration-1 underline-offset-4 transition-surface group-hover:decoration-current focus-visible:decoration-current after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
          >
            {project.shortTitle}
          </Link>
        </Title>
        <p id={metaId} className="type-mono text-muted-foreground">
          {project.location}
          {project.metric ? ` · ${formatMetric(project.metric)}` : null}
        </p>
      </div>
    </li>
  );
}
