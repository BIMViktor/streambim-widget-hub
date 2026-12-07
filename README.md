# StreamBIM Widget Hub

Live site: https://streambim-widgets.pages.dev/

Public catalog of GitHub repositories that mention StreamBIM. The page does not call the GitHub API. `scripts/fetch-catalog.mjs` writes `public/catalog.json` at build time. A repository with the topic `streambim-widget` is listed as a widget.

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

A scheduled GitHub Action refreshes `public/catalog.json` every 30 minutes when the list changes, and that push rebuilds the site. A repository shows up when its name, description, or README mentions StreamBIM, or when it has the topic `streambim-widget`.
