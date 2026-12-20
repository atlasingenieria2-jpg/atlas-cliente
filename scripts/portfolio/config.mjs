// Settings for `pnpm portfolio:extract` (T1.1).
// One entry per project page of the portfolio, in PDF order (D4): `slug` names the asset
// folder and the route `/proyectos/[slug]`, so it is fixed here instead of derived from the
// title. `category` is editorial: it does not appear in the PDF.

export const PDF_PATH = "references/proyectos/portafolio-atlas.pdf";
export const PUBLIC_PDF_PATH = "public/portafolio-atlas.pdf";
export const ASSETS_DIR = "src/assets/projects";
export const CONTENT_PATH = "src/content/projects.ts";
export const CACHE_DIR = "scripts/portfolio/.cache";

// Images whose shorter side is under this many pixels are icons or fragments: the metric
// icons measure 157×94, 259×94 and 140×47 px; the smallest real image (a tank part) is 197×153
export const MIN_IMAGE_SIDE = 120;

// WebP quality. next/image encodes these files again, so the intermediate must not blur the
// thin lines of the analysis models: q 95 looks the same as lossless at a third of the weight
// (the embedded images are already JPEG, lossless only kept their noise)
export const COVER_QUALITY = 90;
export const ANALYSIS_QUALITY = 95;

// Analysis renders that come on a black ground in the PDF: ground.mjs turns it white (T3.4,
// atlas-design: the analyses are always on white). Key: `${slug}/${role}`
export const BLACK_GROUND = new Set(["puente-arco-atirantado-san-jose-de-ure/analysis-1"]);

// Analysis renders with an off-white band inside a white ground (the border is already white, so
// liftWhitePoint leaves them as they are): ground.mjs turns the band white (T6.4). Key: `${slug}/${role}`
export const OFF_WHITE_BAND = new Set(["box-culvert-triple-carepa/analysis-1"]);

/** @type {{ page: number; slug: string; category: string }[]} */
export const PAGES = [
  { page: 2, slug: "puente-arco-atirantado-san-jose-de-ure", category: "bridge" },
  { page: 3, slug: "coliseo-alto-rendimiento-apartado", category: "sports" },
  { page: 4, slug: "biblioteca-universidad-de-cordoba", category: "building" },
  { page: 5, slug: "tanque-intze-sicarare", category: "tank" },
  { page: 6, slug: "ministerio-avivamiento-canap", category: "building" },
  { page: 7, slug: "palacio-municipal-los-cordobas", category: "building" },
  { page: 8, slug: "estadio-softball-planeta-rica", category: "sports" },
  { page: 9, slug: "edificio-deluxe-tower", category: "building" },
  { page: 10, slug: "puente-concreto-reforzado-carepa", category: "bridge" },
  { page: 11, slug: "hotel-trinidad", category: "building" },
  { page: 12, slug: "polideportivo-necocli", category: "sports" },
  { page: 13, slug: "piscina-semiolimpica-planeta-rica", category: "sports" },
  { page: 14, slug: "balcones-de-granada", category: "building" },
  { page: 15, slug: "tiendas-ara-monteria", category: "commercial-industrial" },
  { page: 16, slug: "ladrillera-los-cerros", category: "commercial-industrial" },
  { page: 17, slug: "estadio-chigorodo", category: "sports" },
  { page: 18, slug: "parque-carepa", category: "public-space" },
  { page: 19, slug: "tanque-elevado-sampues", category: "tank" },
  { page: 20, slug: "hotel-santiago-de-tolu", category: "building" },
  { page: 21, slug: "box-culvert-triple-carepa", category: "hydraulic" },
  { page: 22, slug: "torres-5-niveles-santuario", category: "building" },
  { page: 23, slug: "centro-interactivo-urra", category: "building" },
];
