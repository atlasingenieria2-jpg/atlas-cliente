import type { ReactNode } from "react";

type Props = {
  prefix?: "+";
  unit?: string;
  /** The number, already formatted (or the node the count-up writes into) */
  children: ReactNode;
};

// The value of a Metric: "+100.000 m²", the plus at the size of the figure and the unit at half
// size after a narrow no-break space. Shared by Metric (static) and MetricCountUp (its counting
// layer), so both layers set the same text
export function MetricValue({ prefix, unit, children }: Props) {
  return (
    <>
      {prefix}
      {children}
      {unit ? <span className="text-[0.5em] tracking-normal">{"\u202F" + unit}</span> : null}
    </>
  );
}
