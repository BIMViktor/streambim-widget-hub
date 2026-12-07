import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ["/", "/publish/", "/safety/"].map((pathname) => ({
    url: absoluteUrl(pathname),
    lastModified,
  }));
}
