import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Annotation } from "@/components/Annotation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Logo } from "@/components/Logo";
import { Metric } from "@/components/Metric";
import { PortfolioButton } from "@/components/PortfolioButton";
import { SectionHeading } from "@/components/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { heroModelData, heroModels } from "@/content/hero";
import { projectCategories, projectCategoryLabels } from "@/content/projectSchema";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { site, standards } from "@/content/site";
import { stats } from "@/content/stats";
import { env } from "@/data/env/server";
import { Clients } from "@/features/clients/components/Clients";
import { StructureModel } from "@/features/hero/components/StructureModel";
import { FeaturedProjects } from "@/features/projects/components/FeaturedProjects";
import { Services } from "@/features/services/components/Services";
import { Stats } from "@/features/stats/components/Stats";
import { formatMetric, withUnit } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DimensionLineDemo } from "./DimensionLineDemo";

// Development only (T2.2, T2.3): the design system of the atlas-design skill (tokens, type roles,
// grid, base and brand components) and, below, the specimen approved in T2.1 (formerly
// /dev/direction) rebuilt on the system. Everything uses semantic tokens and the type-*,
// container-page and grid-page utilities of globals.css.
export const metadata: Metadata = { title: "Sistema de diseño", robots: { index: false } };

const devPages = [
  ["/dev/brand", "Logo y paleta (T1.3)"],
  ["/dev/hero-models", "Modelos del hero (T1.2)"],
  ["/dev/clients", "Logos de clientes (T1.4)"],
  ["/dev/office-maps", "Mapas de las sedes (T1.5)"],
  ["/dev/sentry", "Errores de prueba para Sentry (T6.2)"],
] as const;

// Semantic tokens with their value and contrast (from pnpm brand:contrast, on paper unless noted)
const colorTokens = [
  ["background", "blanco", "hoja (paper), card, popover", null, "bg-background"],
  ["foreground", "neutral-950", "texto, iconos, líneas fuertes", "19,7:1", "bg-foreground"],
  ["muted", "neutral-50", "superficie paper-alt", null, "bg-muted"],
  ["muted-foreground", "neutral-600", "texto secundario y etiquetas", "7,4:1 · 7,1:1 en paper-alt", "bg-muted-foreground"],
  ["border", "neutral-200", "hairlines y divisores (decorativo)", null, "bg-border"],
  ["input", "neutral-500", "borde de los campos", "5,3:1 (≥ 3)", "bg-input"],
  ["primary", "brand-red", "un CTA por pantalla; texto blanco", "4,85:1", "bg-primary"],
  ["primary-hover", "brand-red-strong", "hover y pressed del CTA", "6,7:1", "bg-primary-hover"],
  ["secondary", "neutral-100", "Badge y rellenos neutros", null, "bg-secondary"],
  ["ring", "neutral-950", "foco: 2 px con 2 px de separación", "19,7:1", "bg-ring"],
  ["destructive", "brand-red-strong", "errores de formulario, con texto", "6,7:1", "bg-destructive"],
] as const;

/** The same composition on each surface: the tokens invert, the components do not change */
function SurfaceSample({ name, token, surface }: { name: string; token: string; surface: "paper" | "paper-alt" | "ink" }) {
  return (
    <div
      data-surface={surface === "ink" ? "ink" : undefined}
      className={cn(
        "flex flex-col gap-5 p-6 xl:p-8",
        surface === "paper" && "bg-background",
        surface === "paper-alt" && "bg-muted",
      )}
    >
      <div className="flex items-baseline justify-between gap-4 hairline-b pb-3">
        <p className="type-label text-muted-foreground">{name}</p>
        <p className="type-mono text-muted-foreground">{token}</p>
      </div>
      <p className="type-h3">Proyectos destacados</p>
      <p className="type-body text-muted-foreground">{site.tagline}.</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {/* No red here: the red CTA is one per screen (see Componentes) */}
        <Button variant="outline">Portafolio (PDF)</Button>
        <Button variant="link">Ver todos los proyectos</Button>
      </div>
    </div>
  );
}

export default function DesignPage() {
  if (env.NODE_ENV === "production") notFound();

  const bridgeModel = heroModels.find((model) => model.id === "bridge");
  const bridge = projects.find((project) => project.slug === "puente-arco-atirantado-san-jose-de-ure");
  if (!bridgeModel || !bridge?.metric) throw new Error("Specimen content missing");
  // A dimension measures a length: Annotation takes only metrics in meters
  const bridgeSpan = bridge.metric.unit === "m" ? { ...bridge.metric, unit: "m" as const } : null;
  const areaMetric = projects.find((project) => project.metric && project.metric.unit !== "m")?.metric;
  const standard = (
    <>
      <span className="text-foreground">{bridgeModel.standard}</span> · {standards[bridgeModel.standard]}
    </>
  );

  const typeRoles = [
    ["h1", "Archivo 120 % · 500 · 38 → 72 px", "type-h1", "Criterio"],
    ["h2", "Archivo 110 → 120 % · 500 · 30 → 48 px", "type-h2", "Proyectos destacados"],
    ["h3", "Archivo 100 % · 500 · 20 → 24 px", "type-h3", bridge.shortTitle],
    ["lead", "Archivo 100 % · 400 · 18 → 20 px", "type-lead", site.tagline],
    ["body", "Archivo 100 % · 400 · 16 → 17 px", "type-body", services[1].description],
    ["figure", "Archivo 120 % · 500 · 24 → 48 px (menos bajo 360) · tabular", "type-figure", "+850.000"],
    ["small", "Archivo 100 % · 400 · 14 px", "type-small", "© OpenStreetMap · Política de datos"],
    ["mono", "JetBrains Mono · 13 px · datos con unidades", "type-mono", heroModelData(bridgeModel).join(" · ")],
    ["label", "JetBrains Mono · 12 px · mayúsculas, sin unidades", "type-label", "Área construida · NSR-10"],
  ] as const;

  return (
    <>
      <main>
        <header className="hairline-b bg-muted">
          <div className="container-page flex flex-col gap-6 py-10 xl:py-14">
            <p className="type-label text-muted-foreground">atlas-design · T2.2 · T2.3 · solo en desarrollo</p>
            <h1 className="type-h2">Sistema de diseño</h1>
            <nav aria-label="Secciones" className="flex flex-wrap gap-x-6 gap-y-1">
              {[
                ["#color", "Color"],
                ["#tipografia", "Tipografía"],
                ["#reticula", "Retícula"],
                ["#componentes", "Componentes"],
                ["#marca", "Marca"],
                ["#muestra", "Muestra"],
              ].map(([href, text]) => (
                <Button key={href} variant="link" asChild>
                  <a href={href}>{text}</a>
                </Button>
              ))}
            </nav>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 hairline-t pt-4">
              {devPages.map(([href, text]) => (
                <li key={href}>
                  <Button variant="link" size="sm" asChild>
                    <Link href={href}>{text}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Color: semantic tokens, the three surfaces and the analysis color scale */}
        <section aria-labelledby="color" className="container-page section-y">
          <SectionHeading id="color" label="Color" title="Tokens semánticos y superficies" />
          <ul className="grid gap-x-6 md:grid-cols-2">
            {colorTokens.map(([token, value, use, contrast, swatch]) => (
              <li key={token} className="flex items-center gap-4 hairline-t py-3">
                <span className={cn("size-10 shrink-0 border border-border", swatch)} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="type-mono">
                    {token} <span className="text-muted-foreground">= {value}</span>
                  </p>
                  <p className="type-small text-muted-foreground">
                    {use}
                    {contrast ? ` · ${contrast}` : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-12 grid gap-px border border-border bg-border xl:grid-cols-3">
            <SurfaceSample name="paper" token="bg-background" surface="paper" />
            <SurfaceSample name="paper-alt" token="bg-muted" surface="paper-alt" />
            <SurfaceSample name="ink" token='data-surface="ink"' surface="ink" />
          </div>
          <div className="mt-12 flex flex-col gap-3">
            <div
              className="h-2"
              style={{
                background:
                  "linear-gradient(to right, var(--field-blue), var(--field-cyan), var(--field-green), var(--field-yellow), var(--field-red))",
              }}
            />
            <p className="type-small max-w-[60ch] text-muted-foreground">
              Mapa de colores del análisis: solo en los modelos del hero y en las imágenes de análisis. Nunca en fondos,
              bordes, iconos, botones ni texto.
            </p>
          </div>
        </section>

        {/* Type roles */}
        <section aria-labelledby="tipografia" className="section-y hairline-t">
          <div className="container-page">
            <SectionHeading id="tipografia" label="Tipografía" title="Archivo y JetBrains Mono" />
            <ul className="flex flex-col">
              {typeRoles.map(([role, spec, className, sample]) => (
                <li key={role} className="grid gap-x-6 gap-y-2 hairline-t py-5 xl:grid-cols-12">
                  <div className="flex flex-col gap-1 xl:col-span-4">
                    <p className="type-mono">type-{role}</p>
                    <p className="type-small text-muted-foreground">{spec}</p>
                  </div>
                  <p className={cn(className, "min-w-0 xl:col-span-8")}>{sample}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 type-small max-w-[60ch] text-muted-foreground">
              Unidades con espacio fino sin corte y en minúscula ({withUnit("80", "m")}, {withUnit("680", "m³")},{" "}
              {withUnit("5.800", "m²")}); miles con punto. Títulos con <code className="type-mono whitespace-nowrap">text-wrap: balance</code>,
              párrafos con <code className="type-mono whitespace-nowrap">pretty</code>, líneas de 60 ch como máximo.
            </p>
          </div>
        </section>

        {/* Grid: 4 / 8 / 12 columns with the page margins */}
        <section aria-labelledby="reticula" className="section-y hairline-t">
          <div className="container-page">
            <SectionHeading id="reticula" label="Retícula" title="4, 8 y 12 columnas" />
            <p className="type-body mb-8 max-w-[60ch] text-muted-foreground">
              <code className="type-mono whitespace-nowrap text-foreground">container-page</code> fija los márgenes (20, 40 y 64 px) y el
              ancho de 1280 px; <code className="type-mono whitespace-nowrap text-foreground">grid-page</code>, las columnas y el medianil
              (16 y 24 px). <code className="type-mono whitespace-nowrap text-foreground">section-y</code> da el ritmo vertical: 64 px en
              móvil y 112 px en desktop.
            </p>
            <div aria-hidden className="grid-page">
              {Array.from({ length: 12 }, (_, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex h-24 items-end bg-secondary p-2",
                    index >= 4 && "max-md:hidden",
                    index >= 8 && "max-xl:hidden",
                  )}
                >
                  <span className="type-label text-muted-foreground">{index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Base components: buttons, badges and the form fields of the contact section (on paper-alt) */}
        <section aria-labelledby="componentes" className="section-y hairline-t">
          <div className="container-page">
            <SectionHeading id="componentes" label="Componentes" title="Botones y formulario" />
            <div className="grid gap-12 xl:grid-cols-12">
              <div className="flex flex-col gap-8 xl:col-span-5">
                <div className="flex flex-col gap-3">
                  <p className="type-label text-muted-foreground">Button</p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Button>Ver proyectos</Button>
                    <PortfolioButton />
                    <Button variant="link" asChild>
                      <a href="#muestra">Ver todos los proyectos</a>
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Button variant="secondary">Secundario</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button size="sm" variant="outline">
                      Pequeño · 44 px
                    </Button>
                    <Button disabled>Deshabilitado</Button>
                  </div>
                  <p className="type-small text-muted-foreground">
                    default (rojo) para el único CTA de la pantalla; outline para el portafolio; link con 44 px de área.
                    secondary y ghost no son botones de sección: solo controles internos (p. ej. el menú móvil). Foco con
                    Tab: anillo de 2 px.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <p className="type-label text-muted-foreground">Badge</p>
                  <div className="flex flex-wrap gap-2">
                    {projectCategories.slice(0, 4).map((category) => (
                      <Badge key={category}>{projectCategoryLabels[category]}</Badge>
                    ))}
                    <Badge variant="outline">{projectCategoryLabels["public-space"]}</Badge>
                  </div>
                </div>
              </div>

              {/* Not a real form (T5.1): no submit, the error state is static */}
              <div className="bg-muted p-6 md:p-8 xl:col-span-7">
                <FieldGroup>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="design-name">Nombre</FieldLabel>
                      <Input id="design-name" name="name" autoComplete="name" />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="design-company">
                        Empresa <span className="font-normal text-muted-foreground">(opcional)</span>
                      </FieldLabel>
                      <Input id="design-company" name="company" autoComplete="organization" />
                    </Field>
                  </div>
                  <Field data-invalid>
                    <FieldLabel htmlFor="design-email">Correo</FieldLabel>
                    <Input
                      id="design-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      defaultValue="proyectos@"
                      aria-invalid
                      aria-describedby="design-email-error"
                    />
                    <FieldError id="design-email-error">Escribe un correo válido, por ejemplo nombre@empresa.co.</FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="design-type">Tipo de proyecto</FieldLabel>
                    <NativeSelect id="design-type" name="projectType" defaultValue="">
                      <NativeSelectOption value="" disabled>
                        Selecciona una opción
                      </NativeSelectOption>
                      {projectCategories.map((category) => (
                        <NativeSelectOption key={category} value={category}>
                          {projectCategoryLabels[category]}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="design-message">Mensaje</FieldLabel>
                    <Textarea id="design-message" name="message" />
                    <FieldDescription>Cuéntanos el tipo de estructura, la ubicación y en qué etapa está.</FieldDescription>
                  </Field>
                  <Field data-disabled>
                    <FieldLabel htmlFor="design-disabled">Campo deshabilitado</FieldLabel>
                    <Input id="design-disabled" disabled defaultValue="No editable" />
                  </Field>
                  <Field orientation="horizontal" className="items-start">
                    <Checkbox id="design-consent" name="consent" />
                    <FieldLabel htmlFor="design-consent" className="font-normal">
                      Autorizo el tratamiento de mis datos según la política de datos.
                    </FieldLabel>
                  </Field>
                  <Button type="button" className="self-start">
                    Enviar mensaje
                  </Button>
                </FieldGroup>
              </div>
            </div>
          </div>
        </section>

        {/* Brand components (T2.3): src/components, Server Components except the demo toggle */}
        <section aria-labelledby="marca" className="section-y hairline-t">
          <div className="container-page">
            <SectionHeading
              id="marca"
              label="Marca"
              title="Componentes de marca"
              lead="Logo, cota, cifra, encabezado de sección y portafolio, listos para el layout y la home."
            />
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 xl:grid-cols-12">
              {/* Logo: color on paper, light one-color on ink */}
              <div className="flex flex-col gap-4 xl:col-span-7">
                <p className="type-label text-muted-foreground">Logo</p>
                <div className="flex flex-wrap items-end gap-x-10 gap-y-6 border border-border p-6">
                  <Logo variant="stacked" title={site.name} className="h-24 w-auto" />
                  <Logo variant="symbol" className="h-12 w-auto" />
                  <div className="flex min-w-0 flex-col gap-4">
                    {/* 24, 32 and 40 px */}
                    {["h-6", "h-8", "h-10"].map((height) => (
                      <Logo key={height} variant="horizontalShort" className={cn(height, "w-auto max-w-full")} />
                    ))}
                  </div>
                </div>
                <div data-surface="ink" className="flex flex-wrap items-center gap-x-10 gap-y-4 p-6">
                  <Logo variant="horizontalShort" tone="mono" className="h-8 w-auto max-w-full" />
                  <Logo variant="symbol" tone="mono" className="h-10 w-auto" />
                </div>
                <p className="type-small max-w-[60ch] text-muted-foreground">
                  <code className="type-mono">stacked</code> (por defecto) en el header, el footer y el correo: el cliente lo
                  exige (D13). Su subtítulo se lee desde ~110 px de alto. Los horizontales quedan como referencia.{" "}
                  <code className="type-mono">tone=&quot;mono&quot;</code> toma{" "}
                  <code className="type-mono">currentColor</code>, para la versión clara en ink. Sin{" "}
                  <code className="type-mono">title</code> es decorativo.
                </p>
              </div>

              {/* Dimension lines: Annotation (HTML) and DimensionLine (inside an SVG) */}
              <div className="flex flex-col gap-4 xl:col-span-5">
                <p className="type-label text-muted-foreground">Cota · Annotation</p>
                {bridgeSpan ? <Annotation metric={bridgeSpan} className="w-full max-w-sm" /> : null}
                <p className="type-small max-w-[60ch] text-muted-foreground">
                  Solo longitudes, y solo donde el ancho de la caja es lo que mide: aquí el ancho es ilustrativo. Se dibuja
                  al entrar en pantalla (scroll-driven, solo CSS). Un área o un volumen va como línea de datos:{" "}
                  {areaMetric ? (
                    <span className="type-mono whitespace-nowrap text-foreground">{formatMetric(areaMetric)}</span>
                  ) : (
                    "Área diseñada"
                  )}
                  .
                </p>
                <p className="type-label mt-8 hairline-t pt-6 text-muted-foreground">Cota en un SVG · DimensionLine</p>
                <DimensionLineDemo />
                <p className="type-small max-w-[60ch] text-muted-foreground">
                  Se dibuja cuando el host cambia <code className="type-mono">drawn</code> y se borra en orden inverso. Con{" "}
                  <code className="type-mono">prefers-reduced-motion</code>, o sin soporte, las dos cotas quedan estáticas y
                  completas.
                </p>
              </div>

              {/* Metric, SectionHeading and PortfolioButton */}
              <div className="flex flex-col gap-4 xl:col-span-7">
                <p className="type-label text-muted-foreground">Cifra · Metric</p>
                <dl className="grid grid-cols-2 hairline-t hairline-b">
                  <Metric {...stats[0]} className="py-6 pr-3" />
                  <Metric {...stats[3]} className="border-l py-6 pl-4 md:pl-8" />
                </dl>
                <p className="type-small max-w-[60ch] text-muted-foreground">
                  Valor con <code className="type-mono">tabular-nums</code> y miles con punto, unidad a media altura tras un
                  espacio fino. Con <code className="type-mono">countUp</code>, cuenta una vez al entrar en pantalla (banda de la home).
                </p>
              </div>
              <div className="flex flex-col gap-4 xl:col-span-5">
                <p className="type-label text-muted-foreground">Portafolio · PortfolioButton</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <PortfolioButton />
                  <PortfolioButton variant="link" />
                </div>
                <p className="type-small max-w-[60ch] text-muted-foreground">
                  Abre <code className="type-mono">{site.portfolioPdf}</code> en otra pestaña, con{" "}
                  <code className="type-mono">rel=&quot;noopener&quot;</code> y el aviso para lectores de pantalla. SectionHeading:
                  el encabezado de esta sección, con entradilla.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Specimen of T2.1 on the system. The hero title is a p: the page has its own h1 */}
        <div id="muestra" className="hairline-t">
          <p className="type-label hairline-b bg-muted px-5 py-3 text-center text-muted-foreground">
            Muestra de la dirección (T2.1) sobre el sistema · no es la home
          </p>

          {/* Hero, light like the cover. Static here: the loop is T3.1 */}
          <section aria-label="Portada" className="container-page pt-8 pb-12 xl:py-20">
            <div className="grid-page items-center gap-y-8 xl:items-end">
              <div className="col-span-4 flex flex-col gap-5 md:col-span-6 xl:col-span-5 xl:gap-6">
                <p className="type-h1">{site.slogan}</p>
                <p className="type-lead max-w-[34ch] text-muted-foreground">{site.tagline}</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                  <Button asChild>
                    <a href="#proyectos">Ver proyectos</a>
                  </Button>
                  {/* Mobile: the portfolio as a text link, so the model shows above the fold */}
                  <PortfolioButton variant="link" className="md:hidden" />
                  <PortfolioButton className="max-md:hidden" />
                </div>
                {/* Desktop: the standard at the foot of the text column, on the same baseline as the model's data */}
                <p className="type-label mt-12 hairline-t pt-4 text-muted-foreground max-xl:hidden">{standard}</p>
              </div>
              <figure className="col-span-4 flex flex-col gap-3 md:col-span-8 xl:col-span-7">
                <StructureModel id="bridge" label={bridgeModel.label} className="w-full" />
                {/* A data line, not a dimension line: a real dimension is drawn in the SVG along the deck,
                    between the supports, with the projected points (T3.1) */}
                <figcaption className="flex flex-wrap justify-between gap-x-6 gap-y-1 hairline-t pt-4">
                  <span className="type-mono">
                    {/* Each fact stays whole: a line breaks between facts, never inside one */}
                    {heroModelData(bridgeModel).map((fact, index) => (
                      <Fragment key={fact}>
                        {index ? " · " : null}
                        <span className="whitespace-nowrap">{fact}</span>
                      </Fragment>
                    ))}
                  </span>
                  <span className="type-label text-muted-foreground xl:hidden">{standard}</span>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* Figures: the band of the home itself (T3.2), so the sample never drifts from it */}
          <Stats />

          {/* Projects: the section of the home itself (T3.4), so the sample never drifts from it */}
          <FeaturedProjects />

          {/* Services: the section of the home itself (T3.3), so the sample never drifts from it */}
          <Services />

          {/* Clients: the section of the home itself (T3.5), so the sample never drifts from it */}
          <Clients />
        </div>
      </main>
      {/* Footer on ink (T2.4): the site footer itself, after main so it stays a contentinfo landmark;
          the tokens invert inside data-surface="ink" */}
      <SiteFooter />
    </>
  );
}
