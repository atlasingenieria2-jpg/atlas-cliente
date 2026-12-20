import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/content/projectSchema";
import { getAdjacentProjects, projectPath } from "@/content/projects";
import { cn } from "@/lib/utils";

// Previous and next project (detail page, T4.2), in `order` and in a cycle, so both links are
// always there and the row keeps its shape. The whole block is the link; its name reads
// "Proyecto anterior: …" through the sr-only prefix, and the title underlines on hover and focus
export function ProjectPager({ project }: { project: Project }) {
  const { previous, next } = getAdjacentProjects(project);
  const links = [
    { project: previous, label: "Anterior", srLabel: "Proyecto anterior", Icon: ArrowLeft, align: "start" },
    { project: next, label: "Siguiente", srLabel: "Proyecto siguiente", Icon: ArrowRight, align: "end" },
  ] as const;

  return (
    <nav aria-label="Otros proyectos" className="pt-8 hairline-t xl:pt-12">
      <ul role="list" className="grid grid-cols-2 gap-4 md:gap-6">
        {links.map(({ project: target, label, srLabel, Icon, align }) => (
          <li key={label}>
            <Link
              href={projectPath(target.slug)}
              className={cn("group/pager flex min-h-11 flex-col gap-2", align === "end" ? "items-end text-right" : "items-start")}
            >
              <span aria-hidden className="type-label inline-flex items-center gap-2 text-muted-foreground">
                {align === "start" ? <Icon className="size-4" strokeWidth={1.5} /> : null}
                {label}
                {align === "end" ? <Icon className="size-4" strokeWidth={1.5} /> : null}
              </span>
              <span className="type-h3 underline decoration-transparent decoration-1 underline-offset-4 transition-surface group-hover/pager:decoration-current group-focus-visible/pager:decoration-current">
                <span className="sr-only">{srLabel}: </span>
                {target.shortTitle}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
