# StreamBIM Widget Hub

Live site: https://streambim-widgets.pages.dev/

Public catalog of opted-in StreamBIM community tools. Add the GitHub topic `streambim-widget` to an eligible public repository to list it. Forks and archived repositories are excluded. The browser reads `public/catalog.json`, which the refresh script generates from GitHub search and public owner profiles. Profile lookups are cached per login for up to 12 hours when the cache directory is retained.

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

A scheduled GitHub Action refreshes `public/catalog.json` every 30 minutes when the list changes, and that push rebuilds the site.
