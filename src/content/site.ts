// Company data shown across the site (header, footer, contact, metadata).
// Only confirmed data lives here (D1): never an invented value. The office addresses live in
// offices.ts.
export const site = {
  name: "Atlas Ingeniería Estructural",
  shortName: "Atlas",
  slogan: "Diseñamos con criterio y construimos confianza",
  tagline: "Somos una firma especializada en ingeniería de puentes y estructuras",
  email: "proyectos@atlasingenieria.co",
  // Public domain as written in text (D1, it appears on the portfolio cover); URLs come from NEXT_PUBLIC_BASE_URL
  domain: "atlasingenieria.co",
  // The client's portfolio, served from public/ (opened by PortfolioButton)
  portfolioPdf: "/portafolio-atlas.pdf",
  // D1, given by the user on 2026-12-19. The same number takes calls and WhatsApp
  phone: { display: "+57 312 203 5402", e164: "+573122035402" },
  // Without the share link's tracking parameter (?avpt=…)
  socials: [
    { name: "Instagram", handle: "@atlas_ingenieria_estructural", url: "https://www.instagram.com/atlas_ingenieria_estructural/" },
  ],
} as const;

/** tel: link of the phone */
export const phoneHref = `tel:${site.phone.e164}`;
/** WhatsApp chat with the firm's number (wa.me takes the number without "+") */
export const whatsappUrl = `https://wa.me/${site.phone.e164.slice(1)}`;

// Main navigation (header, mobile menu and footer), in the order of the home. Proyectos opens
// the full index; the rest are sections of the home, so their links work from any page
export const siteNav = [
  { href: "/proyectos", label: "Proyectos" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#clientes", label: "Clientes" },
  { href: "/#contacto", label: "Contacto" },
] as const;

// Data protection policy (Ley 1581 de 2012; page in T5.2)
export const privacyPolicyPath = "/politica-de-datos";

// Design codes the firm applies, with their scope (footer of the hero, T3.1)
export const standards = {
  "NSR-10": "Edificaciones",
  "LRFD-CCP14": "Puentes",
} as const;

export type StandardId = keyof typeof standards;
