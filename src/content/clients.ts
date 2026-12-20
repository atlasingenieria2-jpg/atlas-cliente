// Clients shown in "Nuestros clientes" (D6, T1.4; section in T3.5). Ten clients, confirmed by
// the client on 2026-12-16 with permission to show their logos, in the order of their note
// (references/clientes). Each logo comes from the client's own site or brand manual (never a
// third-party logo site), or from the client itself for the three with no web presence
// (2026-12-19), and is processed by pnpm clients:build. Governments use their institutional
// logo, without the slogan of the current administration (Ley 2345 de 2023).
// On 2026-12-20 the client delivered 16 more logos (WhatsApp JPGs) and took Ingelabcon off the
// list; two more alcaldías (Arboletes, Necoclí) came the same afternoon: 27 clients. Their "Cundinamarca" logo is the Gobernación de Cundinamarca, already here
// with its official vector logo, so it isn't a new client.
// `logo: null` = typographic placeholder (none today).
import type { StaticImageData } from "next/image";
import { z } from "zod";
import { clientLogoMetrics } from "@/assets/clients/metrics";
import aguasDeCartagena from "@/assets/clients/aguas-de-cartagena.png";
import alcaldiaDeApartado from "@/assets/clients/alcaldia-de-apartado.png";
import alcaldiaDeArboletes from "@/assets/clients/alcaldia-de-arboletes.png";
import alcaldiaDeCarepa from "@/assets/clients/alcaldia-de-carepa.png";
import alcaldiaDeMonteria from "@/assets/clients/alcaldia-de-monteria.png";
import alcaldiaDeNecocli from "@/assets/clients/alcaldia-de-necocli.png";
import alcaldiaDePlanetaRica from "@/assets/clients/alcaldia-de-planeta-rica.png";
import alcaldiaDeSanJoseDeUre from "@/assets/clients/alcaldia-de-san-jose-de-ure.png";
import arquiciviles from "@/assets/clients/arquiciviles.png";
import arquitecturaYConcreto from "@/assets/clients/arquitectura-y-concreto.png";
import bohioConsultores from "@/assets/clients/bohio-consultores.png";
import confuturo from "@/assets/clients/confuturo.png";
import consInversiones from "@/assets/clients/cons-inversiones.png";
import construagro from "@/assets/clients/construagro.png";
import constructoraGilsenPerezBaena from "@/assets/clients/constructora-gilsen-perez-baena.png";
import gobernacionDeAntioquia from "@/assets/clients/gobernacion-de-antioquia.png";
import gobernacionDeCordoba from "@/assets/clients/gobernacion-de-cordoba.png";
import gobernacionDeCundinamarca from "@/assets/clients/gobernacion-de-cundinamarca.png";
import hernandezYAngulo from "@/assets/clients/hernandez-y-angulo.png";
import inversionesEbenezer from "@/assets/clients/inversiones-ebenezer.png";
import laSoberana from "@/assets/clients/la-soberana.png";
import mbGerenciaYConstrucciones from "@/assets/clients/mb-gerencia-y-construcciones.png";
import minervaFoods from "@/assets/clients/minerva-foods.png";
import tiendasAra from "@/assets/clients/tiendas-ara.png";
import tiendasD1 from "@/assets/clients/tiendas-d1.png";
import universidadDeCordoba from "@/assets/clients/universidad-de-cordoba.png";
import urra from "@/assets/clients/urra.png";
import { staticImageSchema } from "@/content/projectSchema";

const CLIENT_COUNT = 27;

const clientSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase words joined by hyphens"),
  /** Full name, with accents: the logo's alt text and the placeholder's text */
  name: z.string().trim().min(3),
  website: z.url().nullable(),
  logo: z
    .object({
      src: staticImageSchema,
      /** The file or document the original was taken from; null = delivered by the client */
      sourceUrl: z.url().nullable(),
      retrievedOn: z.iso.date(),
      note: z.string().trim().min(1).optional(),
    })
    .nullable(),
});

const clientsSchema = z.array(clientSchema).check((ctx) => {
  const clients = ctx.value;
  if (clients.length !== CLIENT_COUNT) {
    ctx.issues.push({ code: "custom", input: clients, message: `Expected ${CLIENT_COUNT} clients, got ${clients.length}` });
  }
  const ids = clients.map((client) => client.id);
  for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) {
    ctx.issues.push({ code: "custom", input: id, message: `Duplicate client id "${id}"` });
  }
  for (const client of clients) {
    if (client.logo && !clientLogoMetrics[client.id]) {
      ctx.issues.push({ code: "custom", input: client.id, message: `No metrics for "${client.id}": run pnpm clients:build` });
    }
  }
});

const RETRIEVED_ON = "2026-12-16";
const DELIVERED_ON = "2026-12-19";
const MORE_DELIVERED_ON = "2026-12-20";

const parsed = clientsSchema.parse([
  {
    id: "universidad-de-cordoba",
    name: "Universidad de Córdoba",
    website: "https://www.unicordoba.edu.co",
    logo: {
      src: universidadDeCordoba,
      sourceUrl: "https://unicordoba.edu.co/wp-content/uploads/2025/07/Escudo-unicordoba-2025-1.png",
      retrievedOn: RETRIEVED_ON,
    },
  },
  // No web presence: the client delivered these two logos (2026-12-19)
  {
    id: "inversiones-ebenezer",
    name: "Inversiones Ebenezer",
    website: null,
    logo: { src: inversionesEbenezer, sourceUrl: null, retrievedOn: DELIVERED_ON, note: "Entregado por el cliente (JPG de 150 × 150 px)" },
  },
  {
    id: "constructora-gilsen-perez-baena",
    name: "Constructora Gilsen Pérez Baena",
    website: null,
    logo: { src: constructoraGilsenPerezBaena, sourceUrl: null, retrievedOn: DELIVERED_ON, note: "Entregado por el cliente" },
  },
  {
    id: "gobernacion-de-antioquia",
    name: "Gobernación de Antioquia",
    website: "https://www.antioquia.gov.co",
    logo: {
      src: gobernacionDeAntioquia,
      sourceUrl:
        "https://www.antioquia.gov.co/images/PDF2/Comunicaciones/imagen-de-marca/2026/manual-de-identidad-visual-gobernacion-de-antioquia.pdf",
      retrievedOn: RETRIEVED_ON,
      note: "Manual de identidad visual 2026, página 15: versión sobre fondo blanco sin contenedor (vectorial)",
    },
  },
  {
    id: "gobernacion-de-cordoba",
    name: "Gobernación de Córdoba",
    website: "https://www.cordoba.gov.co",
    logo: {
      src: gobernacionDeCordoba,
      sourceUrl: "https://www.cordoba.gov.co/info/cordoba_se/media/bloque29.png",
      retrievedOn: RETRIEVED_ON,
      note: "Versión vertical: la horizontal del encabezado del sitio solo existe a 316 px de ancho",
    },
  },
  {
    id: "tiendas-ara",
    name: "Tiendas Ara",
    website: "https://aratiendas.com",
    logo: {
      src: tiendasAra,
      sourceUrl: "https://sitemedia.aratiendas.com/wp-content/uploads/2022/05/logo-ara.svg",
      retrievedOn: RETRIEVED_ON,
    },
  },
  {
    id: "tiendas-d1",
    name: "Tiendas D1",
    website: "https://www.d1.com.co",
    logo: {
      src: tiendasD1,
      sourceUrl: "https://www.d1.com.co/",
      retrievedOn: RETRIEVED_ON,
      note: "SVG del ícono bnd-logo del encabezado del sitio (versión roja estándar)",
    },
  },
  {
    id: "urra",
    name: "Hidroeléctrica Urrá",
    website: "https://www.urra.com.co",
    logo: {
      src: urra,
      sourceUrl: "https://multimedia.urra.com.co/2023/06/LOGO-URRA-A-COLOR-JPG-scaled-1.jpg",
      retrievedOn: RETRIEVED_ON,
      note: "El mismo logo del encabezado actual del sitio, que solo está a 300 px",
    },
  },
  {
    id: "gobernacion-de-cundinamarca",
    name: "Gobernación de Cundinamarca",
    website: "https://www.cundinamarca.gov.co",
    logo: {
      src: gobernacionDeCundinamarca,
      sourceUrl:
        "https://www.cundinamarca.gov.co/wcm/connect/c2af5c7d-ceab-44f1-8914-1ea9d02a9045/MANUAL+DE+MARCA+CUNDINAMARCA+-+PRELIMINAR+%281%29_compressed.pdf?MOD=AJPERES&CONVERT_TO=url",
      retrievedOn: RETRIEVED_ON,
      note: "Manual de marca (preliminar), página 4: aplicación en positivo, horizontal (vectorial); coincide con el encabezado del sitio",
    },
  },
  // Delivered by the client on 2026-12-20 (WhatsApp JPGs); the treatment of each is in
  // scripts/clients/sources.mjs. Names as their logos write them
  ...(
    [
      ["mb-gerencia-y-construcciones", "MB Gerencia y Construcciones", mbGerenciaYConstrucciones],
      ["arquitectura-y-concreto", "Arquitectura & Concreto", arquitecturaYConcreto],
      ["arquiciviles", "Arquiciviles Constructora", arquiciviles],
      ["bohio-consultores", "Bohío Consultores", bohioConsultores],
      ["confuturo", "Confuturo", confuturo, "Versión en verde sobre transparente: llegó en blanco sobre un cuadro verde"],
      ["hernandez-y-angulo", "Hernández & Angulo Construcciones Civiles", hernandezYAngulo],
      ["minerva-foods", "Minerva Foods", minervaFoods],
      ["alcaldia-de-san-jose-de-ure", "Alcaldía de San José de Uré", alcaldiaDeSanJoseDeUre],
      ["construagro", "Construagro", construagro],
      ["cons-inversiones", "Cons Inversiones", consInversiones, "Sin \"S.A.S\": llegó sobre negro y su \"A\" se perdió"],
      ["aguas-de-cartagena", "Aguas de Cartagena", aguasDeCartagena],
      ["la-soberana", "La Soberana", laSoberana, "La etiqueta sola, sin el marco circular de redes sociales"],
      ["alcaldia-de-monteria", "Alcaldía de Montería", alcaldiaDeMonteria],
      ["alcaldia-de-planeta-rica", "Alcaldía de Planeta Rica", alcaldiaDePlanetaRica],
      ["alcaldia-de-carepa", "Alcaldía de Carepa", alcaldiaDeCarepa],
      ["alcaldia-de-apartado", "Alcaldía de Apartadó", alcaldiaDeApartado],
      ["alcaldia-de-arboletes", "Alcaldía de Arboletes", alcaldiaDeArboletes],
      ["alcaldia-de-necocli", "Alcaldía de Necoclí", alcaldiaDeNecocli],
    ] as const
  ).map(([id, name, src, note]: readonly [string, string, StaticImageData, string?]) => ({
    id,
    name,
    website: null,
    logo: { src, sourceUrl: null, retrievedOn: MORE_DELIVERED_ON, note: note ?? "Entregado por el cliente" },
  })),
]);

/** A client with the measured logo, ready for the grid; `logo: null` = placeholder */
export const clients = parsed.map((client) => ({
  ...client,
  logo: client.logo && { ...client.logo, ...clientLogoMetrics[client.id] },
}));

export type Client = (typeof clients)[number];

// Presentation order of the grid (T3.5), apart from the content order above. The client asked
// (2026-12-20) not to bunch the governments together. With 27 logos (5 full rows and 2 centered
// on desktop; 13 rows and 1 centered on mobile), none of the 11 crests (3 gobernaciones,
// 7 alcaldías and the university) touches another, side by side or stacked, in 5 columns: only
// one layout of them allows it, a checkerboard. Nor do the red marks (Ara, D1, Bohío, Construagro,
// Arquiciviles, Cons Inversiones and Necoclí's ring), the green ones (Urrá, Confuturo, La Soberana)
// or the two dark discs (Minerva Foods, Ebenezer), in 5 nor in 2 columns. 11 crests can't all stay
// apart in both grids at once (10 at most): on mobile one pair touches, Arboletes over Montería
// (rows 12–13), the lightest crest (mostly its name). The heavy badges (the discs and Necoclí's
// seal) touch no other, not even at a corner, and stay out of the first row; tall and wide
// crests alternate in each row.
// Found by an exhaustive search; the university still opens the grid
const GRID_ORDER = [
  "universidad-de-cordoba",
  "urra",
  "bohio-consultores",
  "gobernacion-de-antioquia",
  "confuturo",
  "arquitectura-y-concreto",
  "alcaldia-de-necocli",
  "aguas-de-cartagena",
  "constructora-gilsen-perez-baena",
  "alcaldia-de-san-jose-de-ure",
  "gobernacion-de-cordoba",
  "la-soberana",
  "arquiciviles",
  "alcaldia-de-planeta-rica",
  "minerva-foods",
  "tiendas-d1",
  "gobernacion-de-cundinamarca",
  "hernandez-y-angulo",
  "tiendas-ara",
  "alcaldia-de-carepa",
  "alcaldia-de-apartado",
  "cons-inversiones",
  "inversiones-ebenezer",
  "alcaldia-de-arboletes",
  "construagro",
  "alcaldia-de-monteria",
  "mb-gerencia-y-construcciones",
];

const clientsById = new Map(clients.map((client) => [client.id, client]));

const gridOrderSchema = z.array(z.string()).check((ctx) => {
  const listed = new Set(ctx.value);
  const missing = clients.map((client) => client.id).filter((id) => !listed.has(id));
  const unknown = ctx.value.filter((id) => !clientsById.has(id));
  const repeated = ctx.value.filter((id, index) => ctx.value.indexOf(id) !== index);
  if (missing.length || unknown.length || repeated.length) {
    ctx.issues.push({
      code: "custom",
      input: ctx.value,
      message: `GRID_ORDER must list every client id once (missing: ${missing.join(", ") || "none"}; unknown: ${unknown.join(", ") || "none"}; repeated: ${repeated.join(", ") || "none"})`,
    });
  }
});

/** The clients in the order of the "Nuestros clientes" grid */
export const clientsInGridOrder = gridOrderSchema
  .parse(GRID_ORDER)
  .flatMap((id) => clientsById.get(id) ?? []);
