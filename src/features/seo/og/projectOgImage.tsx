// Preview image of a project (T6.1), served by src/app/og/proyectos/[slug]/route.ts.
// The photo on top (cropped to the band, never enlarged), and the text under it, never over it
// (atlas-design): kind, title, place and key figure, and the logo. Red only in the logo's triangle.
import "server-only";
import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import path from "node:path";
import sharp from "sharp";
import { projectCategoryLabels, type Project } from "@/content/projectSchema";
import { getProject } from "@/content/projects";
import { formatMetric } from "@/lib/format";
import { ogSize } from "../metadata";
import { ogFontFamily, ogFonts, ogLogo } from "./assets";
import { ogColors } from "./color";

const PAD = 56;
const PHOTO = { width: ogSize.width, height: 400 };
const LOGO_HEIGHT = 96;

/** The image as JPEG bytes: as a PNG the photo weighs ~1 MB, and WhatsApp drops heavy previews;
 *  LinkedIn and some scrapers refuse the WebP cover. Cached ("use cache", "max": the covers only
 *  change with a deploy): with Cache Components the awaits of sharp and ImageResponse would
 *  otherwise make the route dynamic instead of prerendered */
export async function renderProjectOgImage(slug: Project["slug"]): Promise<Uint8Array | null> {
  "use cache";
  cacheLife("max");
  const project = getProject(slug);
  if (!project) return null;

  // From src/assets (the static import only gives its URL), re-encoded because resvg cannot
  // decode WebP
  const cover = await sharp(path.join(process.cwd(), "src/assets/projects", project.slug, "cover.webp"))
    .resize({ ...PHOTO, fit: "cover", position: "centre", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();
  // The site joins a figure and its unit with U+202F ("20 m³", withUnit), which neither OG font
  // has: Satori would fetch a fallback font from Google at build (or draw a box). U+00A0 doesn't
  // break the line either and is in both fonts (T6.4)
  const ogText = (text: string) => text.replaceAll("\u202F", "\u00A0");
  const title = ogText(project.title);
  const facts = ogText([project.location, project.metric && formatMetric(project.metric)].filter(Boolean).join(" · "));

  const png = await new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: ogColors.paper, color: ogColors.ink }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse markup, not the page */}
      <img
        src={`data:image/jpeg;base64,${cover.toString("base64")}`}
        alt=""
        width={PHOTO.width}
        height={PHOTO.height}
        style={{ objectFit: "cover" }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexGrow: 1, padding: `0 ${PAD}px`, gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 880 }}>
          <div style={{ fontFamily: ogFontFamily.mono, fontSize: 16, letterSpacing: 1, textTransform: "uppercase", color: ogColors.muted }}>
            {projectCategoryLabels[project.category]}
          </div>
          <div style={{ fontFamily: ogFontFamily.display, fontSize: 42, lineHeight: 1.08, letterSpacing: -1, lineClamp: 2 }}>
            {title}
          </div>
          <div style={{ fontFamily: ogFontFamily.mono, fontSize: 20, color: ogColors.muted }}>{facts}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse markup, not the page */}
        <img src={ogLogo.src} alt="" width={Math.round(LOGO_HEIGHT * ogLogo.ratio)} height={LOGO_HEIGHT} />
      </div>
    </div>,
    { ...ogSize, fonts: ogFonts },
  ).arrayBuffer();
  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Uint8Array(jpeg);
}
