import { Metric } from "@/components/Metric";
import type { Project } from "@/content/projectSchema";
import { cn } from "@/lib/utils";

// Facts of a project (detail page, T4.2): the key figure as a Metric (display value, mono label),
// then client and place as label / value pairs between hairlines. The kind is the label over the
// h1, not repeated here. Two projects have no key figure in the portfolio (box culvert, Centro
// Interactivo de Urrá): it is left out, never invented. One <dl>; each pair in a <div>, as Metric
// does
export function ProjectFacts({ project, className }: { project: Project; className?: string }) {
  const facts = [
    ["Cliente", project.client],
    ["Ubicación", project.location],
  ] as const;

  return (
    <dl className={cn("flex flex-col", className)}>
      {project.metric ? (
        <Metric
          label={project.metric.label}
          value={project.metric.value}
          unit={project.metric.unit}
          className="pb-6 hairline-b"
        />
      ) : null}
      {facts.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-1 py-4 hairline-b">
          <dt className="type-label text-muted-foreground">{label}</dt>
          <dd className="type-body">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
