import { GuidePage } from "@/components/guide-page";
import { SiteShell } from "@/components/site-shell";

export default function Page() {
  return (
    <SiteShell active="guide">
      <GuidePage />
    </SiteShell>
  );
}
