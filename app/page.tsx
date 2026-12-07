import type { Metadata } from "next";
import { Browse } from "@/components/browse";
import { SiteShell } from "@/components/site-shell";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `Browse · ${SITE_NAME}` },
  description:
    "Open-source JavaScript widgets for the StreamBIM API. Read the source, fork a repository, and follow the API and safety guides.",
  alternates: { canonical: "/" },
  openGraph: { siteName: SITE_NAME, url: "/", title: `Browse · ${SITE_NAME}` },
};

export default function HomePage() {
  return (
    <SiteShell active="browse">
      <Browse />
    </SiteShell>
  );
}
