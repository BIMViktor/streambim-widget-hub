import { CopyButton } from "@/components/copy-button";
import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import type { CatalogItem } from "@/lib/types";

function zipUrl(item: CatalogItem): string {
  const branch = (item.defaultBranch || "main").split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${item.owner}/${item.name}/archive/refs/heads/${branch}.zip`;
}

function OpenIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none">
      <path
        d="M6 3.5H3.8A1.3 1.3 0 0 0 2.5 4.8v7.4A1.3 1.3 0 0 0 3.8 13.5h7.4a1.3 1.3 0 0 0 1.3-1.3V10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M8.5 2.5H13.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.2 2.8 7.5 8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function WidgetCard({ item }: { item: CatalogItem }) {
  const updated = relativeTime(item.pushedAt);
  const facts = [
    item.stars > 0 ? `${item.stars} ${item.stars === 1 ? "star" : "stars"}` : "",
    item.language ?? "",
    item.license ?? "",
    updated ? `Updated ${updated}` : "",
  ].filter(Boolean);

  return (
    <article className="card">
      <div className="card-top">
        <ExternalLink href={`https://github.com/${item.owner}`} className="owner">
          {item.avatarUrl ? (
            <img className="avatar" src={item.avatarUrl} alt="" width={28} height={28} />
          ) : (
            <span className="avatar-fallback" aria-hidden="true">
              {item.owner.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span>{item.owner}</span>
        </ExternalLink>
        <span className="badge">{item.type === "widget" ? "Widget" : "Tool"}</span>
      </div>
      <h2>
        <ExternalLink href={item.url}>{item.name}</ExternalLink>
      </h2>
      <p className="desc">{item.description || "No description."}</p>
      {facts.length > 0 ? <p className="meta">{facts.join(" · ")}</p> : null}
      <div className="actions">
        {item.homepage ? (
          <CopyButton text={item.homepage} label="Copy Widget URL" copiedLabel="Copied ✓" className="btn primary" icon />
        ) : null}
        <ExternalLink href={zipUrl(item)} className="btn ghost">
          Download .zip
        </ExternalLink>
        <ExternalLink href={item.url} className="btn ghost">
          GitHub ↗
        </ExternalLink>
        {item.homepage ? (
          <ExternalLink href={item.homepage} className="btn icon" label="Open live widget">
            <OpenIcon />
          </ExternalLink>
        ) : null}
      </div>
    </article>
  );
}
