import { PublishPage } from "@/components/publish-page";
import { SiteShell } from "@/components/site-shell";

export default function Page() {
  return (
    <SiteShell active="publish">
      <PublishPage />
    </SiteShell>
  );
}
