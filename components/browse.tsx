"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { WidgetCard } from "@/components/widget-card";
import { loadCatalog } from "@/lib/catalog";
import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import { DISCLAIMER, SUPPORT_EMAIL, WIDGET_API_URL } from "@/lib/site";
import type { CatalogItem, RepoType } from "@/lib/types";

type TypeFilter = "all" | RepoType;
type SourceFilter = "all" | "official" | "community";
type SortKey = "updated" | "name";

type Filters = {
  q: string;
  type: TypeFilter;
  demo: boolean;
  described: boolean;
  source: SourceFilter;
  incomplete: boolean;
  sort: SortKey;
};

const DEFAULT_FILTERS: Filters = {
  q: "",
  type: "all",
  demo: false,
  described: true,
  source: "all",
  incomplete: false,
  sort: "updated",
};

function readFilters(params: URLSearchParams): Filters {
  const type = params.get("type");
  const source = params.get("source");
  return {
    q: params.get("q") ?? "",
    type: type === "widget" || type === "tool" ? type : "all",
    demo: params.get("demo") === "1",
    described: params.get("described") !== "0",
    source: source === "official" || source === "community" ? source : "all",
    incomplete: params.get("incomplete") === "1",
    sort: params.get("sort") === "name" ? "name" : "updated",
  };
}

function writeFilters(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.demo) params.set("demo", "1");
  if (!filters.described) params.set("described", "0");
  if (filters.source !== "all") params.set("source", filters.source);
  if (filters.incomplete) params.set("incomplete", "1");
  if (filters.sort === "name") params.set("sort", "name");
  const query = params.toString();
  const next = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, "", next);
}

function matches(item: CatalogItem, filters: Filters): boolean {
  if (filters.type !== "all" && item.type !== filters.type) return false;
  if (filters.demo && !item.homepage) return false;
  if (filters.source === "official" && !item.isOfficial) return false;
  if (filters.source === "community" && item.isOfficial) return false;
  if (filters.described && !filters.incomplete && !item.description) return false;
  const query = filters.q.trim().toLowerCase();
  if (!query) return true;
  return [item.name, item.owner, item.fullName, item.description, item.type, ...item.topics]
    .join("\n")
    .toLowerCase()
    .includes(query);
}

function compare(a: CatalogItem, b: CatalogItem, sort: SortKey): number {
  if (sort === "name") return a.name.localeCompare(b.name);
  const demo = Number(Boolean(b.homepage)) - Number(Boolean(a.homepage));
  if (demo !== 0) return demo;
  return Date.parse(b.pushedAt || "0") - Date.parse(a.pushedAt || "0");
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
    const list = items ?? [];
    return {
      all: list.length,
      widget: list.filter((item) => item.type === "widget").length,
      tool: list.filter((item) => item.type === "tool").length,
    };
  }, [items]);

  const updated = relativeTime(generatedAt);

  return (
    <div>
      <h1>Browse</h1>
      <p className="lead">
        Open-source JavaScript for the StreamBIM widget API. Each card links to a public repository you can read and
        fork. The page runs sandboxed and talks to the host through postMessage.
      </p>
      <p className="lead">
        Start from <ExternalLink href={WIDGET_API_URL}>streambim-widget-api</ExternalLink>. The{" "}
        <Link href="/publish">publish guide</Link> includes a README boilerplate, and the{" "}
        <Link href="/safety">safety guide</Link> covers makeApiRequest, allowedOrigins, and how the page should call
        the API.
      </p>
      <p className="disclaimer">{DISCLAIMER}</p>

      <details className="install">
        <summary>How to install</summary>
        <ol className="steps">
          <li>Copy the Widget URL.</li>
          <li>
            Send it to <a href={`mailto:${SUPPORT_EMAIL}`}>StreamBIM Support</a>. They allowlist it and enable it for
            your project.
          </li>
        </ol>
      </details>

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
        <div className="chips">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.demo}
            onClick={() => update({ ...filters, demo: !filters.demo })}
          >
            Live demo
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filters.described}
            onClick={() => update({ ...filters, described: !filters.described, incomplete: filters.described ? filters.incomplete : false })}
          >
            Has description
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filters.source === "official"}
            onClick={() => update({ ...filters, source: filters.source === "official" ? "all" : "official" })}
          >
            Official
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filters.source === "community"}
            onClick={() => update({ ...filters, source: filters.source === "community" ? "all" : "community" })}
          >
            Community
          </button>
        </div>
        <button
          type="button"
          className="quiet-toggle"
          aria-pressed={filters.incomplete}
          onClick={() => update({ ...filters, incomplete: !filters.incomplete, described: filters.incomplete ? true : false })}
        >
          {filters.incomplete ? "Showing incomplete" : "Show incomplete"}
        </button>
        <label className="sort">
          <span className="sr-only">Sort</span>
          <select
            aria-label="Sort"
            value={filters.sort}
            onChange={(event) => update({ ...filters, sort: event.target.value === "name" ? "name" : "updated" })}
          >
            <option value="updated">Recently updated</option>
            <option value="name">Name</option>
          </select>
        </label>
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

      {updated ? <p className="updated">Updated {updated}</p> : null}
    </div>
  );
}
