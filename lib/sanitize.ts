import type { CatalogFile, CatalogItem, RepoType } from "@/lib/types";

const CONTROL = /[\u0000-\u001F\u007F]/g;

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL, "").trim().slice(0, max);
}

/** Accept only absolute https URLs. */
export function httpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(CONTROL, "").trim();
  if (!text) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function repoType(value: unknown): RepoType {
  return value === "tool" ? "tool" : "widget";
}

function publicEmail(value: unknown): string | null {
  const email = cleanText(value, 80);
  if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) return null;
  return email;
}

function twitterName(value: unknown): string | null {
  const name = cleanText(value, 15);
  if (!/^[A-Za-z0-9_]{1,15}$/.test(name)) return null;
  return name;
}

export function sanitizeItem(value: unknown): CatalogItem | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = cleanText(raw.name, 80);
  const owner = cleanText(raw.owner, 39);
  const fullName = cleanText(raw.fullName, 140);
  const url = httpsUrl(raw.url);
  if (!name || !/^[a-z0-9][a-z0-9-]*$/i.test(owner) || !fullName || !url) return null;
  if (new URL(url).hostname !== "github.com") return null;
  const githubProfile = `https://github.com/${owner}`;
  const profile = httpsUrl(raw.profileUrl);
  const profileUrl = profile?.replace(/\/$/, "").toLowerCase() === githubProfile.toLowerCase() ? profile : githubProfile;
  const avatar = httpsUrl(raw.avatarUrl);
  const avatarUrl = avatar && new URL(avatar).hostname === "avatars.githubusercontent.com" ? avatar : null;
  const branch = cleanText(raw.defaultBranch, 250);
  const defaultBranch = branch && !branch.includes("..") && /^[A-Za-z0-9._/-]+$/.test(branch) ? branch : "main";

  const topics = Array.isArray(raw.topics)
    ? raw.topics.map((topic) => cleanText(topic, 32).toLowerCase()).filter(Boolean)
    : [];
  const listing = topics.includes("streambim-widget") || topics.includes("streambim-tool")
    ? "tagged"
    : fullName.toLowerCase() === "streambim/streambim-widget-api" ? "featured" : "untagged";
  const stars = typeof raw.stars === "number" && Number.isFinite(raw.stars) ? Math.max(0, Math.round(raw.stars)) : 0;
  const pushedAt = cleanText(raw.pushedAt, 40);
  const generated = Date.parse(pushedAt);

  return {
    id: fullName,
    name,
    fullName,
    owner,
    profileUrl,
    avatarUrl,
    description: cleanText(raw.description, 280),
    homepage: httpsUrl(raw.homepage),
    url,
    defaultBranch,
    topics,
    stars,
    pushedAt: Number.isNaN(generated) ? "" : new Date(generated).toISOString(),
    license: cleanText(raw.license, 40) || null,
    language: cleanText(raw.language, 40) || null,
    email: publicEmail(raw.email),
    website: httpsUrl(raw.website),
    twitter: twitterName(raw.twitter),
    type: repoType(raw.type),
    listing,
    isOfficial: raw.isOfficial === true || owner.toLowerCase() === "streambim",
  };
}

export function sanitizeCatalog(value: unknown): CatalogFile {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const items = Array.isArray(raw.items)
    ? raw.items.map(sanitizeItem).filter((item): item is CatalogItem => item !== null)
    : [];
  const seen = new Set<string>();
  const unique = items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  const generatedAt = cleanText(raw.generatedAt, 40);
  const parsed = Date.parse(generatedAt);
  return {
    generatedAt: Number.isNaN(parsed) ? "" : new Date(parsed).toISOString(),
    items: unique,
  };
}
