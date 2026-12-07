# StreamBIM Widget Hub

Live site: https://streambim-widgets.viktor-osterdahl.workers.dev/

Public catalog of GitHub repositories that mention StreamBIM. The page does not call the GitHub API. `scripts/fetch-catalog.mjs` writes `public/catalog.json` at build time. A repository with the topic `streambim-widget` is listed as a widget.

## Local

```bash
npm install
npm run fetch-catalog
npm run dev
```

`npm run build` uses the `public/catalog.json` already in the tree. Set `GITHUB_TOKEN` before `npm run fetch-catalog` so the script can page past the unauthenticated limit.

The published site is the domain root. Do not set `NEXT_PUBLIC_BASE_PATH`.

## Cloudflare

The Git build deploys static files from `out` with `wrangler.toml`.

- Project name: `streambim-widgets`
- Build command: `npm run fetch-catalog && npm run build`
- Deploy command: `npx wrangler deploy`
- Preview command: `npx wrangler versions upload`
- Node.js: 20

Leave `NEXT_PUBLIC_BASE_PATH` unset. `public/_headers` is copied into `out` and sets security and cache headers.
