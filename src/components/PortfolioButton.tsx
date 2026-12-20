import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

type Props = {
  /** outline: the secondary button; link: text link with a 44 px target (hero on mobile, footer) */
  variant?: "outline" | "link";
  /** sm (44 px) in the header */
  size?: "default" | "sm";
  className?: string;
};

// The client's portfolio PDF in a new tab. The only place that defines its path, the rel and the
// screen reader hint: rel="noopener" because the PDF is same-origin (no need for noreferrer)
export function PortfolioButton({ variant = "outline", size = "default", className }: Props) {
  return (
    <Button variant={variant} size={size} className={className} asChild>
      <a href={site.portfolioPdf} target="_blank" rel="noopener">
        Portafolio (PDF)
        <ArrowUpRight aria-hidden />
        <span className="sr-only"> (abre en una pestaña nueva)</span>
      </a>
    </Button>
  );
}
