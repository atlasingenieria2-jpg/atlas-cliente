import { heroModelIds, type HeroModelId } from "@/content/hero";
import { renderHeroModel } from "@/features/hero/models";

// Markup of a hero model (the inner markup of its <svg>, from render.ts), prerendered at build
// time. The hero inlines only the first model of the loop and fetches the others after it
// hydrates: the three inline weighed ~80 KB gzip in the HTML (each one goes twice, in the HTML
// and in the RSC payload) and pushed the LCP of the slogan past 2.5 s on a slow mobile (T3.1).
export function generateStaticParams() {
  return heroModelIds.map((id) => ({ id }));
}

const isHeroModelId = (id: string): id is HeroModelId => (heroModelIds as readonly string[]).includes(id);

export async function GET(_request: Request, { params }: RouteContext<"/api/hero-models/[id]">) {
  const { id } = await params;
  if (!isHeroModelId(id)) return new Response("Not found", { status: 404 });
  return new Response(renderHeroModel(id).markup, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
