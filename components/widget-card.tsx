import { CopyButton } from "@/components/copy-button";
import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import { SUPPORT_EMAIL } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";

function activationHref(item: CatalogItem): string {
  const widgetUrl = item.homepage ?? item.url;
  const subject = `Widget activation request: ${item.name}`;
  const body = [`Widget: ${item.name}`, `URL: ${widgetUrl}`, `Repository: ${item.url}`].join("\n");
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function zipUrl(item: CatalogItem): string {
  const branch = (item.defaultBranch || "main").split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${item.owner}/${item.name}/archive/refs/heads/${branch}.zip`;
}

export function WidgetCard({ item }: { item: CatalogItem }) {
  const updated = relativeTime(item.pushedAt);
  const facts = [
    item.owner,
    item.type === "widget" ? "Widget" : "Tool",
    item.isOfficial ? "Official" : "Community",
    item.stars > 0 ? `${item.stars} ${item.stars === 1 ? "star" : "stars"}` : "",
    item.license ?? "",
    updated ? `Updated ${updated}` : "",
  ].filter(Boolean);

  return (
    <article className="card">
      <h2>
        <ExternalLink href={item.url}>{item.name}</ExternalLink>
      </h2>
      <p className="desc">{item.description || "No description."}</p>
      <p className="meta">{facts.join(" · ")}</p>
      <div className="actions">
        <ExternalLink href={zipUrl(item)} className="btn primary">
          Download .zip
        </ExternalLink>
        <ExternalLink href={item.url} className="text-link">
          GitHub
        </ExternalLink>
      </div>
      <p className="note">
        {item.homepage ? <CopyButton text={item.homepage} label="Copy URL" className="text-link" /> : null}
        {item.homepage ? <span aria-hidden="true"> · </span> : null}
        <a className="text-link" href={activationHref(item)}>
          Request activation
        </a>
      </p>
    </article>
  );
}
