import { Fragment, type ReactNode } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import {
  privacyPolicy,
  privacyPolicyController,
  type PrivacyPolicyBlock,
  privacyPolicySections,
} from "@/content/privacyPolicy";
import { site } from "@/content/site";
import { textLinkClassName } from "@/lib/styles";
import { cn } from "@/lib/utils";

const PENDING = "Pendiente";

function EmailLink() {
  return (
    <a href={`mailto:${site.email}`} className={cn(textLinkClassName, "wrap-anywhere")}>
      {site.email}
    </a>
  );
}

/** A text of the policy, with each "{email}" as a link */
function PolicyText({ text }: { text: string }) {
  const parts = text.split("{email}");
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 ? <EmailLink /> : null}
    </Fragment>
  ));
}

function Block({ block }: { block: PrivacyPolicyBlock }) {
  switch (block.kind) {
    case "paragraph":
      return (
        <p className="text-pretty">
          <PolicyText text={block.text} />
        </p>
      );
    case "list":
      return (
        // role="list": Safari/VoiceOver drops the semantics of a styled list (atlas-design)
        <ul role="list" className="flex list-disc flex-col gap-2 pl-5 marker:text-muted-foreground">
          {block.items.map((item) => (
            <li key={item} className="text-pretty">
              <PolicyText text={item} />
            </li>
          ))}
        </ul>
      );
    case "pending":
      return (
        <p>
          {block.label}: <span className="text-muted-foreground">{PENDING}</span>
        </p>
      );
  }
}

type PolicySectionProps = { id: string; title: string; children: ReactNode };

// From xl, a two-column sheet: the title on the left (4 columns), the text on the right at 60 ch,
// like the sections of a report. Stacked below. Hairlines and space between sections, no boxes
function PolicySection({ id, title, children }: PolicySectionProps) {
  return (
    <section aria-labelledby={`policy-${id}`} className="grid-page gap-y-4 hairline-t pt-8">
      <h2 id={`policy-${id}`} className="col-span-full type-h3 text-balance xl:col-span-4">
        {title}
      </h2>
      <div className="col-span-full flex max-w-[60ch] flex-col gap-4 type-body xl:col-span-7 xl:col-start-6">
        {children}
      </div>
    </section>
  );
}

// Data protection policy (T5.2, D5): a draft until the client delivers its text, said at the top.
// Plain text page on paper: no technical resource and no red (the footer and header frame it)
export function PrivacyPolicy() {
  return (
    <article aria-labelledby="privacy-title" className="container-page section-y">
      <SectionHeading
        id="privacy-title"
        level="h1"
        label="Legal"
        title={privacyPolicy.title}
        lead={privacyPolicy.lead}
      />

      {/* Weighs like a notice, not a footnote: its own hairline and full-contrast text, no red */}
      <p className="mb-12 flex max-w-[60ch] flex-col gap-1 hairline-t pt-4 type-small xl:mb-16">
        <span className="type-label text-foreground">Borrador</span>
        {privacyPolicy.draftNotice}
      </p>

      <div className="flex flex-col gap-12 xl:gap-16">
        <PolicySection id="responsable" title="Responsable del tratamiento">
          <dl className="flex flex-col gap-4">
            {privacyPolicyController.map(({ label, value, email }) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className="type-label text-muted-foreground">{label}</dt>
                <dd className={cn(!value && "text-muted-foreground")}>
                  {email ? <EmailLink /> : (value ?? PENDING)}
                </dd>
              </div>
            ))}
          </dl>
        </PolicySection>

        {privacyPolicySections.map((section) => (
          <PolicySection key={section.id} id={section.id} title={section.title}>
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </PolicySection>
        ))}

        <p className="hairline-t pt-8 type-small text-muted-foreground">
          Vigente desde: {privacyPolicy.effectiveDate ?? PENDING}
        </p>
      </div>
    </article>
  );
}
