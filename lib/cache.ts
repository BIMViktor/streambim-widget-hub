import { CACHE_KEY, CACHE_TTL_MS } from "@/lib/constants";
import type { CatalogSnapshot, WidgetRepo } from "@/lib/types";

function isRepo(value: unknown): value is WidgetRepo {
  if (!value || typeof value !== "object") return false;
  const repo = value as Partial<WidgetRepo>;
  return (
    typeof repo.fullName === "string" &&
    typeof repo.owner === "string" &&
    typeof repo.name === "string" &&
    typeof repo.htmlUrl === "string" &&
    Array.isArray(repo.topics) &&
    (repo.kind === "widget" || repo.kind === "tool") &&
    typeof repo.official === "boolean"
  );
}

function isSnapshot(value: unknown): value is CatalogSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Partial<CatalogSnapshot>;
  return (
    Array.isArray(snapshot.repos) &&
    snapshot.repos.every(isRepo) &&
    typeof snapshot.savedAt === "number" &&
    (snapshot.origin === "github" || snapshot.origin === "cache" || snapshot.origin === "fallback")
  );
}

export function readCache(): CatalogSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isSnapshot(parsed)) return null;
    return { ...parsed, notice: parsed.notice ?? null };
  } catch {
    return null;
  }
}

export function writeCache(snapshot: CatalogSnapshot): void {
  if (typeof window === "undefined") return;
  if (snapshot.origin === "fallback") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Quota or private mode. The in-memory catalog still works.
  }
}

export function isCacheFresh(snapshot: CatalogSnapshot, now = Date.now()): boolean {
  return now - snapshot.savedAt < CACHE_TTL_MS;
}
