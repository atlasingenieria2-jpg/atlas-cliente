// Downloads the static TTF instances the Open Graph images use (T6.1) to src/assets/fonts/.
// ImageResponse (Satori) reads ttf, otf or woff, never woff2, and only the default instance of a
// variable font, so the site's next/font files do not work there. Google Fonts serves static TTF
// instances to a client without a modern User-Agent (Node's fetch sends none it recognizes).
// Archivo only comes in named widths: 125 ("expanded") is the closest to the site's display at
// 120. Run rarely (pnpm og:fonts); the files are committed with their license (OFL.txt).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT_DIR = "src/assets/fonts";

/** File name → Google Fonts css2 family spec. One static instance each */
const FONTS = {
  "archivo-expanded-500.ttf": "Archivo:wdth,wght@125,500",
  "jetbrains-mono-400.ttf": "JetBrains+Mono:wght@400",
};

mkdirSync(OUT_DIR, { recursive: true });

for (const [file, family] of Object.entries(FONTS)) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}`, {
    headers: { "User-Agent": "atlas-og-fonts" },
  }).then((response) => {
    if (!response.ok) throw new Error(`${family}: CSS request failed (${response.status})`);
    return response.text();
  });
  const urls = [...css.matchAll(/src: url\((https:[^)]+\.ttf)\) format\('truetype'\)/g)].map((match) => match[1]);
  if (urls.length !== 1) throw new Error(`${family}: expected one TTF in the CSS, found ${urls.length}`);
  const font = await fetch(urls[0]).then((response) => {
    if (!response.ok) throw new Error(`${family}: font request failed (${response.status})`);
    return response.arrayBuffer();
  });
  writeFileSync(path.join(OUT_DIR, file), Buffer.from(font));
  console.log(`${file}  ${(font.byteLength / 1024).toFixed(0)} KB`);
}
