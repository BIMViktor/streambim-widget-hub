import type { Metadata } from "next";
import { Browse } from "@/components/browse";
import { SiteShell } from "@/components/site-shell";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `Browse · ${SITE_NAME}` },
  description: "Public StreamBIM widgets and tools from GitHub.",
  alternates: { canonical: absoluteUrl("/") },
  openGraph: { siteName: SITE_NAME, url: absoluteUrl("/"), title: `Browse · ${SITE_NAME}` },
};

export default function HomePage() {
  return (
    <SiteShell active="browse">
      <Browse />
    </SiteShell>
  );
}
