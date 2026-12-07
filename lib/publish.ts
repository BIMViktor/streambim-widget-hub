export function toRepoName(input: string): string {
  const ascii = input.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return ascii
    .replace(/[^a-z0-9._]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export function githubNewUrl(name: string, description: string): string {
  const params = new URLSearchParams();
  if (name) params.set("name", name);
  if (description.trim()) params.set("description", description.trim());
  params.set("visibility", "public");
  return `https://github.com/new?${params.toString()}`;
}

export function widgetRepoName(input: string): string {
  const slug = toRepoName(input.replace(/^streambim-widget-/, "").replace(/^streambim-/, "").replace(/-widget$/, ""));
  if (!slug) return "";
  return `streambim-widget-${slug}`;
}

export function readmeTemplate(name: string): string {
  const title = name.trim() || "Widget name";
  return `# ${title}

One sentence about what the widget does.

## Run
\`\`\`
npm install
npm run dev
\`\`\`

## In StreamBIM
Host the files and set the repository Website field to that https URL.
StreamBIM Support has to allowlist it before it works in a project.

## License
MIT
`;
}
