import { withBase } from "@/lib/base-path";
import { sanitizeCatalog } from "@/lib/sanitize";
import type { CatalogFile } from "@/lib/types";

const STORAGE_KEY = "streambim-widget-hub:catalog:v6";
const FRESH_MS = 15 * 60 * 1000;

const EMPTY: CatalogFile = { generatedAt: "", items: [] };

type Stored = { savedAt: number; catalog: CatalogFile };

/**
 * The browser only reads the published /catalog.json.
 * GitHub Search runs in the scheduled build, so an office IP never spends the 60-request limit.
 */
function readStored(): Stored | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: unknown; catalog?: unknown };
    const catalog = sanitizeCatalog(parsed.catalog);
    const savedAt = typeof parsed.savedAt === "number" && Number.isFinite(parsed.savedAt) ? parsed.savedAt : 0;
    if (!catalog.generatedAt) return null;
    return { savedAt, catalog };
  } catch {
    return null;
  }
}

function writeStored(catalog: CatalogFile) {
  try {
    const payload: Stored = { savedAt: Date.now(), catalog };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota */
  }
}

export async function loadCatalog(): Promise<CatalogFile> {
  const stored = readStored();
  if (stored && Date.now() - stored.savedAt < FRESH_MS) return stored.catalog;

  try {
    const response = await fetch(withBase("/catalog.json"), { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const catalog = sanitizeCatalog(await response.json());
    if (!catalog.generatedAt) throw new Error("Missing catalog timestamp");
    writeStored(catalog);
    return catalog;
  } catch {
    return stored?.catalog ?? EMPTY;
  }
}
