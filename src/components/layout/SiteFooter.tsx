import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { Logo } from "@/components/Logo";
import { PortfolioButton } from "@/components/PortfolioButton";
import { offices } from "@/content/offices";
import { phoneHref, privacyPolicyPath, site, siteNav, whatsappUrl } from "@/content/site";

const footerLink =
  "inline-flex min-h-11 items-center underline-offset-4 transition-surface hover:text-foreground hover:underline";

// Surface ink: the client's stacked logo in light with its red triangle (D13), slogan, offices,
// contact (email, phone, WhatsApp and Instagram),
// portfolio, navigation, data policy and year. Two columns at tablet (with three, ~200 px each,
// the email breaks inside the domain); three from xl
export function SiteFooter() {
  return (
    <footer data-surface="ink">
      <div className="container-page flex flex-col gap-10 py-14 xl:py-20">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <Link href="/" aria-label={site.name} className="flex min-h-11 items-center self-start md:self-auto">
            <Logo variant="stacked" tone="inverse" className="h-20 w-auto xl:h-24" />
          </Link>
          <PortfolioButton className="self-start md:self-auto" />
        </div>

        <div className="grid gap-8 hairline-t pt-8 md:grid-cols-2 xl:grid-cols-3">
          <p className="type-lead md:col-span-2 xl:col-span-1">{site.slogan}</p>
          <div className="flex flex-col gap-1">
            <p className="type-label text-muted-foreground">Sedes</p>
            {/* 44 px like the email link beside it, so both lines share a baseline. A city never
                breaks, and its dot goes with it when it wraps (320 px), never at a line's end */}
            <ul role="list" className="flex min-h-11 flex-wrap items-center gap-x-1">
              {offices.map((office, index) => (
                <li key={office.id} className="whitespace-nowrap">
                  {index > 0 ? (
                    <span aria-hidden="true" className="mr-1">
                      ·
                    </span>
                  ) : null}
                  {office.city}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-1">
            <p className="type-label text-muted-foreground">Contacto</p>
            <a href={`mailto:${site.email}`} className={`${footerLink} self-start wrap-anywhere`}>
              {site.email}
            </a>
            {/* The same number takes calls and WhatsApp (D1): both links on one line */}
            <p className="flex flex-wrap items-center gap-x-4">
              <a href={phoneHref} className={`${footerLink} tabular-nums`}>
                {site.phone.display}
              </a>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${footerLink} gap-1`}>
                WhatsApp
                <ArrowUpRight aria-hidden className="size-3.5" />
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
            </p>
            {site.socials.map(({ name, url }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`${footerLink} gap-1 self-start`}>
                {name}
                <ArrowUpRight aria-hidden className="size-3.5" />
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 hairline-t pt-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Secciones del sitio">
            <ul className="flex flex-wrap gap-x-6">
              {siteNav.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={footerLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 type-small text-muted-foreground">
            <Link href={privacyPolicyPath} className={footerLink}>
              Política de datos
            </Link>
            <p>
              © <CopyrightYear /> {site.name}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
