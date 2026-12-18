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

function isLinkedIn(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "linkedin.com" || host.endsWith(".linkedin.com");
  } catch {
    return false;
  }
}

function GitHubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 1.5a6.5 6.5 0 0 0-2.05 12.66c.32.06.44-.14.44-.31v-1.08c-1.78.39-2.16-.86-2.16-.86-.29-.74-.7-.94-.7-.94-.57-.39.05-.38.05-.38.63.04.96.65.96.65.56.96 1.47.68 1.83.52.06-.41.22-.68.4-.84-1.42-.16-2.91-.71-2.91-3.16 0-.7.25-1.27.66-1.72-.07-.16-.29-.81.06-1.69 0 0 .54-.17 1.77.66a6.1 6.1 0 0 1 3.22 0c1.23-.83 1.77-.66 1.77-.66.35.88.13 1.53.06 1.69.41.45.66 1.02.66 1.72 0 2.46-1.5 3-2.92 3.16.23.2.43.59.43 1.19v1.77c0 .17.12.37.44.31A6.5 6.5 0 0 0 8 1.5Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none">
      <rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2.2 4.2 8 8.4l5.8-4.2" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none">
      <path d="M6.4 9.6 9.6 6.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M8.7 4.2 9.8 3.1a2.6 2.6 0 0 1 3.7 3.7L12.4 7.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M7.3 11.8 6.2 12.9a2.6 2.6 0 0 1-3.7-3.7l1.1-1.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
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
        <div className="owner-block">
          <ExternalLink href={item.profileUrl} className="owner" label={`GitHub profile for ${item.owner}`}>
            {item.avatarUrl ? (
              <img className="avatar" src={item.avatarUrl} alt="" width={28} height={28} />
            ) : (
              <span className="avatar-fallback" aria-hidden="true">
                {item.owner.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span>{item.owner}</span>
          </ExternalLink>
          <div className="contact">
            <ExternalLink href={item.profileUrl} className="contact-link" label="GitHub profile">
              <GitHubIcon />
            </ExternalLink>
            {item.email ? (
              <a className="contact-link" href={`mailto:${encodeURIComponent(item.email).replace("%40", "@")}`} aria-label={`Email ${item.email}`} title={item.email}>
                <MailIcon />
              </a>
            ) : null}
            {item.website ? (
              <ExternalLink
                href={item.website}
                className="contact-link"
                label={isLinkedIn(item.website) ? "LinkedIn" : "Website"}
              >
                <LinkIcon />
              </ExternalLink>
            ) : null}
            {item.twitter ? (
              <ExternalLink href={`https://x.com/${item.twitter}`} className="contact-link" label={`@${item.twitter} on X`}>
                X
              </ExternalLink>
            ) : null}
          </div>
        </div>
        <span className="badge">{item.listing === "untagged" ? "Untagged" : item.type === "widget" ? "Widget" : "Tool"}</span>
      </div>
      <h2>
        <ExternalLink href={item.url}>{item.name}</ExternalLink>
      </h2>
      <p className="desc">{item.description || "No description."}</p>
      {item.listing === "untagged" ? <p className="note">Not submitted to the directory by its author.</p> : null}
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
        {item.listing !== "untagged" ? <ExternalLink href={zipUrl(item)} className="btn ghost">
          Download .zip
        </ExternalLink> : null}
        <ExternalLink href={item.url} className="btn ghost">
          GitHub ↗
        </ExternalLink>
      </div>
    </article>
  );
}
