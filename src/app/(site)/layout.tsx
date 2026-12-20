import { SiteShell } from "@/components/layout/SiteShell";

// Public pages: header, main and footer. /dev/* lives outside this group, without them
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
