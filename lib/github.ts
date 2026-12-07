import fallbackRepos from "@/data/fallback-repos.json";
import { readCache, writeCache } from "@/lib/cache";
import { OFFICIAL_OWNER, SEARCH_QUERIES, TOOL_TOPIC, WIDGET_TOPIC } from "@/lib/constants";
import type { CatalogSnapshot, RepoKind, WidgetRepo } from "@/lib/types";

export function classifyRepo(name: string, description: string | null, topics: string[]): RepoKind {
  const set = new Set(topics.map((topic) => topic.toLowerCase()));
  if (set.has(WIDGET_TOPIC)) return "widget";
  if (set.has(TOOL_TOPIC)) return "tool";
  const slug = name.toLowerCase();
  const text = (description ?? "").toLowerCase();
  if (slug.includes("widget-api") || slug.includes("nodes-")) return "tool";
  if (slug.includes("widget") || /\bwidgets?\b/.test(text)) return "widget";
  return "tool";
}

type GitHubLicense = { spdx_id?: string | null } | null;

type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  language: string | null;
  license: GitHubLicense;
  topics?: string[];
  default_branch: string;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  owner: { login: string };
};

type SearchResponse = {
  total_count: number;
  items: GitHubRepo[];
};

export class CatalogError extends Error {
  constructor(
    message: string,
    readonly rateLimited: boolean,
  ) {
    super(message);
    this.name = "CatalogError";
  }
}

function cleanHomepage(value: string | null | undefined): string | null {
  const homepage = value?.trim() ?? "";
  return homepage.length > 0 ? homepage : null;
}

function cleanLicense(license: GitHubLicense): string | null {
  const id = license?.spdx_id?.trim();
  if (!id || id === "NOASSERTION") return null;
  return id;
}

export function normalizeRepo(item: GitHubRepo): WidgetRepo | null {
  if (item.fork) return null;
  const topics = item.topics ?? [];
  const description = item.description?.trim() || null;
  return {
    id: item.id,
    owner: item.owner.login,
    name: item.name,
    fullName: item.full_name,
    description,
    htmlUrl: item.html_url,
    homepage: cleanHomepage(item.homepage),
    stars: item.stargazers_count,
    language: item.language,
    license: cleanLicense(item.license),
    topics,
    defaultBranch: item.default_branch || "main",
    updatedAt: item.updated_at,
    pushedAt: item.pushed_at,
    kind: classifyRepo(item.name, description, topics),
    official: item.owner.login === OFFICIAL_OWNER,
  };
}

async function search(query: string): Promise<SearchResponse> {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=updated&per_page=100`;
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
  } catch {
    throw new CatalogError("GitHub didn't respond.", false);
  }

  if (response.status === 403 || response.status === 429) {
    throw new CatalogError("GitHub rate limit reached.", true);
  }
  if (!response.ok) {
    throw new CatalogError(`GitHub responded with ${response.status}.`, false);
  }

  const data = (await response.json()) as SearchResponse;
  return {
    total_count: data.total_count ?? 0,
    items: data.items ?? [],
  };
}

export async function searchWidgetRepos(): Promise<{ repos: WidgetRepo[]; notice: string | null }> {
  const merged = new Map<string, WidgetRepo>();
  let notice: string | null = null;
  let truncated = false;

  for (const query of SEARCH_QUERIES) {
    try {
      const page = await search(query);
      if (page.total_count > page.items.length) truncated = true;
      for (const item of page.items) {
        const repo = normalizeRepo(item);
        if (!repo) continue;
        const existing = merged.get(repo.fullName);
        if (!existing) {
          merged.set(repo.fullName, repo);
          continue;
        }
        const topics = [...new Set([...existing.topics, ...repo.topics])];
        const description = repo.description ?? existing.description;
        merged.set(repo.fullName, {
          ...existing,
          homepage: repo.homepage ?? existing.homepage,
          stars: Math.max(existing.stars, repo.stars),
          description,
          topics,
          kind: classifyRepo(repo.name, description, topics),
        });
      }
    } catch (error) {
      if (merged.size === 0) throw error;
      notice =
        error instanceof CatalogError && error.rateLimited
          ? "GitHub rate limit reached. This list may be incomplete."
          : "One GitHub request failed. This list may be incomplete.";
      break;
    }
  }

  if (!notice && truncated) {
    notice = "Showing the 100 most recently updated.";
  }

  const repos = [...merged.values()].sort(
    (a, b) => b.stars - a.stars || Date.parse(b.pushedAt) - Date.parse(a.pushedAt),
  );
  return { repos, notice };
}

function fallbackSnapshot(error: unknown): CatalogSnapshot {
  const rateLimited = error instanceof CatalogError && error.rateLimited;
  return {
    repos: fallbackRepos as WidgetRepo[],
    savedAt: Date.now(),
    origin: "fallback",
    notice: rateLimited
      ? "GitHub rate limit reached. Showing a saved example catalog."
      : "GitHub didn't respond. Showing a saved example catalog.",
  };
}

export async function fetchCatalog(): Promise<CatalogSnapshot> {
  try {
    const { repos, notice } = await searchWidgetRepos();
    const snapshot: CatalogSnapshot = {
      repos,
      savedAt: Date.now(),
      origin: "github",
      notice,
    };
    writeCache(snapshot);
    return snapshot;
  } catch (error) {
    const cached = readCache();
    if (cached) {
      const rateLimited = error instanceof CatalogError && error.rateLimited;
      return {
        ...cached,
        origin: "cache",
        notice: rateLimited
          ? "GitHub rate limit reached. Showing the last saved catalog."
          : "GitHub didn't respond. Showing the last saved catalog.",
      };
    }
    return fallbackSnapshot(error);
  }
}
