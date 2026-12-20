import Link from "next/link";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLinks } from "@/components/layout/NavLinks";
import { Logo } from "@/components/Logo";
import { PortfolioButton } from "@/components/PortfolioButton";
import { site } from "@/content/site";

// Fixed header on paper with the client's stacked logo (D13). It compacts as the page scrolls and
// shows its hairline (72 → 56 px; from lg 128 → 72 px, where the logo starts at 112 px so its
// subtitle reads): the .site-header rules of globals.css (scroll-driven, CSS only). No red CTA
// here: the red is the hero's and the contact form's
export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 bg-background">
      <div className="container-page flex h-full items-center justify-between gap-4">
        {/* The link names itself; the logo is decorative. Its height and the compacting scale
            come from globals.css (.site-header-logo, .site-header-brand) */}
        <Link href="/" aria-label={site.name} className="site-header-brand flex min-h-11 items-center">
          <Logo variant="stacked" className="site-header-logo w-auto" />
        </Link>
        {/* The portfolio opens a PDF: next to the nav, not in it */}
        <div className="hidden items-center gap-8 lg:flex">
          <nav aria-label="Principal">
            <NavLinks />
          </nav>
          <PortfolioButton size="sm" />
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
