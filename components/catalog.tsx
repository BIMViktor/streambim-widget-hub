"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { WidgetCard } from "@/components/widget-card";
import { isCacheFresh, readCache } from "@/lib/cache";
import { fetchCatalog } from "@/lib/github";
import { formatSynced } from "@/lib/filters";
import type { CatalogOrigin, RepoKind, WidgetRepo } from "@/lib/types";

type KindFilter = "all" | RepoKind;

function matches(repo: WidgetRepo, query: string): boolean {
  if (!query) return true;
  const haystack = [repo.name, repo.owner, repo.fullName, repo.description ?? "", repo.language ?? "", ...repo.topics]
    .join("\n")
    .toLowerCase();
  return haystack.includes(query);
}

export function Catalog() {
  const [repos, setRepos] = useState<WidgetRepo[] | null>(null);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);
  const [origin, setOrigin] = useState<CatalogOrigin | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");

  const apply = useCallback(
    (next: { repos: WidgetRepo[]; savedAt: number; origin: CatalogOrigin; notice: string | null }) => {
      setRepos(next.repos);
      setSyncedAt(next.savedAt);
      setOrigin(next.origin);
      setNotice(next.notice);
    },
    [],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      apply(await fetchCatalog());
    } finally {
      setRefreshing(false);
    }
  }, [apply]);

  useEffect(() => {
    let cancelled = false;
    const cached = readCache();
    if (cached) apply(cached);
    if (cached && isCacheFresh(cached)) return;

    setRefreshing(true);
    fetchCatalog()
      .then((snapshot) => {
        if (!cancelled) apply(snapshot);
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [apply]);

  const needle = query.trim().toLowerCase();
  const counts = useMemo(() => {
    const list = repos ?? [];
    return {
      all: list.length,
      widget: list.filter((repo) => repo.kind === "widget").length,
      tool: list.filter((repo) => repo.kind === "tool").length,
    };
  }, [repos]);

  const visible = (repos ?? []).filter((repo) => (kind === "all" || repo.kind === kind) && matches(repo, needle));

  const tabs: { id: KindFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.all },
    { id: "widget", label: "Widgets", count: counts.widget },
    { id: "tool", label: "Tools", count: counts.tool },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Browse</h1>
      <p className="mt-1 max-w-xl text-sm leading-6 text-neutral-500">
        Public widgets and tools on GitHub. Add the topic{" "}
        <span className="font-mono text-neutral-700">streambim-widget</span> and the repo shows up here.
      </p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, owner, or description"
          aria-label="Search"
          className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-400 lg:max-w-sm"
        />
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Type">
          {tabs.map((tab) => {
            const selected = kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setKind(tab.id)}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  selected
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-[#E5E7EB] bg-white text-neutral-600 hover:border-neutral-300"
                }`}
              >
                {tab.label}
                <span className={`ml-1 font-mono ${selected ? "text-white/70" : "text-neutral-400"}`}>{tab.count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3 text-xs text-neutral-500 lg:ml-auto">
          <p>
            {notice ??
              (origin === "fallback" ? "Example catalog" : syncedAt ? `Last synced ${formatSynced(syncedAt)}` : "Syncing")}
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="hover:text-neutral-900 disabled:opacity-50"
          >
            {refreshing ? "Refreshing" : "Refresh"}
          </button>
        </div>
      </div>

      {repos === null ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-52 animate-pulse rounded-lg border border-[#E5E7EB] bg-white" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-[#E5E7EB] bg-white px-6 py-16 text-center">
          <p className="text-sm text-neutral-800">{repos.length === 0 ? "No public repos yet" : "Nothing matches"}</p>
          <Link href="/publish" className="mt-3 inline-block text-sm text-neutral-900 underline underline-offset-4">
            Publish your widget
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((repo) => (
            <WidgetCard key={repo.fullName} repo={repo} />
          ))}
        </div>
      )}
    </div>
  );
}
