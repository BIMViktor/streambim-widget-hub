import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import type { CatalogItem } from "@/lib/types";

function zipUrl(item: CatalogItem): string {
  const branch = (item.defaultBranch || "main").split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${item.owner}/${item.name}/archive/refs/heads/${branch}.zip`;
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