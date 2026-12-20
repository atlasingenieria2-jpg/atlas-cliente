import type { CSSProperties } from "react";
import { brandLogos, brandToneVar, type BrandLogoVariant, type BrandTone } from "@/assets/brand/logo";
import { cn } from "@/lib/utils";

type Tone = "color" | "mono" | "inverse";

type Props = {
  /** stacked (the client's logo, D13) in the header, the footer and the email; the horizontal
   *  lockups stay available (/dev/brand). The subtitle reads from ~110 px of height */
  variant?: BrandLogoVariant;
  /** color: the brand tones (paper); mono: all currentColor; inverse: currentColor (light on
   *  ink) but the red base triangle, the most recognizable part of the mark (red on ink is fine
   *  for a graphic, 4.33:1) */
  tone?: Tone;
  /** Accessible name. Without it the logo is decorative (e.g. inside a link that names itself) */
  title?: string;
  /** Draw the paths here instead of referencing LogoDefs: only where the root layout (which
   *  renders LogoDefs) is not on the page, i.e. global-error */
  inline?: boolean;
  /** Size it by height: h-8 w-auto (h-7 minimum). The drawing is anchored bottom left, so a
   *  stretched or width-capped svg keeps its left edge and its baseline */
  className?: string;
};

// The stacked logo is ~11 KB of path data. Inlined in the header and the footer it went 8 times
// into every page's HTML (the markup plus its copies in the RSC payload): 44 % of the data
// policy's HTML (T6.3). LogoDefs draws it once per page and each Logo references it with <use>
const DEF_VARIANT = "stacked" satisfies BrandLogoVariant;
const DEF_ID = "atlas-logo-stacked";
const TONES: readonly BrandTone[] = ["black", "graphite", "red"];

function fill(tone: Tone, pathTone: BrandTone) {
  return tone === "color" || (tone === "inverse" && pathTone === "red") ? brandToneVar[pathTone] : "currentColor";
}

/** In the root layout, once: the stacked logo's paths, filled through --logo-* custom
 *  properties, which each referencing Logo sets for its tone (they inherit into <use>) */
export function LogoDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <g id={DEF_ID}>
          {/* A static list: the index is a stable key */}
          {brandLogos[DEF_VARIANT].paths.map((path, index) => (
            <path key={index} d={path.d} fillRule={path.fillRule} fill={`var(--logo-${path.tone})`} />
          ))}
        </g>
      </defs>
    </svg>
  );
}

// Server Component: the vector logo of brand:build, inline SVG so its tones are the --brand-*
// tokens of globals.css (no request, no layout shift)
export function Logo({ variant = "stacked", tone = "color", title, inline = false, className }: Props) {
  const logo = brandLogos[variant];
  const referenced = variant === DEF_VARIANT && !inline;
  const toneVars = referenced
    ? (Object.fromEntries(TONES.map((pathTone) => [`--logo-${pathTone}`, fill(tone, pathTone)])) as CSSProperties)
    : undefined;

  return (
    <svg
      viewBox={`0 0 ${logo.width} ${logo.height}`}
      preserveAspectRatio="xMinYMax meet"
      className={cn("block shrink-0", className)}
      style={toneVars}
      {...(title ? { role: "img" } : { "aria-hidden": true })}
    >
      {title ? <title>{title}</title> : null}
      {referenced ? (
        <use href={`#${DEF_ID}`} />
      ) : (
        // A static list: the index is a stable key
        logo.paths.map((path, index) => (
          <path key={index} d={path.d} fillRule={path.fillRule} fill={fill(tone, path.tone)} />
        ))
      )}
    </svg>
  );
}
