import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: `That page is not part of ${SITE_NAME}.`,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <SiteShell>
      <h1>Page not found</h1>
      <p className="lead">
        {SITE_NAME} lists public widgets and explains how to publish one. This address is not one of those pages.
      </p>
      <p className="actions">
        <Link className="btn primary" href="/">
          Browse widgets
        </Link>
        <Link className="btn quiet" href="/publish">
          Publish
        </Link>
      </p>
    </SiteShell>
  );
}
