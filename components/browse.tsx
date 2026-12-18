"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { WidgetCard } from "@/components/widget-card";
import { loadCatalog } from "@/lib/catalog";
import { relativeTime } from "@/lib/relative-time";
import { SUPPORT_EMAIL } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";
import { DEFAULT_FILTERS, matches, readFilters, type Filters, type SortKey } from "@/lib/catalog-filters";

function writeFilters(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.type !== "widget") params.set("type", filters.type);
  if (filters.includeUntagged) params.set("untagged", "1");
  if (filters.sort !== "stars") params.set("sort", filters.sort);
  const query = params.toString();
  const next = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, "", next);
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
  const [installOpen, setInstallOpen] = useState(false);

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
    const list = (items ?? []).filter((item) => filters.includeUntagged || item.listing !== "untagged");
    return {
      all: list.length,
      widget: list.filter((item) => item.type === "widget").length,
      tool: list.filter((item) => item.type === "tool").length,
    };
  }, [items, filters.includeUntagged]);

  const updated = relativeTime(generatedAt);

  return (
    <div>
      <div className="hero">
        <div className="intro">
          <p className="kicker">Open source · powered by GitHub</p>
          <h1>Widgets for StreamBIM, built by the community.</h1>
          <p className="lead">
            Every widget lives in its own GitHub repo. Find one, download the code, or{" "}
            <Link href="/publish">publish yours</Link> by adding the topic <code>streambim-widget</code>.
          </p>
          <p>Rendra provides no official support for these community tools.</p>
        </div>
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
              ["widget", "Widgets", counts.widget],
              ["tool", "Tools", counts.tool],
              ["all", "All", counts.all],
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
      <div className="discovery-filter">
        <label>
          <input type="checkbox" checked={filters.includeUntagged}
            onChange={(event) => update({ ...filters, includeUntagged: event.target.checked })}
            aria-describedby="untagged-help" />
          Include untagged projects
        </label>
        <p id="untagged-help">May include demos, work in progress and projects not submitted to the directory.</p>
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
              <p>No projects yet. Be the first to publish one.</p>
              <Link className="btn primary" href="/publish">
                Publish
              </Link>
            </>
          ) : (
            <>
              <p>{!filters.q && filters.type === "widget"
                ? "No tagged widgets yet — explore Tools or include untagged projects."
                : "No projects match your filters."}</p>
              {!filters.q && filters.type === "widget" ? (
                <div className="actions">
                  <button type="button" className="btn quiet" onClick={() => update({ ...filters, type: "tool" })}>Explore Tools</button>
                  {!filters.includeUntagged ? <button type="button" className="btn quiet" onClick={() => update({ ...filters, type: "all", includeUntagged: true })}>Include untagged projects</button> : null}
                </div>
              ) : null}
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

      <section className={installOpen ? "install open" : "install"}>
        <button
          type="button"
          className="install-toggle"
          aria-expanded={installOpen}
          onClick={() => setInstallOpen((open) => !open)}
        >
          <span>How to install</span>
          <svg className="chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none">
            <path d="M4 6.5 8 10.5 12 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="install-panel" aria-hidden={!installOpen}>
          <div>
            <ol>
              <li>Download the code from GitHub.</li>
              <li>Host the widget yourself.</li>
              <li>
                Ask <a href={`mailto:${SUPPORT_EMAIL}`}>StreamBIM Support</a> to allowlist the URL for your project.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {updated ? <p className="updated">Updated {updated}</p> : null}

      <aside className="safety-banner" aria-label="Safety">
        <p className="safety-label">Before you use or publish</p>
        <ul>
          <li>No API keys, tokens, or customer data in the code.</li>
          <li>Review AI-generated code before you publish it and check third-party code before use.</li>
          <li>Widgets using the StreamBIM API as you inherit your permissions.</li>
          <li>Test widgets away from live customer projects.</li>
        </ul>
        <Link href="/safety">Read full vibe-coding & security guidelines →</Link>
      </aside>
    </div>
  );
}
