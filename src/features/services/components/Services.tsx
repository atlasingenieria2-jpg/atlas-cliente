import { Fragment } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { services, servicesTitle } from "@/content/services";
import { standards } from "@/content/site";

// A design code ("NSR-10") never splits at its hyphen. Ids are escaped, longest first (a prefix
// never wins the alternation), and matched whole ("NSR-100" is not "NSR-10")
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const standardIds = Object.keys(standards)
  .sort((a, b) => b.length - a.length)
  .map(escapeRegExp);
const standardPattern = new RegExp(`(?<![\\w-])(${standardIds.join("|")})(?![\\w-])`);

function keepStandardsWhole(text: string) {
  return text.split(standardPattern).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

// Services of the home (T3.3, atlas-design "Servicios"): the client's title as h2 and a numbered
// list, 01–06, with hairlines between items. Two columns from md, one on mobile. No icons,
// cards or images: the projects section above it (T3.4) already carries the analyses. The
// numbers are aria-hidden because the <ol> already numbers for screen readers, and sit on the
// baseline of the h3's first line. role="list" because Safari/VoiceOver drops the list semantics
// of an <ol> with list-style: none (Tailwind's preflight). The last row closes with a hairline,
// per column like the rest: the second to last item too, when it opens that row (odd)
export function Services() {
  return (
    <section id="servicios" aria-labelledby="services-title" className="container-page section-y">
      <SectionHeading id="services-title" label="Servicios" title={servicesTitle} />
      <ol role="list" className="grid md:grid-cols-2 md:gap-x-6">
        {services.map((service, index) => (
          <li
            key={service.title}
            className="hairline-t flex items-baseline gap-5 py-5 last:hairline-b md:py-6 md:nth-last-2:odd:hairline-b xl:gap-8 xl:py-8"
          >
            <span aria-hidden className="type-label shrink-0 text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-1.5 md:gap-2">
              <h3 className="type-h3">{service.title}</h3>
              <p className="type-body max-w-[48ch] text-muted-foreground">
                {keepStandardsWhole(service.description)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
