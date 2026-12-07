import { Catalog } from "@/components/catalog";
import { SiteShell } from "@/components/site-shell";

export default function Page() {
  return (
    <SiteShell active="browse">
      <Catalog />
    </SiteShell>
  );
}
