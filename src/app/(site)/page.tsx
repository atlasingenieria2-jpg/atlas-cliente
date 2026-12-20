import type { Metadata } from "next";
import { Clients } from "@/features/clients/components/Clients";
import { Contact } from "@/features/contact/components/Contact";
import { Hero } from "@/features/hero/components/Hero";
import { Offices } from "@/features/offices/components/Offices";
import { FeaturedProjects } from "@/features/projects/components/FeaturedProjects";
import { Services } from "@/features/services/components/Services";
import { JsonLd } from "@/features/seo/components/JsonLd";
import { homeJsonLd } from "@/features/seo/jsonLd";
import { pageMetadata, siteDescription, siteTitle } from "@/features/seo/metadata";
import { Stats } from "@/features/stats/components/Stats";

export const metadata: Metadata = pageMetadata({ title: { absolute: siteTitle }, description: siteDescription, path: "/" });

// The home, built section by section in Fase 3. The <main> is the site shell's ((site)/layout.tsx)
export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <Hero />
      <Stats />
      <FeaturedProjects />
      <Services />
      <Clients />
      <Offices />
      <Contact />
    </>
  );
}
