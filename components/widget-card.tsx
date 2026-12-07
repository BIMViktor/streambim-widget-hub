import { CopyButton } from "@/components/copy-button";
import { ExternalLink } from "@/lib/links";
import { relativeTime } from "@/lib/relative-time";
import { SUPPORT_EMAIL } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";

function displayTopics(topics: string[]): string[] {
  return topics.filter((topic) => topic !== "streambim-widget").slice(0, 3);
}

function activationHref(item: CatalogItem): string {
  const widgetUrl = item.homepage ?? item.url;
  const subject = `Widget activation request: ${item.name}`;
  const body = [`Widget: ${item.name}`, `URL: ${widgetUrl}`, `Repository: ${item.url}`].join("\n");
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function WidgetCard({ item }: { item: CatalogItem }) {
  const updated = relativeTime(item.pushedAt);
  const topics = displayTopics(item.topics);

  return (
    <article className="card">
      <h2>
        <ExternalLink href={item.url}>{item.name}</ExternalLink>
      </h2>
      <p className="desc">{item.description || "No description."}</p>
      <p className="meta">
        <span className="badge">{item.type === "widget" ? "Widget" : "Tool"}</span>
        <span>{item.owner}</span>
        {item.isOfficial ? <span>Official</span> : <span>Community</span>}
        {updated ? <span>Updated {updated}</span> : null}
      </p>
      {topics.length > 0 ? (
        <p className="tags">
          {topics.map((topic) => (
            <span key={topic} className="tag">
              {topic}
            </span>
          ))}
        </p>
      ) : null}
      <div className="actions">
        {item.homepage ? (
          <CopyButton text={item.homepage} label="Copy URL" />
        ) : (
          <ExternalLink href={item.url} className="btn primary">
            Open repo
          </ExternalLink>
        )}
        <ExternalLink href={item.url} className="text-link">
          Repo
        </ExternalLink>
        <a className="text-link" href={activationHref(item)}>
          Request activation
        </a>
      </div>
      <p className="note">Not reviewed. Check the code before use.</p>
    </article>
  );
}
