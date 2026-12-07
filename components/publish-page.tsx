"use client";

import { useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { ExternalLink } from "@/lib/links";
import { githubNewUrl, readmeTemplate, widgetRepoName } from "@/lib/publish";
import { WIDGET_API_URL } from "@/lib/site";

const steps = [
  {
    title: "Public repository, no forks",
    body: "GitHub search only lists original repositories that are public.",
  },
  {
    title: "Add the topic streambim-widget",
    body: "Optional topics: streambim, ifc, bcf, ids.",
  },
  {
    title: "One-sentence description and a license",
    body: "The description is the line on the card. MIT is enough for most widgets.",
  },
  {
    title: "Host the widget yourself",
    body: "GitHub Pages or Vercel. Ask StreamBIM Support to allowlist that URL for the project.",
  },
];

export function PublishPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const repoName = widgetRepoName(name);
  const readme = readmeTemplate(name.trim() || "Widget name");

  return (
    <div className="stack split">
      <section>
        <h1>Publish</h1>
        <p className="lead">Tag a public repository and it shows up here on the next refresh.</p>
        <ol className="steps-list">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="callout">Use a descriptive repository name, for example streambim-widget-room-schedule.</p>
        <p className="callout">A widget must be allowlisted by StreamBIM Support before it works in a project.</p>
        <p className="lead">
          Start from <ExternalLink href={WIDGET_API_URL}>streambim-widget-api</ExternalLink>. Read the{" "}
          <Link href="/safety">safety guide</Link> before the repository is public.
        </p>
      </section>

      <div className="stack">
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            if (!repoName) return;
            window.open(githubNewUrl(repoName, description), "_blank", "noopener,noreferrer");
          }}
        >
          <h2>New repo</h2>
          <label className="field">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Room schedule"
            />
          </label>
          {repoName ? <p className="slug">{repoName}</p> : null}
          <label className="field">
            Description
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="One sentence about what the widget does."
            />
          </label>
          <button type="submit" className="btn primary" disabled={!repoName}>
            Open on GitHub
          </button>
        </form>

        <details className="panel readme">
          <summary>README template</summary>
          <CopyButton text={readme} label="Copy" className="btn quiet" />
          <pre>{readme}</pre>
        </details>
      </div>
    </div>
  );
}
