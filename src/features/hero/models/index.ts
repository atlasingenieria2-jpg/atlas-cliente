// Server only: the hero passes the rendered markup to client components as props, so the
// generators never reach the browser bundle.
import "server-only";
import type { HeroModelId } from "@/content/hero";
import { bridgeModel } from "./bridge";
import { buildingModel } from "./building";
import type { Structure } from "./geometry";
import { renderModel, type RenderedModel } from "./render";
import { tankModel } from "./tank";

const generators: Record<HeroModelId, () => Structure> = {
  tank: () => tankModel(),
  building: () => buildingModel(),
  bridge: () => bridgeModel(),
};

const cache = new Map<HeroModelId, RenderedModel>();

/** SVG of a hero model, generated once per server process (the models are static) */
export function renderHeroModel(id: HeroModelId): RenderedModel {
  let rendered = cache.get(id);
  if (!rendered) {
    rendered = renderModel(generators[id]());
    cache.set(id, rendered);
  }
  return rendered;
}
