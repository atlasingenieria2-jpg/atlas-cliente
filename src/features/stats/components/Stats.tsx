import { Metric } from "@/components/Metric";
import { stats } from "@/content/stats";
import { cn } from "@/lib/utils";

// Stats band of the home (T3.2), right under the hero: four figures in a row (2 × 2 on mobile)
// with hairline dividers, on paper-alt. The mono annotation is the one technical resource here
// (atlas-design, "Cifras"): no icons, cards or heading on screen. The h2 is for screen readers,
// so the band shows up in the heading outline. Each figure counts up once when it enters
export function Stats() {
  return (
    <section aria-labelledby="stats-title" className="hairline-t hairline-b bg-muted">
      <h2 id="stats-title" className="sr-only">
        Atlas en cifras
      </h2>
      {/* In a row, the first column is wider: "+100.000 m²" is twice as long as the rest, and
          with four equal columns it nearly touches its divider while the others stay empty */}
      <dl className="container-page grid grid-cols-2 xl:grid-cols-[1.3fr_repeat(3,1fr)]">
        {stats.map((stat, index) => (
          <Metric
            key={stat.label}
            {...stat}
            countUp
            className={cn(
              "py-8 pr-3 xl:py-12",
              index % 2 === 1 && "border-l pl-4 md:pl-8",
              index >= 2 && "border-t xl:border-t-0",
              index > 0 && "xl:border-l xl:pl-8",
            )}
          />
        ))}
      </dl>
    </section>
  );
}
