import type { Metadata } from "next";
import { SafetyPage } from "@/components/safety-page";
import { SiteShell } from "@/components/site-shell";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Safety guide",
  description: "Safety rules for a StreamBIM widget before its repository is public.",
  alternates: { canonical: absoluteUrl("/safety/") },
  openGraph: { siteName: SITE_NAME, url: absoluteUrl("/safety/"), title: "Safety guide" },
};

export default function Page() {
  return (
    <SiteShell active="safety">
      <SafetyPage />
    </SiteShell>
  );
}
