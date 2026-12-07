import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ["/", "/publish/", "/safety/"].map((pathname) => ({
    url: new URL(pathname, SITE_URL).toString(),
    lastModified,
  }));
}
