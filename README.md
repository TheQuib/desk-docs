# desk docs

Documentation for the desk ticketing app, built with [VitePress](https://vitepress.dev).

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173.

- `npm run build` builds the static site into `docs/.vitepress/dist` and checks for broken links.
- `npm run preview` serves the built site.

## Deploy

The site is served at https://desk-docs.quibtech.com. It deploys to GitHub Pages from `.github/workflows/deploy.yml`:

- Every push to `main` builds the site and deploys it. To redeploy without a new commit, run **Deploy docs** from the Actions tab.
- Every pull request runs the same build, so broken links fail the check. Pull requests don't deploy.

One-time setup:

1. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Under **Custom domain**, enter `desk-docs.quibtech.com` and save. Then add a DNS record for `quibtech.com`: `CNAME`, name `desk-docs`, value `thequib.github.io`.
3. Once the certificate is issued, turn on **Enforce HTTPS**.

The site is served from the domain root, so `base` stays `/` in `docs/.vitepress/config.mts`. If you ever serve it from `https://thequib.github.io/desk-docs/` instead, set `base: '/desk-docs/'` there.

## Layout

- `docs/`: pages (Markdown), `docs/public/` for static files.
- `docs/.vitepress/config.mts`: site config, nav, and sidebar.
- `docs/.vitepress/theme/`: brand colors and the Card, Steps, Tabs, and Update components.

Writing guidelines are in [CLAUDE.md](CLAUDE.md).
