"use client";

import { useEffect, useRef, useState } from "react";

type Props = { src: string };

/** How far below the viewport the fetch starts: about a screen, so the map is there on arrival */
const ROOT_MARGIN = "100% 0px";

// The layers of an office map (T6.4): fetched from /api/office-maps/[id] when the map nears the
// viewport, instead of going inline in the home's HTML. Until then (and without JS, or if the
// fetch fails) the map shows its land, its marker and its label. The markup comes from our own
// prerendered route and is checked to be paths, as the hero does with its models
export function OfficeMapLayers({ src }: Props) {
  const ref = useRef<SVGGElement>(null);
  const [markup, setMarkup] = useState<string | null>(null);

  useEffect(() => {
    // The whole map is observed: the empty <g> has no box of its own
    const element = ref.current?.ownerSVGElement;
    if (!element) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        fetch(src, { signal: controller.signal })
          .then((response) => (response.ok ? response.text() : ""))
          .then((text) => {
            if (text.startsWith("<path ")) setMarkup(text);
          })
          // Decorative detail: the map stays as its land and marker
          .catch(() => {});
      },
      { rootMargin: ROOT_MARGIN },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [src]);

  return <g ref={ref} className="layers" dangerouslySetInnerHTML={markup ? { __html: markup } : undefined} />;
}
