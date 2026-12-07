import type { ReactNode } from "react";

export function ExternalLink({
  href,
  className,
  label,
  children,
}: {
  href: string;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer nofollow" aria-label={label}>
      {children}
    </a>
  );
}
