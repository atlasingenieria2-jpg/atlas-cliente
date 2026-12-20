import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MetricCountUp } from "./MetricCountUp";
import { MetricValue } from "./MetricValue";

type Props = {
  value: number;
  /** "+850.000": the plus at the size of the figure */
  prefix?: "+";
  /** Set at half size after a narrow no-break space: "+850.000 m²" */
  unit?: string;
  /** Mono label under the value: words only, never units */
  label: string;
  /** Repeat `unit` after the label, "Área diseñada (m²)": the client's request for the stats
   *  band (2026-12-20). Lowercase inside the uppercase label: "M²" would read as mega */
  unitInLabel?: boolean;
  /** Count up once when it enters the screen (the stats band of the home, T3.2) */
  countUp?: boolean;
  className?: string;
};

// A figure of the stats band (atlas-design, "Cifras"): expanded display value with tabular
// numbers and its mono label below. Renders a dt/dd pair: place it inside a <dl>. The final
// value is always in the HTML; the count-up (MetricCountUp) only layers over it
export function Metric({ value, prefix, unit, label, unitInLabel = false, countUp = false, className }: Props) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Value first on screen, label first in the markup (dt before dd) */}
      <dt className="type-label order-last text-muted-foreground">
        {label}
        {/* No-break space: on a narrow column "(m²)" wraps with the word before it */}
        {unitInLabel && unit ? <span className="normal-case">{`\u00A0(${unit})`}</span> : null}
      </dt>
      <dd className="type-figure whitespace-nowrap">
        {countUp ? (
          <MetricCountUp value={value} prefix={prefix} unit={unit} />
        ) : (
          <MetricValue prefix={prefix} unit={unit}>
            {formatNumber(value)}
          </MetricValue>
        )}
      </dd>
    </div>
  );
}
