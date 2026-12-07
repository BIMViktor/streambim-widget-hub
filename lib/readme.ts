import { README_CACHE_KEY, README_TTL_MS } from "@/lib/constants";
import type { WidgetRepo } from "@/lib/types";

export type ReadmeResult =
  | { status: "ok"; markdown: string }
  | { status: "missing" }
  | { status: "error"; message: string };

type ReadmeEntry = { body: string; savedAt: number; missing?: boolean };
type ReadmeCache = Record<string, ReadmeEntry>;

function cacheKey(repo: WidgetRepo): string {
  return `${repo.fullName}@${repo.pushedAt}`;
}

function readCache(): ReadmeCache {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(README_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as ReadmeCache;
  } catch {
    return {};
  }
}

function writeCache(cache: ReadmeCache): void {
  if (typeof window === "undefined") return;
  const entries = Object.entries(cache).sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 40);
  try {
    window.localStorage.setItem(README_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore quota errors. The drawer still renders the fetched markdown.
  }
}

export function rewriteRepoUrl(url: string, repo: WidgetRepo): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("#") || /^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "";

  const clean = trimmed.replace(/^\.\//, "").replace(/^\//, "");
  const image = /\.(png|jpe?g|gif|svg|webp|avif|ico)(\?|#|$)/i.test(clean);
  const root = image
    ? `https://raw.githubusercontent.com/${repo.owner}/${repo.name}/${repo.defaultBranch}/`
    : `https://github.com/${repo.owner}/${repo.name}/blob/${repo.defaultBranch}/`;
  return root + clean;
}

export async function loadReadme(repo: WidgetRepo): Promise<ReadmeResult> {
  const key = cacheKey(repo);
  const cached = readCache()[key];
  if (cached && Date.now() - cached.savedAt < README_TTL_MS) {
    return cached.missing ? { status: "missing" } : { status: "ok", markdown: cached.body };
  }

  let response: Response;
  try {
    response = await fetch(`https://api.github.com/repos/${repo.owner}/${repo.name}/readme`, {
      headers: {
        Accept: "application/vnd.github.raw",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
  } catch {
    return { status: "error", message: "Could not load the README." };
  }

  if (response.status === 404) {
    const cache = readCache();
    cache[key] = { body: "", savedAt: Date.now(), missing: true };
    writeCache(cache);
    return { status: "missing" };
  }
  if (response.status === 403 || response.status === 429) {
    return { status: "error", message: "Could not load the README. GitHub rate limit reached." };
  }
  if (!response.ok) {
    return { status: "error", message: "Could not load the README." };
  }

  const markdown = await response.text();
  const cache = readCache();
  cache[key] = { body: markdown, savedAt: Date.now() };
  writeCache(cache);
  return { status: "ok", markdown };
}
