import type { Metadata } from "next";
import { privacyPolicy } from "@/content/privacyPolicy";
import { privacyPolicyPath } from "@/content/site";
import { PrivacyPolicy } from "@/features/legal/components/PrivacyPolicy";
import { pageMetadata } from "@/features/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Política de datos",
  description: privacyPolicy.lead,
  path: privacyPolicyPath,
  // A draft (D5): out of search results and of the sitemap until the client validates the text (T6.5)
  robots: { index: false },
});

// Data protection policy (T5.2, D5), linked from the contact form's consent and the footer
export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
