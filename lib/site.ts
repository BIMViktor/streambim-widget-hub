export const SITE_URL = "https://streambim-widgets.pages.dev";

export function absoluteUrl(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export const SITE_NAME = "StreamBIM Widget Hub";

export const DISCLAIMER =
  "Community tools shared on GitHub and supported by their authors where available. Rendra provides no official support for these tools.";

export const SUPPORT_EMAIL = "support@rendra.io";

export const GITHUB_TOPIC_URL = "https://github.com/topics/streambim-widget";

export const WIDGET_API_URL = "https://github.com/streambim/streambim-widget-api";

export const OFFICIAL_OWNER = "streambim";
