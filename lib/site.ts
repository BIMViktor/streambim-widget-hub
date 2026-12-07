export const SITE_ORIGIN = "https://bimviktor.github.io";

export const SITE_URL = `${SITE_ORIGIN}/streambim-widget-hub`;

export function absoluteUrl(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export const SITE_NAME = "StreamBIM Widget Hub";

export const DISCLAIMER =
  "Community project, not an official StreamBIM product. Widgets are shared openly via GitHub, without product liability or support from StreamBIM.";

export const SUPPORT_EMAIL = "support@rendra.io";

export const GITHUB_TOPIC_URL = "https://github.com/topics/streambim-widget";

export const WIDGET_API_URL = "https://github.com/streambim/streambim-widget-api";

export const OFFICIAL_OWNER = "streambim";
