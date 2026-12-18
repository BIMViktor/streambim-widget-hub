import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const QUERIES = [
  "topic:streambim-widget is:public fork:false archived:false",
  "topic:streambim-tool is:public fork:false archived:false",
  "streambim in:name,description,readme is:public fork:false archived:false",
];
const FEATURED = new Set(["streambim/streambim-widget-api"]);
const SKIP = new Set(["bimviktor/streambim-widget-hub"]);
const OUT = path.join(process.cwd(), "public", "catalog.json");
const OWNER_CACHE = path.join(process.cwd(), "scripts", ".cache", "owners.json");
const OWNER_TTL_MS = 12 * 60 * 60 * 1000;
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
  if (topics.includes("streambim-tool")) return "tool";
  const slug = name.toLowerCase();
  const body = description.toLowerCase();
  if (slug.includes("widget-api") || slug.includes("nodes-")) return "tool";
  if (topics.includes("streambim-widget")) return "widget";
  if (slug.includes("widget") || /\bwidgets?\b/.test(body)) return "widget";
  return "tool";
}

function publicEmail(value) {
  const email = text(value, 80);
  if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) return null;
  return email;
}

function twitterName(value) {
  const name = text(value, 15);
  if (!/^[A-Za-z0-9_]{1,15}$/.test(name)) return null;
  return name;
}

function websiteUrl(value) {
  let raw = text(value, 500);
  if (!raw) return null;
  if (/^http:\/\//i.test(raw)) raw = `https://${raw.slice(7)}`;
  if (!/^https:\/\//i.test(raw)) {
    if (!/^[\w-]+(?:\.[\w-]+)+(?:[/:?#]|$)/.test(raw)) return null;
    raw = `https://${raw}`;
  }
  return httpsUrl(raw);
}

function profileUrl(value, login) {
  const url = httpsUrl(value);
  const expected = `https://github.com/${login}`.toLowerCase();
  return url?.replace(/\/$/, "").toLowerCase() === expected ? url : null;
}

function contactFrom(raw, login) {
  return {
    profileUrl: profileUrl(raw?.profileUrl ?? raw?.html_url, login),
    email: publicEmail(raw?.email),
    website: websiteUrl(raw?.website ?? raw?.blog),
    twitter: twitterName(raw?.twitter ?? raw?.twitter_username),
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function branchName(value) {
  const name = text(value, 250);
  if (!name || name.includes("..") || name.startsWith("/") || name.endsWith("/") || !/^[A-Za-z0-9._/-]+$/.test(name)) {
    return "main";
  }
  return name;
}

async function github(url, token, label) {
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
        throw new Error(`${label} rate limit persisted (HTTP ${response.status}).`);
      }
      console.warn(`Rate limited on ${label}. Retrying in ${Math.round(wait / 1000)}s.`);
      await sleep(Math.min(wait, 60_000));
      continue;
    }
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`${label} failed with HTTP ${response.status}.`);
    }
    return response.json();
  }
  throw new Error(`${label} failed.`);
}

async function searchPage(query, page, token) {
  const url = new URL("https://api.github.com/search/repositories");
  url.searchParams.set("q", query);
  url.searchParams.set("sort", "updated");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "100");
  url.searchParams.set("page", String(page));
  return github(url, token, "GitHub search");
}

async function readOwnerCache() {
  try {
    const parsed = JSON.parse(await readFile(OWNER_CACHE, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeOwnerCache(cache) {
  await mkdir(path.dirname(OWNER_CACHE), { recursive: true });
  await writeFile(OWNER_CACHE, `${JSON.stringify(cache)}\n`);
}

async function ownerProfile(login, token, cache) {
  const key = login.toLowerCase();
  const cached = Object.hasOwn(cache, key) ? cache[key] : null;
  if (cached && Date.now() - Number(cached.fetchedAt) < OWNER_TTL_MS) {
    return contactFrom(cached, login);
  }
  try {
    const user = await github(`https://api.github.com/users/${encodeURIComponent(login)}`, token, `GitHub user ${login}`);
    const contact = contactFrom(user, login);
    cache[key] = { ...contact, fetchedAt: Date.now() };
    return contact;
  } catch (error) {
    console.warn(error instanceof Error ? error.message : `Could not read GitHub profile for ${login}.`);
    return contactFrom(null, login);
  }
}

function toItem(repo) {
  if (!repo || repo.fork || repo.archived || repo.private !== false) return null;
  const topics = Array.isArray(repo.topics)
    ? repo.topics.map((topic) => text(topic, 32).toLowerCase()).filter(Boolean)
    : [];
  const name = text(repo.name, 80);
  const owner = text(repo.owner?.login, 39);
  const fullName = text(repo.full_name, 140);
  const url = httpsUrl(repo.html_url);
  if (!name || !/^[a-z0-9][a-z0-9-]*$/i.test(owner) || !fullName || !url || new URL(url).hostname !== "github.com") return null;
  if (SKIP.has(fullName.toLowerCase())) return null;
  const listing = topics.includes("streambim-widget") || topics.includes("streambim-tool")
    ? "tagged" : FEATURED.has(fullName.toLowerCase()) ? "featured" : "untagged";
  const description = text(repo.description ?? "", 280);
  const license = repo.license?.spdx_id;
  const pushed = Date.parse(repo.pushed_at);
  return {
    id: fullName,
    name,
    fullName,
    owner,
    profileUrl: profileUrl(repo.owner?.html_url, owner),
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
    listing,
    isOfficial: owner.toLowerCase() === OFFICIAL,
  };
}

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
if (!token) console.warn("GITHUB_TOKEN is not set. Using the unauthenticated search limit.");

const items = [];
const seen = new Set();
for (const query of QUERIES) {
for (let page = 1; page <= 10; page += 1) {
  const data = await searchPage(query, page, token);
  if (!data) throw new Error("GitHub search failed.");
  if (data.incomplete_results) throw new Error("GitHub returned incomplete search results; retaining the previous catalog.");
  const batch = Array.isArray(data.items) ? data.items : [];
  if (batch.length === 0) break;
  for (const repo of batch) {
    const item = toItem(repo);
    if (!item || seen.has(item.id.toLowerCase())) continue;
    seen.add(item.id.toLowerCase());
    items.push(item);
  }
  if (batch.length < 100) break;
}
}

// Keep the official developer library visible in Tools without requiring a widget topic.
for (const fullName of FEATURED) {
  if (seen.has(fullName)) continue;
  const repo = await github(`https://api.github.com/repos/${fullName}`, token, fullName);
  const item = toItem(repo);
  if (item) { seen.add(item.id.toLowerCase()); items.push(item); }
}

const ownerCache = await readOwnerCache();
const profiles = new Map();
for (const { owner } of items) {
  const key = owner.toLowerCase();
  if (!profiles.has(key)) profiles.set(key, await ownerProfile(owner, token, ownerCache));
}
await writeOwnerCache(ownerCache);

for (const item of items) {
  const contact = profiles.get(item.owner.toLowerCase());
  item.profileUrl = contact.profileUrl ?? item.profileUrl;
  item.email = contact.email;
  item.website = contact.website;
  item.twitter = contact.twitter;
}

items.sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));

const catalog = {
  generatedAt: new Date().toISOString(),
  items,
};

await writeFile(OUT, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Wrote ${items.length} repositories to public/catalog.json`);
