import { META_TOPICS, SUGGESTED_TOPICS } from "@/lib/constants";
import type { CatalogFilters, WidgetRepo } from "@/lib/types";

export function applyFilters(repos: WidgetRepo[], filters: CatalogFilters): WidgetRepo[] {
  const query = filters.query.trim().toLowerCase();
  return repos.filter((repo) => {
    if (filters.type !== "all" && repo.kind !== filters.type) return false;
    if (filters.source === "official" && !repo.official) return false;
    if (filters.source === "community" && repo.official) return false;
    if (filters.demoOnly && !repo.homepage) return false;
    if (filters.describedOnly && !repo.description?.trim()) return false;
    if (filters.topics.length > 0) {
      const have = new Set(repo.topics.map((topic) => topic.toLowerCase()));
      if (!filters.topics.every((topic) => have.has(topic.toLowerCase()))) return false;
    }
    if (!query) return true;
    const haystack = [
      repo.name,
      repo.owner,
      repo.fullName,
      repo.description ?? "",
      repo.language ?? "",
      repo.license ?? "",
      ...repo.topics,
    ]
      .join("\n")
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function featureTopics(repos: WidgetRepo[]): string[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    for (const topic of repo.topics) {
      const key = topic.toLowerCase();
      if (META_TOPICS.has(key)) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const preferred = new Map<string, number>(SUGGESTED_TOPICS.map((topic, index) => [topic, index]));
  return [...counts.keys()].sort((a, b) => {
    const pa = preferred.get(a);
    const pb = preferred.get(b);
    if (pa !== undefined || pb !== undefined) {
      if (pa === undefined) return 1;
      if (pb === undefined) return -1;
      return pa - pb;
    }
    const byCount = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return byCount || a.localeCompare(b, "sv");
  });
}

export function displayTags(repo: WidgetRepo): string[] {
  const tags = repo.topics.filter((topic) => !META_TOPICS.has(topic.toLowerCase()));
  if (repo.language && !tags.some((tag) => tag.toLowerCase() === repo.language!.toLowerCase())) {
    tags.push(repo.language);
  }
  return tags;
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.type !== "all" ||
    filters.source !== "all" ||
    filters.topics.length > 0 ||
    filters.demoOnly ||
    filters.describedOnly
  );
}

export function zipUrl(repo: WidgetRepo): string {
  return `https://github.com/${repo.owner}/${repo.name}/archive/refs/heads/${repo.defaultBranch}.zip`;
}

export function shortUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
    return `${parsed.host.replace(/^www\./, "")}${path}`;
  } catch {
    return url;
  }
}

export function formatMonth(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);
}

export function formatSynced(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatStars(count: number): string {
  return new Intl.NumberFormat("en-US").format(count);
}
