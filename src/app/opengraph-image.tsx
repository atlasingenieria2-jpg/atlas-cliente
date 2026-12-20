import { ImageResponse } from "next/og";
import { heroModelData } from "@/content/hero";
import { site } from "@/content/site";
import { ogColors } from "@/features/seo/og/color";
import { ogSize, siteImage, siteImageModel as model } from "@/features/seo/metadata";
import { ogFontFamily, ogFonts, ogLogo } from "@/features/seo/og/assets";
import { heroModelImage } from "@/features/seo/og/modelImage";

// Preview of the site when shared (T6.1), and of every page without its own image. Like the hero:
// on paper, the logo and the slogan on the left, the bridge model (the first of the loop and the
// featured project) with its data line on the right. Red only in the logo's triangle.
// The pages that set their own Open Graph point here with siteImage (metadata.ts)
export const alt = siteImage.alt;
export const size = ogSize;
export const contentType = siteImage.type;

const PAD = 64;
const LOGO_HEIGHT = 112;
const MODEL_WIDTH = 600;

export default function Image() {
  const image = heroModelImage(model.id);
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: ogColors.paper, color: ogColors.ink }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 480,
          padding: `${PAD}px 0 ${PAD}px ${PAD}px`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse markup, not the page */}
        <img src={ogLogo.src} alt="" width={Math.round(LOGO_HEIGHT * ogLogo.ratio)} height={LOGO_HEIGHT} />
        <div
          style={{
            fontFamily: ogFontFamily.display,
            fontSize: 46,
            lineHeight: 1.08,
            letterSpacing: -1.4,
          }}
        >
          {site.slogan}
        </div>
        <div style={{ fontFamily: ogFontFamily.mono, fontSize: 20, color: ogColors.muted }}>{site.domain}</div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          flexGrow: 1,
          padding: `${PAD}px ${PAD}px ${PAD}px 0`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse markup, not the page */}
        <img src={image.src} alt="" width={MODEL_WIDTH} height={Math.round((MODEL_WIDTH * image.height) / image.width)} />
        <div style={{ marginTop: 28, fontFamily: ogFontFamily.mono, fontSize: 20, color: ogColors.muted }}>
          {heroModelData(model).join(" · ")}
        </div>
      </div>
    </div>,
    { ...size, fonts: ogFonts },
  );
}
