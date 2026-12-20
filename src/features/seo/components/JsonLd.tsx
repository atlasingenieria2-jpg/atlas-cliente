import type { JsonLdDocument } from "../jsonLd";

// Structured data as a native <script> (not next/script: it is data, not code). JSON.stringify
// does not escape "<", so a "</script>" inside a text would close the tag: every "<" goes as \u003c
export function JsonLd({ data }: { data: JsonLdDocument }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}
