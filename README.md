# StreamBIM Widget Hub

Live site: https://bimviktor.github.io/streambim-widget-hub/

Static catalog of public GitHub repositories related to StreamBIM. The page searches GitHub for `streambim`, plus the topics `streambim-widget` and `streambim`. Widgets are repos whose name or description is a widget; libraries and other tools are listed separately.

Results are cached in `localStorage` for 15 minutes. If the unauthenticated rate limit (60 requests/hour/IP) or the network fails, the page falls back to `data/fallback-repos.json`, a snapshot of real public StreamBIM repositories from 7 Dec 2026.

## Local

```bash
npm install
npm run dev
```

## GitHub Pages

`.github/workflows/deploy.yml` builds this repository and deploys `out` with GitHub Actions. Pages source is GitHub Actions. The site is served from `/streambim-widget-hub`.
