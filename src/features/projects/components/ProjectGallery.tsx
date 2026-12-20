"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { type CSSProperties, type ReactNode, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLightDismissFallback } from "@/hooks/useLightDismissFallback";
import { cn } from "@/lib/utils";

type GalleryImage = { src: StaticImageData; alt: string };

type Props = {
  /** The analysis model and its results */
  analysis: readonly GalleryImage[];
  /** More images of the analysis in the portfolio (Sicarare, the pool) */
  extra?: readonly GalleryImage[];
  /** Project title, for the lightbox's name */
  title: string;
};

/** A row of the gallery: its cell height per breakpoint (px, as the Tailwind classes below) */
type Row = { height: { base: number; md: number; xl: number }; className: string };

// The analyses are 180 to 820 px wide and as tall as 665 px: rows of fixed height keep the tall
// tanks (0.34:1) from turning into slivers, and each image is drawn at its native size at most
const ROWS = {
  analysis: { height: { base: 176, md: 288, xl: 384 }, className: "h-44 md:h-72 xl:h-96" },
  extra: { height: { base: 128, md: 208, xl: 288 }, className: "h-32 md:h-52 xl:h-72" },
} satisfies Record<string, Row>;

// Cell padding: p-3 (12 px) on mobile, p-6 (24 px) from md
const PADDING = { base: 12, md: 24, xl: 24 };

// Content width of the page (container-page): 100vw minus its margins, up to 1280 px
const CONTENT = {
  base: "100vw - 40px",
  md: "100vw - 80px",
  xl: "min(100vw, 1408px) - 128px",
};

const breakpoints = [
  ["xl", "(min-width: 1280px) "],
  ["md", "(min-width: 768px) "],
  ["base", ""],
] as const;

/** Columns of a row: one cell per image from md. On mobile a row of landscape images (all wider
 *  than 1.2:1) stacks, one per line: side by side at 360 px a 2.8:1 analysis drew 135 px wide in a
 *  cell left three quarters blank. Tall ones (the tanks) stay side by side */
function rowColumns(images: readonly GalleryImage[]) {
  const landscape = images.every(({ src }) => src.width / src.height > 1.2);
  return { base: landscape ? 1 : images.length, md: images.length, xl: images.length };
}

// `sizes` of a cell's image: the width it is drawn at, the least of its native width, the cell's
// width and the width its height allows (contain). Cells split the row equally
function cellSizes(image: StaticImageData, row: Row, columns: ReturnType<typeof rowColumns>) {
  const ratio = image.width / image.height;
  return breakpoints
    .map(([key, query]) => {
      const padding = PADDING[key];
      const byHeight = Math.round(Math.min(image.width, (row.height[key] - 2 * padding) * ratio));
      return `${query}min(${byHeight}px, (${CONTENT[key]}) / ${columns[key]} - ${2 * padding}px)`;
    })
    .join(", ");
}

// `sizes` of the lightbox image: the space of the panel (min(100vw − 2rem, 80rem) wide and
// min(100dvh − 2rem, 56rem) tall) less the paddings across (32 px on mobile; 152 from md, with the
// side arrows) and the header, caption and paddings down (about 160 px), with the height turned
// into width by the ratio, and never past the native width
function lightboxSizes(image: StaticImageData) {
  const ratio = Math.round((image.width / image.height) * 1000) / 1000;
  const byHeight = `(min(100vh - 2rem, 56rem) - 160px) * ${ratio}`;
  return [
    `(min-width: 768px) min(${image.width}px, min(100vw - 2rem, 80rem) - 152px, ${byHeight})`,
    `min(${image.width}px, 100vw - 2rem - 32px, ${byHeight})`,
  ].join(", ");
}

// Analysis gallery of the detail page (T4.2, atlas-design "Imágenes de análisis"): the images whole
// (contain) on white, in cells of equal height with 1 px hairlines between them (the card's strip),
// never drawn past their native width. The analysis pair is one row; the extra images, when there
// are any, a second row with one cell each, so no row is left with an empty gray slot.
// Each cell is a button that opens the lightbox: a native modal <dialog> (Modern Web Guidance), so
// the browser gives the inert page, focus containment, Esc, the back gesture and the focus return
export function ProjectGallery({ analysis, extra = [], title }: Props) {
  const images = [...analysis, ...extra];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Not reset on close: the panel keeps its image while it fades out; open() sets it first
  const [index, setIndex] = useState(0);
  const titleId = useId();

  function open(next: number) {
    setIndex(next);
    dialogRef.current?.showModal();
    // Explicit: on mobile the arrows come first in the bar, and the browser would focus them
    closeRef.current?.focus();
  }

  function step(delta: number) {
    setIndex((current) => Math.min(images.length - 1, Math.max(0, current + delta)));
  }

  // Light dismiss where <dialog closedby> is missing (Safari)
  useLightDismissFallback(dialogRef);

  const current = images[index];
  // Two sets: in the bar on mobile (the image gets the panel's full width) and flanking the image
  // from md. The hidden set is display: none, out of the focus order and the accessibility tree
  const previous = (className: string) => (
    <StepButton label="Imagen anterior" disabled={index === 0} onClick={() => step(-1)} className={className}>
      <ChevronLeft className="size-5" />
    </StepButton>
  );
  const next = (className: string) => (
    <StepButton
      label="Imagen siguiente"
      disabled={index === images.length - 1}
      onClick={() => step(1)}
      className={className}
    >
      <ChevronRight className="size-5" />
    </StepButton>
  );
  const rows = [
    { images: analysis, offset: 0, row: ROWS.analysis },
    { images: extra, offset: analysis.length, row: ROWS.extra },
  ]
    .filter(({ images: rowImages }) => rowImages.length > 0)
    .map((entry) => ({ ...entry, columns: rowColumns(entry.images) }));

  return (
    <>
      <div className="flex flex-col gap-px border border-border bg-border">
        {rows.map(({ images: rowImages, offset, row, columns }) => (
          <ul
            key={offset}
            role="list"
            className="grid grid-cols-[repeat(var(--cols-base),minmax(0,1fr))] gap-px md:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
            style={{ "--cols-base": columns.base, "--cols": columns.md } as CSSProperties}
          >
            {rowImages.map((image, position) => (
              <li key={image.src.src} className="bg-background">
                <button
                  type="button"
                  onClick={() => open(offset + position)}
                  className={cn(
                    "relative flex w-full cursor-zoom-in items-center justify-center p-3 md:p-6",
                    // Hover: a 1 px frame in foreground inside the cell, the card strip's contrast
                    "after:pointer-events-none after:absolute after:inset-0 after:border after:border-transparent after:transition-surface hover:after:border-foreground",
                    row.className,
                  )}
                >
                  <span className="sr-only">Ampliar imagen: </span>
                  <ContainedImage image={image} sizes={cellSizes(image.src, row, columns)} />
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        closedby="any"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="lightbox m-auto h-[min(100dvh-2rem,56rem)] max-h-none w-[min(100vw-2rem,80rem)] max-w-none flex-col bg-background p-0 text-foreground shadow-md backdrop:bg-foreground/60 open:flex"
      >
        <div className="flex items-center justify-between gap-4 py-1 pr-1 pl-4 hairline-b md:pl-6">
          <h2 id={titleId} className="type-label text-muted-foreground">
            {`Imagen ${index + 1} de ${images.length}`}
            <span className="sr-only"> · {title}</span>
          </h2>
          <div className="flex items-center">
            {previous("md:hidden")}
            {next("md:hidden")}
            <Button ref={closeRef} variant="ghost" size="icon-sm" onClick={() => dialogRef.current?.close()}>
              <X className="size-5" />
              <span className="sr-only">Cerrar</span>
            </Button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center px-4 md:gap-4">
          {previous("max-md:hidden")}
          <div className="flex h-full min-w-0 flex-1 items-center justify-center py-4">
            <ContainedImage key={current.src.src} image={current} sizes={lightboxSizes(current.src)} blur />
          </div>
          {next("max-md:hidden")}
        </div>
        {/* The alt, visible: the screen reader already hears it on the image */}
        <p aria-hidden className="type-small px-4 py-3 text-muted-foreground hairline-t md:px-6">
          <span className="block max-w-[60ch]">{current.alt}</span>
        </p>
      </dialog>
    </>
  );
}

// An image whole (contain) in the space it is given, never past its native size: a box capped at
// the file's width and height, with the image filling it. Not width/height auto: its CSS size
// would then come from the srcset candidate, and a file narrower than its w descriptor (a 207 px
// analysis served as the 256w variant) would draw smaller than it is
function ContainedImage({ image, sizes, blur }: { image: GalleryImage; sizes: string; blur?: boolean }) {
  return (
    <span className="relative block size-full" style={{ maxWidth: image.src.width, maxHeight: image.src.height }}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        placeholder={blur ? "blur" : undefined}
        className="object-contain"
      />
    </span>
  );
}

// Previous / next in the lightbox. aria-disabled, not disabled, at the ends: a disabled button
// drops the focus (to the <dialog>) when the last arrow press reaches the end
function StepButton({
  label,
  disabled,
  onClick,
  className,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className={cn(
        "aria-disabled:cursor-default aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent",
        className,
      )}
    >
      {children}
      <span className="sr-only">{label}</span>
    </Button>
  );
}
