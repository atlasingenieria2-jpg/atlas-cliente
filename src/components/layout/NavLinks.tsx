"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { siteNav } from "@/content/site";

/** aria-current for a nav link: "page" on its own page, "true" on a page under it (a project
 *  detail under /proyectos). Links to sections of the home (/#…) are never current */
export function useCurrentLink() {
  const pathname = usePathname();
  return (href: string): "page" | "true" | undefined => {
    if (href.includes("#")) return undefined;
    if (pathname === href) return "page";
    return pathname.startsWith(`${href}/`) ? "true" : undefined;
  };
}

// The header's inline links (desktop). Underlined on hover and on the current page: the current
// one is never marked by color alone
export function NavLinks() {
  const current = useCurrentLink();
  return (
    <ul className="flex items-center gap-7">
      {siteNav.map(({ href, label }) => (
        <li key={href}>
          <Button
            variant="link"
            className="no-underline hover:underline aria-[current]:underline aria-[current]:decoration-current"
            asChild
          >
            <Link href={href} aria-current={current(href)}>
              {label}
            </Link>
          </Button>
        </li>
      ))}
    </ul>
  );
}
