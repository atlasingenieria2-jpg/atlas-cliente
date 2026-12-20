import { type ReactNode, ViewTransition } from "react";

// The cover morphs from its card (home, /proyectos) into the detail page (T4.2): React pairs the
// two <ViewTransition> with the same name in one navigation by <Link> and the browser animates
// size and position (CSS: ::view-transition-*(.project-cover) in globals.css).
// - default="none": the cover takes part in no other transition (the pager, router.refresh)
// - Without View Transitions, and on back/forward (popstate), navigation is instant
// - One element per name on a page: each slug appears once in the home and in /proyectos
export function ProjectCoverTransition({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`project-cover-${slug}`} share="project-cover" default="none">
      {children}
    </ViewTransition>
  );
}
