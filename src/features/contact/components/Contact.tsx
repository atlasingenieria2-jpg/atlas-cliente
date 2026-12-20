import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { phoneHref, site, whatsappUrl } from "@/content/site";
import { textLinkClassName } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { ContactForm } from "./ContactForm";

// "Contacto" (T3.7, D5, atlas-design "Contacto"): the last block of the home, on paper-alt
// between Sedes (paper) and the footer (ink). Left (5 columns), the call and the direct contact;
// right (6), the form, whose submit is the screen's red CTA: ~630 px keep its lines readable.
// Stacked up to xl, with the email and phone side by side from md. The phone takes calls and
// WhatsApp (D1): the number is the tel: link, and WhatsApp a text link under it
export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contact-title" className="hairline-t bg-muted">
      <div className="container-page section-y grid-page gap-y-10">
        <div className="col-span-full xl:col-span-5">
          <SectionHeading
            id="contact-title"
            label="Contacto"
            title="Hablemos de su proyecto"
            lead="Cuéntenos qué estructura necesita y le respondemos."
          />
          <dl className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-x-6 xl:flex">
            <div className="flex flex-col gap-1">
              <dt className="type-label text-muted-foreground">Correo</dt>
              <dd>
                <a
                  href={`mailto:${site.email}`}
                  className={cn("inline-flex min-h-11 items-center type-lead wrap-anywhere", textLinkClassName)}
                >
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-label text-muted-foreground">Teléfono</dt>
              <dd>
                <a href={phoneHref} className={cn("inline-flex min-h-11 items-center type-lead tabular-nums", textLinkClassName)}>
                  {site.phone.display}
                </a>
              </dd>
              {/* Pulled up to the number (its 44 px target overlaps the gap): one group, not a third datum */}
              <dd className="-mt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn("inline-flex min-h-11 items-center gap-1 type-body", textLinkClassName)}
                >
                  WhatsApp
                  <ArrowUpRight aria-hidden className="size-4" />
                  <span className="sr-only"> (abre en una pestaña nueva)</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <div className="col-span-full xl:col-span-6 xl:col-start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
