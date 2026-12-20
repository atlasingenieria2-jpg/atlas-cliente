"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { MetricValue } from "./MetricValue";

type Props = {
  value: number;
  prefix?: "+";
  unit?: string;
};

const DURATION_MS = 1400;
// Fast start, long settle, in the spirit of the atlas-design exit curve (cubic-bezier(0.2, 0, 0,
// 1) has no closed form to evaluate per frame). Cubic rather than steeper: with a quart, 80 % of
// the count is gone in the first 450 ms and the rest reads as a stall
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Count-up of a Metric (T3.2): once, when its <dl> enters the screen, so every figure of the
// band starts together. Two layers in the same grid cell:
// - the final value, always in the HTML, so without JS, before hydrating and for screen readers
//   the figure is the real one. While counting it is only transparent (opacity keeps it in the
//   accessibility tree) and it sets the width of the cell: the count never moves the layout;
// - the counting layer, aria-hidden, mounted only while armed or counting (never in the HTML).
// Nothing moves with reduced motion or if the band is already on screen when the page hydrates
// (from the final value to 0 and back would be a flash, not a count)
export function MetricCountUp({ value, prefix, unit }: Props) {
  const rootRef = useRef<HTMLSpanElement>(null);
  // null: not counting, only the final value shows
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const trigger = root.closest("dl") ?? root;
    const { top, bottom } = trigger.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) return;

    // Armed off screen: it already reads 0 when it scrolls in
    setCurrent(0);

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        // Reduced motion turned on since mounting: straight to the final value
        if (prefersReducedMotion()) {
          setCurrent(null);
          return;
        }
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - start) / DURATION_MS, 1);
          if (progress < 1) {
            setCurrent(Math.round(value * easeOutCubic(progress)));
            frame = requestAnimationFrame(step);
          } else setCurrent(null);
        };
        frame = requestAnimationFrame(step);
      },
      // Starts once the band is clear of the bottom edge, not while it peeks in
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(trigger);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setCurrent(null);
    };
  }, [value]);

  const counting = current !== null;
  return (
    <span ref={rootRef} className="inline-grid">
      <span className={counting ? "[grid-area:1/1] opacity-0" : "[grid-area:1/1]"}>
        <MetricValue prefix={prefix} unit={unit}>
          {formatNumber(value)}
        </MetricValue>
      </span>
      {counting ? (
        <span aria-hidden className="[grid-area:1/1]">
          <MetricValue prefix={prefix} unit={unit}>
            {formatNumber(current)}
          </MetricValue>
        </span>
      ) : null}
    </span>
  );
}
