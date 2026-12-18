import type { CatalogItem, RepoType } from "./types";

export type TypeFilter = "all" | RepoType;
export type SortKey = "stars" | "updated" | "name";
export type Filters = { q: string; type: TypeFilter; sort: SortKey; includeUntagged: boolean };

export const DEFAULT_FILTERS: Filters = { q: "", type: "widget", sort: "stars", includeUntagged: false };

export function readFilters(params: URLSearchParams): Filters {
  const type = params.get("type");
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    type: type === "tool" || type === "all" ? type : "widget",
    sort: sort === "updated" || sort === "name" ? sort : "stars",
    includeUntagged: params.get("untagged") === "1",
  };
}

export function matches(item: CatalogItem, filters: Filters): boolean {
  if (!filters.includeUntagged && item.listing === "untagged") return false;
  if (filters.type !== "all" && item.type !== filters.type) return false;
  const query = filters.q.trim().toLowerCase();
  return !query || [item.name, item.owner, item.fullName, item.description, item.type, ...item.topics]
    .join("\n").toLowerCase().includes(query);
}
