# StreamBIM Widget Hub

Live site: https://bimviktor.github.io/streambim-widget-hub/

Public catalog of GitHub repositories that mention StreamBIM. The page does not call the GitHub API. `scripts/fetch-catalog.mjs` writes `public/catalog.json` during the GitHub Actions build. A repository with the topic `streambim-widget` is listed as a widget.

## Local

```bash
npm install
npm run fetch-catalog
npm run dev
```

`npm run build` uses the `public/catalog.json` already in the tree. Set `GITHUB_TOKEN` before `npm run fetch-catalog` so the script can page past the unauthenticated limit.

Local development uses the domain root. The published site is a GitHub Pages project, so the workflow sets `NEXT_PUBLIC_BASE_PATH=/streambim-widget-hub`.

## GitHub Pages

The public repository [BIMViktor/streambim-widget-hub](https://github.com/BIMViktor/streambim-widget-hub) deploys this app. Its workflow fetches the catalog, builds a static export, and deploys `out` with GitHub Actions. It runs on push to `main`, on `workflow_dispatch`, and every 30 minutes.
