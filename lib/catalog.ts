import { withBase } from "@/lib/base-path";
import { sanitizeCatalog } from "@/lib/sanitize";
import type { CatalogFile } from "@/lib/types";

const STORAGE_KEY = "streambim-widget-hub:catalog:v3";

const EMPTY: CatalogFile = { generatedAt: "", items: [] };

function readStored(): CatalogFile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeCatalog(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function loadCatalog(): Promise<CatalogFile> {
  try {
    const response = await fetch(withBase("/catalog.json"), { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const catalog = sanitizeCatalog(await response.json());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      /* ignore quota */
    }
    return catalog;
  } catch {
    return readStored() ?? EMPTY;
  }
}
