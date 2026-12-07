"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { WidgetCard } from "@/components/widget-card";
import { loadCatalog } from "@/lib/catalog";
import { relativeTime } from "@/lib/relative-time";
import { SUPPORT_EMAIL } from "@/lib/site";
import type { CatalogItem, RepoType } from "@/lib/types";

type TypeFilter = "all" | RepoType;
type SortKey = "stars" | "updated" | "name";

type Filters = {
  q: string;
  type: TypeFilter;
  url: boolean;
  sort: SortKey;
};

const DEFAULT_FILTERS: Filters = {
  q: "",
  type: "all",
  url: false,
  sort: "stars",
};

function readFilters(params: URLSearchParams): Filters {
  const type = params.get("type");
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    type: type === "widget" || type === "tool" ? type : "all",
    url: params.get("url") === "1",
    sort: sort === "updated" || sort === "name" ? sort : "stars",
  };
}

function writeFilters(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.url) params.set("url", "1");
  if (filters.sort !== "stars") params.set("sort", filters.sort);
  const query = params.toString();
  const next = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, "", next);
}

function matches(item: CatalogItem, filters: Filters): boolean {
  if (filters.url && !item.homepage) return false;
  if (filters.type !== "all" && item.type !== filters.type) return false;
  const query = filters.q.trim().toLowerCase();
  if (!query) return true;
  return [item.name, item.owner, item.fullName, item.description, item.type, ...item.topics]
    .join("\n")
    .toLowerCase()
    .includes(query);
}

function compare(a: CatalogItem, b: CatalogItem, sort: SortKey): number {
  const name = a.name.localeCompare(b.name);
  if (sort === "name") return name;
  if (sort === "updated") return Date.parse(b.pushedAt || "0") - Date.parse(a.pushedAt || "0") || name;
  return b.stars - a.stars || name;
}

export function Browse() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [generatedAt, setGeneratedAt] = useState("");

  useEffect(() => {
    const applyUrl = () => setFilters(readFilters(new URLSearchParams(window.location.search)));
    applyUrl();
    window.addEventListener("popstate", applyUrl);
    return () => window.removeEventListener("popstate", applyUrl);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((catalog) => {
      if (cancelled) return;
      setItems(catalog.items);
      setGeneratedAt(catalog.generatedAt);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    if (desktop) searchRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const update = (next: Filters) => {
    setFilters(next);
    writeFilters(next);
  };

  const visible = useMemo(() => {
    if (!items) return [];
    return items.filter((item) => matches(item, filters)).sort((a, b) => compare(a, b, filters.sort));
  }, [items, filters]);

  const counts = useMemo(() => {
    const list = (items ?? []).filter((item) => (filters.url ? Boolean(item.homepage) : true));
    return {
      all: list.length,
      widget: list.filter((item) => item.type === "widget").length,
      tool: list.filter((item) => item.type === "tool").length,
    };
  }, [items, filters.url]);

  const updated = relativeTime(generatedAt);

  return (
    <div>
      <div className="intro">
        <p className="kicker">Open source · powered by GitHub</p>
        <h1>Widgets for StreamBIM, built by the community.</h1>
        <p className="lead">
          Every widget lives in its own GitHub repo. Download the code, or <Link href="/publish">publish yours</Link>{" "}
          by adding the topic streambim-widget.
        </p>
      </div>

      <div className="controls">
        <input
          ref={searchRef}
          className="search"
          value={filters.q}
          onChange={(event) => update({ ...filters, q: event.target.value })}
          placeholder="Search name, owner, or description"
          aria-label="Search widgets"
          type="search"
        />
        <div className="toolbar">
        <div className="pills" role="tablist" aria-label="Type">
          {(
            [
              ["all", "All", counts.all],
              ["widget", "Widgets", counts.widget],
              ["tool", "Tools", counts.tool],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filters.type === id}
              className="pill"
              onClick={() => update({ ...filters, type: id })}
            >
              {label} {items ? count : ""}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="chip"
          aria-pressed={filters.url}
          onClick={() => update({ ...filters, url: !filters.url })}
        >
          Has Widget URL
        </button>
        <label className="sort">
          <span className="sr-only">Sort</span>
          <select
            aria-label="Sort"
            value={filters.sort}
            onChange={(event) => {
              const value = event.target.value;
              const sort: SortKey = value === "updated" || value === "name" ? value : "stars";
              update({ ...filters, sort });
            }}
          >
            <option value="stars">Most stars</option>
            <option value="updated">Recently updated</option>
            <option value="name">Name</option>
          </select>
        </label>
        </div>
      </div>
      <p className="count">{items ? `${visible.length} ${visible.length === 1 ? "result" : "results"}` : "\u00a0"}</p>

      {items === null ? (
        <div className="cards" aria-busy="true" aria-label="Loading widgets">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="empty">
          {items.length === 0 ? (
            <>
              <p>No widgets yet. Be the first to publish one.</p>
              <Link className="btn primary" href="/publish">
                Publish
              </Link>
            </>
          ) : (
            <>
              <p>No widgets match. Clear filters.</p>
              <button type="button" className="btn quiet" onClick={() => update(DEFAULT_FILTERS)}>
                Clear filters
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="cards">
          {visible.map((item) => (
            <WidgetCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <section className="install" aria-label="How to install">
        <p className="install-label">How to install</p>
        <ol>
          <li>
            <span className="step-no">1</span>
            <span>Copy Widget URL</span>
          </li>
          <li className="install-arrow" aria-hidden="true">
            →
          </li>
          <li>
            <span className="step-no">2</span>
            <span>
              Send to <a href={`mailto:${SUPPORT_EMAIL}`}>StreamBIM Support</a> for allowlisting
            </span>
          </li>
        </ol>
      </section>

      {updated ? <p className="updated">Updated {updated}</p> : null}
    </div>
  );
}
