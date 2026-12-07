import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const QUERIES = [
  "streambim fork:false archived:false",
  "topic:streambim-widget fork:false archived:false",
];
const SKIP = new Set(["bimviktor/streambim-widget-hub"]);
const OUT = path.join(process.cwd(), "public", "catalog.json");
const OFFICIAL = "streambim";
const CONTROL = /[\u0000-\u001F\u007F]/g;

function text(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL, "").trim().slice(0, max);
}

function avatarUrl(value) {
  const url = httpsUrl(value);
  if (!url) return null;
  return new URL(url).hostname === "avatars.githubusercontent.com" ? url : null;
}

function httpsUrl(value) {
  const raw = text(value, 500);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function classify(name, description, topics) {
  const set = new Set(topics.map((topic) => topic.toLowerCase()));
  if (set.has("streambim-widget")) return "widget";
  if (set.has("streambim")) return "tool";
  const slug = name.toLowerCase();
  const body = description.toLowerCase();
  if (slug.includes("widget-api") || slug.includes("nodes-")) return "tool";
  if (slug.includes("widget") || /\bwidgets?\b/.test(body)) return "widget";
  return "tool";
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readPrevious() {
  try {
    const parsed = JSON.parse(await readFile(OUT, "utf8"));
    return Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

function branchName(value) {
  const name = text(value, 250);
  if (!name || name.includes("..") || name.startsWith("/") || name.endsWith("/") || !/^[A-Za-z0-9._/-]+$/.test(name)) {
    return "main";
  }
  return name;
}

async function searchPage(query, page, token) {
  const url = new URL("https://api.github.com/search/repositories");
  url.searchParams.set("q", query);
  url.searchParams.set("sort", "updated");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "100");
  url.searchParams.set("page", String(page));

  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "streambim-widget-hub",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(url, { headers });
    if (response.status === 403 || response.status === 429) {
      const retryAfter = Number(response.headers.get("retry-after"));
      const reset = Number(response.headers.get("x-ratelimit-reset"));
      const wait = Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : Number.isFinite(reset) && reset > 0
          ? Math.max(1000, reset * 1000 - Date.now() + 1000)
          : 2000 * (attempt + 1);
      if (attempt === 4) {
        throw new Error(`GitHub rate limit persisted (HTTP ${response.status}).`);
      }
      console.warn(`Rate limited. Retrying in ${Math.round(wait / 1000)}s.`);
      await sleep(Math.min(wait, 60_000));
      continue;
    }
    if (!response.ok) {
      throw new Error(`GitHub search failed with HTTP ${response.status}.`);
    }
    return response.json();
  }
  throw new Error("GitHub search failed.");
}

function toItem(repo) {
  if (!repo || repo.fork || repo.archived || repo.private) return null;
  const topics = Array.isArray(repo.topics)
    ? repo.topics.map((topic) => text(topic, 32).toLowerCase()).filter(Boolean).slice(0, 12)
    : [];
  const name = text(repo.name, 80);
  const owner = text(repo.owner?.login, 39);
  const fullName = text(repo.full_name, 140);
  const url = httpsUrl(repo.html_url);
  if (!name || !owner || !fullName || !url || new URL(url).hostname !== "github.com") return null;
  if (SKIP.has(fullName.toLowerCase())) return null;
  const description = text(repo.description ?? "", 280);
  const license = repo.license?.spdx_id;
  const pushed = Date.parse(repo.pushed_at);
  return {
    id: fullName,
    name,
    fullName,
    owner,
    avatarUrl: avatarUrl(repo.owner?.avatar_url),
    description,
    homepage: httpsUrl(repo.homepage),
    url,
    defaultBranch: branchName(repo.default_branch),
    topics,
    stars: Number.isFinite(repo.stargazers_count) ? Math.max(0, Math.round(repo.stargazers_count)) : 0,
    pushedAt: Number.isNaN(pushed) ? "" : new Date(pushed).toISOString(),
    license: license && license !== "NOASSERTION" ? text(license, 40) : null,
    language: text(repo.language ?? "", 40) || null,
    type: classify(name, description, topics),
    isOfficial: owner.toLowerCase() === OFFICIAL,
  };
}

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
if (!token) console.warn("GITHUB_TOKEN is not set. Using the unauthenticated search limit.");

const items = [];
const seen = new Set();

for (const query of QUERIES) {
  let total = Number.POSITIVE_INFINITY;
  for (let page = 1; page <= 10 && items.length < total; page += 1) {
    const data = await searchPage(query, page, token);
    total = Number(data.total_count) || 0;
    const batch = Array.isArray(data.items) ? data.items : [];
    if (batch.length === 0) break;
    for (const repo of batch) {
      const item = toItem(repo);
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
    if (batch.length < 100) break;
  }
}

const previous = await readPrevious();
if (items.length === 0 && previous && previous.items.length > 0) {
  console.error(
    "Catalog fetch returned no repositories, but public/catalog.json already has entries. Keeping the last good catalog and failing the build.",
  );
  process.exit(1);
}

items.sort((a, b) => Number(Boolean(b.homepage)) - Number(Boolean(a.homepage)) || Date.parse(b.pushedAt) - Date.parse(a.pushedAt) || a.name.localeCompare(b.name));

const catalog = {
  generatedAt: new Date().toISOString(),
  items,
};

await writeFile(OUT, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Wrote ${items.length} repositories to public/catalog.json`);
