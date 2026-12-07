# StreamBIM Widget Hub

Live site: https://streambim-widgets.js.org

Public catalog of GitHub repositories that mention StreamBIM. The page does not call the GitHub API. `scripts/fetch-catalog.mjs` writes `public/catalog.json` during the GitHub Actions build. A repository with the topic `streambim-widget` is listed as a widget.

## Local

```bash
npm install
npm run fetch-catalog
npm run dev
```

`npm run build` uses the `public/catalog.json` already in the tree. Set `GITHUB_TOKEN` before `npm run fetch-catalog` so the script can page past the unauthenticated limit.

A github.io fallback build is `NEXT_PUBLIC_BASE_PATH=/streambim-widget-hub npm run build`. The default build uses the domain root. The workflow does not set `NEXT_PUBLIC_BASE_PATH`.

## GitHub Pages

The public repository [BIMViktor/streambim-widget-hub](https://github.com/BIMViktor/streambim-widget-hub) deploys this app. Its workflow fetches the catalog, builds a static export, and deploys `out` with GitHub Actions. It runs on push to `main`, on `workflow_dispatch`, and every 30 minutes.

`public/CNAME` contains `streambim-widgets.js.org`. Workflow deploys ignore that file for the Pages hostname: set the custom domain in the repository under Settings, Pages, and turn on Enforce HTTPS. js.org also has to point the name at the Pages host before the certificate can be issued.

Project pages under `/streambim-widget-hub` are only produced when `NEXT_PUBLIC_BASE_PATH` is set for that build.
