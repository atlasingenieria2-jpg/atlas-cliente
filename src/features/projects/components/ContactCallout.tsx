import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteNav } from "@/content/site";
import { cn } from "@/lib/utils";

const contactLink = siteNav.find((link) => link.label === "Contacto");

// Close of the project pages (/proyectos, T4.1; the detail, T4.2): after the projects, the way to
// contact (the screen's only red), with the words of the contact section and the hero. A hairline
// and space, no box
export function ContactCallout({ className }: { className?: string }) {
  if (!contactLink) throw new Error("Contact link missing from siteNav");
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-6 pt-8 hairline-t md:flex-row md:items-center md:justify-between xl:pt-12",
        className,
      )}
    >
      <p className="type-h3">Hablemos de su proyecto</p>
      <Button asChild>
        <Link href={contactLink.href}>Contáctenos</Link>
      </Button>
    </div>
  );
}
