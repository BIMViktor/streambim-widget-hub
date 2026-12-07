import type { CatalogFilters } from "@/lib/types";

export const OFFICIAL_OWNER = "streambim";
export const WIDGET_TOPIC = "streambim-widget";
export const TOOL_TOPIC = "streambim";
export const META_TOPICS = new Set([WIDGET_TOPIC, TOOL_TOPIC]);

export const SUGGESTED_TOPICS = ["ifc", "bcf", "ids", "4d", "dashboard"] as const;

export const CACHE_KEY = "streambim-widget-hub:v2";
export const README_CACHE_KEY = "streambim-widget-hub:readme:v1";
export const CACHE_TTL_MS = 15 * 60 * 1000;
export const README_TTL_MS = 24 * 60 * 60 * 1000;

export const SEARCH_QUERIES = [
  "streambim fork:false",
  `topic:${WIDGET_TOPIC} fork:false`,
  `topic:${TOOL_TOPIC} fork:false`,
] as const;

export const EMPTY_DESCRIPTION = "No description.";

export const INITIAL_FILTERS: CatalogFilters = {
  query: "",
  type: "all",
  source: "all",
  topics: [],
  demoOnly: false,
  describedOnly: false,
};
