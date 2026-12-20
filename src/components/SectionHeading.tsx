import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** id of the title, for the section's aria-labelledby */
  id: string;
  /** Mono label above the title (PROYECTOS): words only, never units */
  label: string;
  title: string;
  /** h1 on a page that opens with this heading (/proyectos); same type-h2 look */
  level?: "h1" | "h2";
  /** Optional one-line lead */
  lead?: string;
  /** Optional action (a button) below the heading */
  action?: ReactNode;
  /** Left by default; "center" only in Clientes, at the client's request (2026-12-20) */
  align?: "left" | "center";
  className?: string;
};

// The same heading for every section (atlas-design): label + h2 + optional lead, left aligned,
// 32 / 48 px to the content
export function SectionHeading({ id, label, title, level: Title = "h2", lead, action, align = "left", className }: Props) {
  return (
    <header className={cn("mb-8 flex flex-col gap-6 xl:mb-12", align === "center" && "items-center text-center", className)}>
      <div className={cn("flex flex-col gap-3", align === "center" && "items-center")}>
        <p className="type-label text-muted-foreground">{label}</p>
        <Title id={id} className="type-h2 max-w-[28ch]">
          {title}
        </Title>
        {lead ? <p className="type-lead max-w-[60ch] text-muted-foreground">{lead}</p> : null}
      </div>
      {action}
    </header>
  );
}
