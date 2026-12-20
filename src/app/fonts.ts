import { Archivo, JetBrains_Mono } from "next/font/google";

// atlas-design: Archivo (variable, with the wdth axis for the expanded display) for all text, and
// JetBrains Mono for labels, figures and data with units. Exposed as --font-sans / --font-mono
// (globals.css). Shared by the root layout and global-error.tsx, which replaces it
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

/** For the className of <html> */
export const fontVariables = `${archivo.variable} ${jetbrainsMono.variable}`;
