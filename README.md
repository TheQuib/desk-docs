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

## Layout

- `docs/`: pages (Markdown), `docs/public/` for static files.
- `docs/.vitepress/config.mts`: site config, nav, and sidebar.
- `docs/.vitepress/theme/`: brand colors and the Card, Steps, Tabs, and Update components.

Writing guidelines are in [CLAUDE.md](CLAUDE.md).
