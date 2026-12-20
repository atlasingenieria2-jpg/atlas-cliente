import type { HeroModelId } from "@/content/hero";
import { renderHeroModel } from "@/features/hero/models";
import { cn } from "@/lib/utils";

type Props = {
  id: HeroModelId;
  /** Accessible name (heroModels[n].label) */
  label: string;
  className?: string;
};

// Server Component: the generator runs on the server and the client gets the SVG inline.
// The markup only holds numbers and class names produced by render.ts (no user input).
export function StructureModel({ id, label, className }: Props) {
  const { viewBox, width, height, markup } = renderHeroModel(id);
  return (
    <svg
      viewBox={viewBox}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      className={cn("structure-model h-auto max-w-full", className)}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
