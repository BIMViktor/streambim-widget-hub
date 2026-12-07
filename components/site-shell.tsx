import type { ReactNode } from "react";
import Link from "next/link";

const links = [
  { href: "/", id: "browse", label: "Browse" },
  { href: "/publish", id: "publish", label: "Publish" },
  { href: "/guide", id: "guide", label: "Practice" },
] as const;

export function SiteShell({
  active,
  children,
}: {
  active: (typeof links)[number]["id"];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <p className="border-b border-[#E5E7EB] bg-white px-5 py-2 text-center text-[12px] leading-5 text-neutral-500">
        Open source community prototype. Widgets are fetched from GitHub and shared without a formal support commitment
        from StreamBIM.
      </p>
      <header className="sticky top-0 z-20 border-b border-[#E5E7EB] bg-[#FAFAFA]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1080px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" className="min-w-0">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">StreamBIM</span>
            <span className="text-[15px] font-semibold tracking-tight">Widget Hub</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm" aria-label="Pages">
            {links.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                aria-current={active === link.id ? "page" : undefined}
                className={
                  active === link.id
                    ? "border-b border-neutral-900 pb-0.5 font-medium text-neutral-900"
                    : "border-b border-transparent pb-0.5 text-neutral-500 hover:text-neutral-900"
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-[1080px] px-5 py-8">
        {children}
      </main>
    </div>
  );
}
