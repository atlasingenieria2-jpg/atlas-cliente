import "@/lib/zodJitless"; // first: the contact form's schema imports this module (CSP, T6.4)
import type { StaticImageData } from "next/image";
import { z } from "zod";

// Schema of the portfolio projects (src/content/projects.ts). The data is parsed when
// the module loads, so a malformed project breaks `pnpm build` instead of a page.

export const projectCategories = [
  "bridge",
  "building",
  "sports",
  "tank",
  "hydraulic",
  "commercial-industrial",
  "public-space",
] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  bridge: "Puente",
  building: "Edificación",
  sports: "Escenario deportivo",
  tank: "Tanque",
  hydraulic: "Obra hidráulica",
  "commercial-industrial": "Comercial e industrial",
  "public-space": "Espacio público",
};

// Static import of a file in src/assets: next/image reads its size and blur placeholder
export const staticImageSchema = z.custom<StaticImageData>(
  (value) => typeof value === "object" && value !== null && "src" in value && "width" in value,
  "Expected a static image import",
);

const imageSchema = z.object({
  src: staticImageSchema,
  alt: z.string().trim().min(10),
});

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase words joined by hyphens"),
  order: z.int().positive(),
  title: z.string().trim().min(1),
  // Title for the card; the full title goes on the detail page (D10)
  shortTitle: z.string().trim().min(1).max(40),
  location: z.string().trim().min(1),
  client: z.string().trim().min(1),
  category: z.enum(projectCategories),
  // Key figure of the PDF: designed area, length, volume or capacity
  metric: z
    .object({ label: z.string().min(1), value: z.number().positive(), unit: z.string().min(1) })
    .optional(),
  // One string per paragraph
  summary: z.array(z.string().trim().min(1)).min(1),
  // "Por destacar" or "Criterio de diseño estructural" in the PDF
  highlight: z.object({ label: z.string().min(1), text: z.string().trim().min(1) }).optional(),
  images: z.object({
    cover: imageSchema,
    // Analysis model, then its results with the color map
    analysis: z.tuple([imageSchema, imageSchema]),
    extra: z.array(imageSchema).min(1).optional(),
  }),
});

export const projectsSchema = z.array(projectSchema).check((ctx) => {
  for (const key of ["slug", "order"] as const) {
    const values = ctx.value.map((project) => project[key]);
    const repeated = values.filter((value, index) => values.indexOf(value) !== index);
    if (repeated.length) {
      ctx.issues.push({ code: "custom", message: `Repeated ${key}: ${repeated.join(", ")}`, input: ctx.value });
    }
  }
});

export type ProjectInput = z.input<typeof projectSchema>;
export type Project = z.output<typeof projectSchema>;
