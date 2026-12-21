// Email clients don't support CSS variables or Tailwind tokens reliably, so the brand
// lives here as plain values (skill resend-email). Templates read ONLY from this object:
// never hardcode a color, brand name or footer text inside a template.
// Colors are the tokens of src/app/globals.css converted to hex (oklch is not supported
// by email clients). The logo isn't here: it's an inline attachment the sender passes (logoUrl prop).
// Relative import: the preview (pnpm email:dev) does not resolve the @/ alias.
import { site } from "../../../../content/site";

export const emailTheme = {
  brandName: site.name,
  // The client's stacked logo (D13): public/email/logo.png is 3× this size, 435 × 288
  // (scripts/brand/build-logo.mjs, EMAIL_LOGO). Any other image gets distorted
  logo: { width: 145, height: 96 }, // fixed: with images blocked the header doesn't jump
  // The offices of src/content/offices.ts (D12), written out: that module pulls the map data
  footerTagline: "Montería · Bogotá · Cartagena",
  footerHelp: `Mensaje enviado desde el formulario de ${site.domain}. Responda este correo para contestarle a quien lo envió.`,

  // Light like the site: the frame (header and footer) and the content share the paper.
  // brand = frame, canvas = content; page is the band around the card.
  page: "#f5f4f3", // --neutral-100
  accent: "#e50005", // --brand-red: only the hairline on top of the card
  brand: { background: "#ffffff", muted: "#565553" }, // paper, --brand-graphite
  canvas: {
    background: "#ffffff",
    surface: "#fafaf9", // --neutral-50 (paper-alt)
    border: "#e7e6e4", // --neutral-200 (hairline)
    text: "#0b0b0a", // --neutral-950
    muted: "#565553", // --brand-graphite (7.4:1 on white)
  },

  // Archivo and JetBrains Mono don't load reliably in email clients: system fallbacks
  fontFamily: "Helvetica, Arial, sans-serif",
  monoFamily: "Menlo, Consolas, 'Courier New', monospace",
} as const;
