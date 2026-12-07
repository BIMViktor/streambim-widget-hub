import type { Metadata } from "next";
import { PublishPage } from "@/components/publish-page";
import { SiteShell } from "@/components/site-shell";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Publish",
  description: "Publish a StreamBIM widget by tagging a public GitHub repository with streambim-widget.",
  alternates: { canonical: absoluteUrl("/publish/") },
  openGraph: { siteName: SITE_NAME, url: absoluteUrl("/publish/"), title: "Publish" },
};

export default function Page() {
  return (
    <SiteShell active="publish">
      <PublishPage />
    </SiteShell>
  );
}
