/** Empty unless NEXT_PUBLIC_BASE_PATH is set at build time. */
export function basePath(): string {
  return (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
}

/** Root-relative path, prefixed only when a base path was configured. */
export function withBase(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${basePath()}${suffix}`;
}
