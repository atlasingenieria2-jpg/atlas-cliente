import { officeMapIds, type OfficeMapId } from "@/assets/maps/officeMaps";
import { renderOfficeMapMarkup } from "@/features/offices/officeMapMarkup";

// Markup of an office map (the inner markup of its <svg>), prerendered at build time. The
// "Sedes" section fetches it when it nears the viewport (OfficeMapLayers, T6.4), as the hero
// does with its models (/api/hero-models/[id])
export function generateStaticParams() {
  return officeMapIds.map((id) => ({ id }));
}

const isOfficeMapId = (id: string): id is OfficeMapId => (officeMapIds as readonly string[]).includes(id);

export async function GET(_request: Request, { params }: RouteContext<"/api/office-maps/[id]">) {
  const { id } = await params;
  if (!isOfficeMapId(id)) return new Response("Not found", { status: 404 });
  return new Response(renderOfficeMapMarkup(id), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
