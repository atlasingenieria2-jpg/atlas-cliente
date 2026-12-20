import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatHeroDimension, heroModels } from "@/content/hero";
import { site, siteNav, standards } from "@/content/site";
import { renderHeroModel } from "@/features/hero/models";
import { HeroLoop, type HeroLoopModel } from "./HeroLoop";

const contactLink = siteNav.find((link) => link.label === "Contacto");
const projectsLink = siteNav.find((link) => link.label === "Proyectos");

// Hero of the home (T3.1): the slogan and the loop of the three structure models (D3), light
// like the cover. The models are generated here, on the server: the client gets their markup.
// The text column is rendered here too and goes into the loop as children.
export function Hero() {
  if (!contactLink || !projectsLink) throw new Error("Hero links missing from siteNav");

  const models: HeroLoopModel[] = heroModels.map((model, index) => {
    const { viewBox, width, height, markup, stages, dimension } = renderHeroModel(model.id);
    const dimensionLabel = formatHeroDimension(model);
    return {
      id: model.id,
      label: dimensionLabel ? `${model.label} (${dimensionLabel})` : model.label,
      standard: model.standard,
      dimensionLabel,
      facts: model.facts ?? [],
      viewBox,
      width,
      height,
      // Only the first model goes in the HTML; the loop fetches the others after hydrating
      markup: index === 0 ? markup : null,
      markupUrl: `/api/hero-models/${model.id}`,
      stages,
      dimension,
    };
  });

  return (
    <section aria-labelledby="hero-title" className="container-page pt-8 pb-16 xl:pt-10 xl:pb-20">
      <HeroLoop models={models} standards={standards}>
        <h1 id="hero-title" className="type-h1">
          {site.slogan}
        </h1>
        <p className="type-lead max-w-[34ch] text-muted-foreground">{site.tagline}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
          {/* The one red call to action of the screen: the site converts through contact */}
          <Button asChild>
            <Link href={contactLink.href}>Contáctenos</Link>
          </Button>
          <Button asChild variant="link">
            <Link href={projectsLink.href}>Ver proyectos</Link>
          </Button>
        </div>
      </HeroLoop>
    </section>
  );
}
