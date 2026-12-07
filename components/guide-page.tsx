"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

const rules = [
  {
    title: "No secrets in the widget",
    body: "The code runs in the browser, and a public repo stays public. Passwords, tokens, and customer data do not belong in code, the README, commits, or AI chats.",
  },
  {
    title: "Act as the right account",
    body: "makeApiRequest uses the signed-in session. That is right when the widget only does what the user can already do. If it writes or deletes data, use a dedicated account with a small set of permissions.",
  },
  {
    title: "Lock the connection to StreamBIM",
    body: "Set allowedOrigins to the StreamBIM origin, not *. Test in a project that is not a customer's live one. The URL has to be allowlisted: support@rendra.io.",
  },
  {
    title: "Be careful with the API",
    body: "One request at a time, a few per second. Ask before touching thousands of objects. An error response does not mean nothing happened — check before you try again.",
  },
];

const prompt = `Help me build a StreamBIM widget with Vite, TypeScript, and streambim-widget-api.
Rules:
- No passwords, tokens, or keys in the code.
- Ask first who the widget acts as: the user's session via makeApiRequest, or a dedicated account with limited permissions.
- allowedOrigins must be the StreamBIM origin, never "*".
- Explain each file in plain language before you write it.
- README in English: purpose, install, permissions, data that leaves StreamBIM, MIT.`;

const checks = [
  "No keys or customer data in the repo, including its history",
  "The README says who the widget acts as",
  ".gitignore covers .env, node_modules, and dist",
  "Tested in a project that is not a customer's live project",
];

export function GuidePage() {
  const [checked, setChecked] = useState<boolean[]>(() => checks.map(() => false));

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Practice</h1>
      <p className="mt-1 text-sm leading-6 text-neutral-500">
        What is easy to miss when a widget is built with AI. A short list, not a manual.
      </p>

      <ol className="mt-8 space-y-6">
        {rules.map((rule, index) => (
          <li key={rule.title} className="flex gap-4">
            <span className="font-mono text-[11px] text-neutral-400">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-sm font-medium">{rule.title}</h2>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{rule.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-10 rounded-lg border border-[#E5E7EB] bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium">Prompt to paste</h2>
          <CopyButton text={prompt} label="Copy" className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900" />
        </div>
        <pre className="mt-3 whitespace-pre-wrap font-mono text-[11px] leading-5 text-neutral-600">{prompt}</pre>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-medium">Before the repo is public</h2>
        <ul className="mt-3 space-y-2">
          {checks.map((item, index) => (
            <li key={item}>
              <label className="flex items-start gap-2.5 text-sm leading-5 text-neutral-700">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checked[index]}
                  onChange={() =>
                    setChecked((current) => current.map((value, itemIndex) => (itemIndex === index ? !value : value)))
                  }
                />
                {item}
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
