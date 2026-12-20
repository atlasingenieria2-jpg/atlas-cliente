"use client";

import { MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useCurrentLink } from "@/components/layout/NavLinks";
import { PortfolioButton } from "@/components/PortfolioButton";
import { Button } from "@/components/ui/button";
import { site, siteNav } from "@/content/site";
import { useLightDismissFallback } from "@/hooks/useLightDismissFallback";

// Mobile and tablet navigation (below lg): a sheet from the right. Each link closes it, also an
// anchor on the same page.
// A native modal <dialog> (Modern Web Guidance, as the lightbox), not the Radix Sheet it was until
// T6.3: the browser gives the inert page, focus containment, Esc, the back gesture and the focus
// return, with no JS library. And no scroll lock: locking put overflow: hidden on <body>, which
// relaid the whole page, hero models included, inside the click (~260 ms with CPU ×4 at 360 px,
// over the 200 ms of INP). Scroll over the backdrop or inside the sheet is kept from the page with
// overscroll-behavior (globals.css .nav-sheet) where the browser applies it to a box that does not
// overflow (progressive enhancement, Modern Web Guidance); elsewhere the page behind may scroll,
// but it stays inert
export function MobileMenu() {
  const current = useCurrentLink();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const titleId = useId();
  // The anchor of the link that closed it, so focus moves to that section instead of back to
  // the trigger (a scroll alone does not move the sequential focus starting point)
  const closingHash = useRef<string | null>(null);

  // Moves the focus to the section of the link that closed it, once that section is on screen:
  // right away on the same page; after a route change (/proyectos → /#servicios), when the new
  // page has committed (before that it is missing, or hidden by the router's Activity)
  function focusClosingHash() {
    const target = closingHash.current ? document.getElementById(closingHash.current) : null;
    if (!target?.checkVisibility()) return;
    closingHash.current = null;
    // Sections are not focusable by themselves; focus() also scrolls to it (scroll-padding-top
    // keeps it clear of the header)
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus();
  }

  // Any route change closes it, and lands the focus a cross-page anchor link was going to
  useEffect(() => {
    dialogRef.current?.close();
    focusClosingHash();
  }, [pathname]);

  // The trigger is gone from lg (the header shows the links): close it there, instead of leaving
  // a modal open with the page inert and nothing visible that opened it
  useEffect(() => {
    const wide = window.matchMedia("(width >= 64rem)");
    const onChange = () => {
      if (wide.matches) dialogRef.current?.close();
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  useLightDismissFallback(dialogRef);

  function show() {
    closingHash.current = null;
    dialogRef.current?.showModal();
    // Explicit, as in the lightbox: the close button is the first stop, whatever comes before
    // it in the markup some day
    closeRef.current?.focus();
    setOpen(true);
  }

  // Every way of closing ends here (button, link, Esc, back gesture, light dismiss). The browser
  // has already put the focus back on the trigger
  function onClose() {
    setOpen(false);
    focusClosingHash();
  }

  return (
    <>
      {/* Under sm only the icon fits next to the logo (~240 px at h-8): the name stays for
          screen readers, the visible text comes back from sm */}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
        className="-mr-3 sm:w-auto sm:px-4 sm:-mr-4 lg:hidden"
      >
        <MenuIcon aria-hidden className="size-5" />
        <span className="sr-only sm:not-sr-only">Menú</span>
      </Button>
      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={titleId}
        closedby="any"
        onClose={onClose}
        className="nav-sheet bg-popover text-popover-foreground shadow-md backdrop:bg-foreground/30"
      >
        {/* The dialog stays display: none while closed (user agent); the layout goes inside */}
        <div className="flex h-full flex-col">
          <div className="flex h-18 shrink-0 items-center justify-between pr-3 pl-5">
            <h2 id={titleId} className="type-label text-muted-foreground">
              Menú
            </h2>
            <Button ref={closeRef} variant="ghost" size="icon-sm" onClick={() => dialogRef.current?.close()}>
              <XIcon aria-hidden className="size-5" />
              <span className="sr-only">Cerrar</span>
            </Button>
          </div>
          <nav aria-label="Principal" className="px-5">
            <ul className="hairline-t">
              {siteNav.map(({ href, label }) => (
                <li key={href} className="hairline-b">
                  <Link
                    href={href}
                    aria-current={current(href)}
                    onClick={() => {
                      closingHash.current = href.split("#")[1] ?? null;
                      dialogRef.current?.close();
                    }}
                    className="flex min-h-14 items-center type-h3 underline-offset-6 transition-surface hover:underline aria-[current]:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto flex flex-col items-start gap-3 p-5 pb-8">
            <PortfolioButton className="w-full" />
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-11 items-center type-small wrap-anywhere text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {site.email}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
