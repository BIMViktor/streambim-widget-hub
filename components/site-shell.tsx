import type { ReactNode } from "react";
import Link from "next/link";
import { DISCLAIMER, GITHUB_TOPIC_URL } from "@/lib/site";

const links = [
  { href: "/", id: "browse", label: "Browse" },
  { href: "/publish", id: "publish", label: "Publish" },
  { href: "/safety", id: "safety", label: "Safety" },
] as const;

export function SiteShell({
  active,
  children,
}: {
  active?: (typeof links)[number]["id"];
  children: ReactNode;
}) {
  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap">
          <Link href="/" className="wordmark">
            <span>StreamBIM</span>
            <span>Widget Hub</span>
          </Link>
          <nav className="nav" aria-label="Pages">
            {links.map((link) => (
              <Link key={link.id} href={link.href} aria-current={active === link.id ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content">
        <div className="wrap">{children}</div>
      </main>
      <footer className="footer">
        <div className="wrap">
          <p>{DISCLAIMER} Widgets are not reviewed. Check the code before use.</p>
          <nav aria-label="About">
            <Link href="/safety">Safety guide</Link>
            <a href={GITHUB_TOPIC_URL} target="_blank" rel="noopener noreferrer nofollow">
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
