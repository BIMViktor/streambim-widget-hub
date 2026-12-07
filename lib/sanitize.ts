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

export function sanitizeItem(value: unknown): CatalogItem | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = cleanText(raw.name, 80);
  const owner = cleanText(raw.owner, 39);
  const fullName = cleanText(raw.fullName, 140);
  const url = httpsUrl(raw.url);
  if (!name || !owner || !fullName || !url) return null;
  if (new URL(url).hostname !== "github.com") return null;
  const avatar = httpsUrl(raw.avatarUrl);
  const avatarUrl = avatar && new URL(avatar).hostname === "avatars.githubusercontent.com" ? avatar : null;
  const branch = cleanText(raw.defaultBranch, 250);
  const defaultBranch = branch && !branch.includes("..") && /^[A-Za-z0-9._/-]+$/.test(branch) ? branch : "main";

  const topics = Array.isArray(raw.topics)
    ? raw.topics.map((topic) => cleanText(topic, 32).toLowerCase()).filter(Boolean).slice(0, 12)
    : [];
  const stars = typeof raw.stars === "number" && Number.isFinite(raw.stars) ? Math.max(0, Math.round(raw.stars)) : 0;
  const pushedAt = cleanText(raw.pushedAt, 40);
  const generated = Date.parse(pushedAt);

  return {
    id: fullName,
    name,
    fullName,
    owner,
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
    type: repoType(raw.type),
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
