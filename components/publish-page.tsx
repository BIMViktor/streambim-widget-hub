"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { githubNewUrl, readmeTemplate, widgetRepoName } from "@/lib/publish";

const steps = [
  {
    title: "Make the repo public",
    body: "No forks. GitHub search only lists original repositories that are public.",
  },
  {
    title: "Add topics",
    body: "streambim-widget is required. Add streambim, and ifc, bcf, or ids when they fit.",
  },
  {
    title: "Write one sentence and pick a license",
    body: "The description is the text on the card. MIT is enough for most widgets.",
  },
  {
    title: "Set Website when you have a demo",
    body: "GitHub Pages or Vercel. The card then shows Copy URL.",
  },
];

export function PublishPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const repoName = widgetRepoName(name);
  const readme = readmeTemplate(name.trim() || "Name");

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Publish</h1>
        <p className="mt-1 max-w-md text-sm leading-6 text-neutral-500">
          The code stays on GitHub. Once the topic is set, the repo shows up here within about ten minutes.
        </p>
        <ol className="mt-8 space-y-5">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="w-6 shrink-0 font-mono text-[11px] text-neutral-400">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-sm font-medium">{step.title}</p>
                <p className="mt-0.5 text-sm text-neutral-500">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-neutral-500">
          Start from{" "}
          <a
            href="https://github.com/streambim/streambim-widget-api"
            className="text-neutral-900 underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            streambim-widget-api
          </a>{" "}
          if you have not wired a widget before.
        </p>
      </section>

      <div className="space-y-4">
        <form
          className="rounded-lg border border-[#E5E7EB] bg-white p-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!repoName) return;
            window.open(githubNewUrl(repoName, description), "_blank", "noopener,noreferrer");
          }}
        >
          <h2 className="text-sm font-medium">New repo</h2>
          <label className="mt-4 block text-xs text-neutral-500">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="IFC shortcut"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-neutral-900 outline-none focus:border-neutral-400"
            />
          </label>
          {repoName && <p className="mt-1.5 font-mono text-[11px] text-neutral-400">{repoName}</p>}
          <label className="mt-3 block text-xs text-neutral-500">
            Description
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="One sentence about what the widget does."
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-neutral-900 outline-none focus:border-neutral-400"
            />
          </label>
          <button
            type="submit"
            disabled={!repoName}
            className="mt-4 rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
          >
            Open on GitHub
          </button>
        </form>

        <section className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium">README draft</h2>
            <CopyButton text={readme} label="Copy" className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900" />
          </div>
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-md border border-[#E5E7EB] bg-[#FAFAFA] p-3 font-mono text-[11px] leading-5 text-neutral-700">
            {readme}
          </pre>
        </section>
      </div>
    </div>
  );
}
