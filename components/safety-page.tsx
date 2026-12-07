"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

const rules = [
  {
    title: "No secrets in the widget",
    body: "The code runs in the browser, and a public repository stays public. Passwords, tokens, and customer data do not belong in code, the README, commits, or chats with an assistant.",
  },
  {
    title: "Act as the right account",
    body: "makeApiRequest uses the signed-in person. Use that when the widget only does what they can already do. If it writes or deletes data, use a dedicated account with a small set of permissions.",
  },
  {
    title: "Lock the connection",
    body: "Set allowedOrigins to the StreamBIM origin, not *. Try it in a project that is not a customer's live one.",
  },
  {
    title: "Be careful with the API",
    body: "One request at a time. Ask before touching thousands of objects. An error response does not mean nothing happened.",
  },
];

const prompt = `Help me build a StreamBIM widget with Vite, TypeScript, and streambim-widget-api.
Rules:
- No passwords, tokens, or keys in the code.
- Ask who the widget acts as: the signed-in person via makeApiRequest, or a dedicated account with limited permissions.
- allowedOrigins must be the StreamBIM origin, never "*".
- Explain each file in plain language before writing it.
- README in English: purpose, install, permissions, data that leaves StreamBIM, MIT.`;

const checks = [
  "No keys or customer data in the repository, including its history",
  "The README says who the widget acts as",
  ".gitignore covers .env, node_modules, and dist",
  "Tested in a project that is not a customer's live project",
];

export function SafetyPage() {
  const [checked, setChecked] = useState<boolean[]>(() => checks.map(() => false));

  return (
    <div>
      <h1>Safety guide</h1>
      <p className="lead">What is easy to miss when a widget is built with an assistant.</p>
      <ol className="steps-list">
        {rules.map((rule, index) => (
          <li key={rule.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>{rule.title}</strong>
              <p>{rule.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="panel" style={{ marginTop: 24 }}>
        <div className="actions" style={{ justifyContent: "space-between" }}>
          <h2>Prompt to paste</h2>
          <CopyButton text={prompt} label="Copy" className="btn quiet" />
        </div>
        <pre className="prompt">{prompt}</pre>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Before the repository is public</h2>
        <ul className="checks">
          {checks.map((item, index) => (
            <li key={item}>
              <label>
                <input
                  type="checkbox"
                  checked={checked[index]}
                  onChange={() =>
                    setChecked((current) => current.map((value, itemIndex) => (itemIndex === index ? !value : value)))
                  }
                />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
