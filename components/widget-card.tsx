import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import type { CatalogItem } from "@/lib/types";

function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" fill="none">
      <path
        d="M8 1.8 9.7 5.6l4.1.4-3.1 2.7.9 4L8 10.6 4.4 12.7l.9-4L2.2 6l4.1-.4L8 1.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function zipUrl(item: CatalogItem): string {
  const branch = (item.defaultBranch || "main").split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${item.owner}/${item.name}/archive/refs/heads/${branch}.zip`;
}

export function WidgetCard({ item }: { item: CatalogItem }) {
  const updated = relativeTime(item.pushedAt);
  const facts = [item.language ?? "", item.license ?? "", updated ? `Updated ${updated}` : ""].filter(Boolean);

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
      <p className="meta">
        <span className="stars">
          <StarIcon />
          {item.stars}
          <span className="sr-only">{item.stars === 1 ? "star" : "stars"}</span>
        </span>
        {facts.map((fact) => (
          <span key={fact}>{fact}</span>
        ))}
      </p>
      <div className="actions">
        <ExternalLink href={zipUrl(item)} className="btn ghost">
          Download .zip
        </ExternalLink>
        <ExternalLink href={item.url} className="btn ghost">
          GitHub ↗
        </ExternalLink>
      </div>
    </article>
  );
}