# StreamBIM Widget Hub

Live site: https://streambim-widgets.pages.dev/

Public catalog of StreamBIM community widgets and tools. Add `streambim-widget` or `streambim-tool` to a public repository to submit it. Widgets is the default view; Tools includes the explicitly featured official `streambim/streambim-widget-api` library. Relevant untagged public repositories (including matches from BIMViktor) are discovered by a broader GitHub search but remain hidden until “Include untagged projects” is enabled. Untagged cards show a notice and a GitHub link rather than a download button. Topic tags do not imply safety review. Forks, archived and private repositories and the catalog itself are excluded. The browser reads `public/catalog.json`, generated at build time with public owner profiles cached for up to 12 hours.

## Local

```bash
npm install
npm run fetch-catalog
npm run dev
```

`npm run build` uses the `public/catalog.json` already in the tree. Set `GITHUB_TOKEN` before `npm run fetch-catalog` so the script can page past the unauthenticated limit.

The published site is the domain root. Do not set `NEXT_PUBLIC_BASE_PATH`.

## Cloudflare Pages

Create a Pages project, not a Worker. The Worker form deploys to `streambim-widgets.viktor-osterdahl.workers.dev`.

- Project name: `streambim-widgets`
- Framework preset: None
- Build command: `npm run fetch-catalog && npm run build`
- Build output directory: `out`
- Node.js: 20

Leave `NEXT_PUBLIC_BASE_PATH` unset. `public/_headers` is copied into `out` and sets security and cache headers.

A scheduled GitHub Action refreshes the catalog every 30 minutes. Catalog updates on main trigger the Cloudflare Pages build.
