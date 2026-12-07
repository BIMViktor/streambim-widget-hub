export type RepoKind = "widget" | "tool";

export type WidgetRepo = {
  id: number;
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  stars: number;
  language: string | null;
  license: string | null;
  topics: string[];
  defaultBranch: string;
  updatedAt: string;
  pushedAt: string;
  kind: RepoKind;
  official: boolean;
};

export type CatalogOrigin = "github" | "cache" | "fallback";

export type CatalogSnapshot = {
  repos: WidgetRepo[];
  savedAt: number;
  origin: CatalogOrigin;
  notice: string | null;
};

export type TypeFilter = "all" | "widget" | "tool";
export type SourceFilter = "all" | "official" | "community";

export type CatalogFilters = {
  query: string;
  type: TypeFilter;
  source: SourceFilter;
  topics: string[];
  demoOnly: boolean;
  describedOnly: boolean;
};
