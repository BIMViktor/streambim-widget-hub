import { CopyButton } from "@/components/copy-button";
import { EMPTY_DESCRIPTION } from "@/lib/constants";
import { formatMonth, formatStars, zipUrl } from "@/lib/filters";
import type { WidgetRepo } from "@/lib/types";

export function WidgetCard({ repo }: { repo: WidgetRepo }) {
  const kind = repo.kind === "widget" ? "Widget" : "Tool";

  return (
    <article className="flex h-full flex-col rounded-lg border border-[#E5E7EB] bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-[11px] text-neutral-500">{repo.owner}</span>
          <span className="shrink-0 rounded border border-[#E5E7EB] px-1.5 py-0.5 text-[10px] text-neutral-500">
            {kind}
          </span>
          {repo.official && (
            <span className="shrink-0 rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] text-white">Official</span>
          )}
        </div>
        <span className="shrink-0 font-mono text-[11px] text-neutral-700">★ {formatStars(repo.stars)}</span>
      </div>

      <h2 className="mt-3 truncate font-mono text-[15px] font-medium tracking-tight">
        <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="hover:underline">
          {repo.name}
        </a>
      </h2>
      <p
        className={`mt-1 line-clamp-2 min-h-10 text-[13px] leading-5 ${
          repo.description ? "text-neutral-600" : "italic text-neutral-500"
        }`}
      >
        {repo.description ?? EMPTY_DESCRIPTION}
      </p>

      <p className="mt-3 flex flex-wrap gap-1.5">
        {repo.language && (
          <span className="rounded-full border border-[#E5E7EB] px-1.5 py-0.5 font-mono text-[11px] text-neutral-500">
            {repo.language}
          </span>
        )}
        <span className="rounded-full border border-[#E5E7EB] px-1.5 py-0.5 font-mono text-[11px] text-neutral-500">
          {repo.license ?? "no license"}
        </span>
        <span className="px-1 py-0.5 font-mono text-[11px] text-neutral-400">{formatMonth(repo.pushedAt)}</span>
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#E5E7EB] pt-3 mt-4">
        {repo.homepage && (
          <>
            <CopyButton
              text={repo.homepage}
              label="Copy URL"
              className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2 py-1 text-[12px] font-medium text-white hover:bg-neutral-800"
            />
            <a href={repo.homepage} target="_blank" rel="noreferrer" className="text-[12px] text-neutral-600 hover:text-neutral-900">
              Open
            </a>
          </>
        )}
        <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="text-[12px] text-neutral-600 hover:text-neutral-900">
          GitHub
        </a>
        <a href={zipUrl(repo)} className="text-[12px] text-neutral-600 hover:text-neutral-900">
          Download .zip
        </a>
      </div>
    </article>
  );
}
