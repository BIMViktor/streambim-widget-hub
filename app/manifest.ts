import type { MetadataRoute } from "next";
import { withBase } from "@/lib/base-path";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Widget Hub",
    description:
      "Open-source JavaScript widgets for the StreamBIM API. Read the source, fork a repository, and follow the API and safety guides.",
    start_url: withBase("/"),
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [{ src: withBase("/icon.svg"), sizes: "any", type: "image/svg+xml" }],
  };
}
