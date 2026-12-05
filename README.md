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
- `docs/.vitepress/theme/`: brand colors and the Card, Steps, Tabs, Update, and Screenshot components.
- `screenshots/`: the script that captures screenshots from desk.

## Screenshots

Screenshots are captured by a script, never by hand, so they can all be retaken after a UI change.

### Set up

Screenshots come from a local copy of desk on your computer, filled with made-up demo data. Never a client's help desk.

1. Set up the local help desk: follow `docs/SCREENSHOTS.md` in the desk repo.
2. Copy `screenshots/.env.example` to `screenshots/.env`. Fill in the three demo accounts.
3. Run `npm run demo-data`. It adds clients, locations, people and tickets through desk's own screens, and sets the time screenshots show. Edit the data at the top of `screenshots/demo-data.ts`.
4. Install the browser once: `npx playwright install chromium`.

### Add a screenshot

1. Add a shot to `screenshots/shots.ts`: an `id`, the page `path`, any `before` steps (such as opening a dialog), and the `target` element.
2. Run `npm run screenshots -- <id>`. It writes `docs/public/screenshots/<id>.png`.
3. Put it on a page: `<Screenshot id="<id>" alt="What it shows" />`. Text between the tags becomes a caption.

Capture one panel or dialog, not the whole page. A small target breaks less often and is easier to read.

To find the target, prefer a `data-doc="..."` attribute added to the element in desk. It survives restyles and tells desk's developers the docs depend on it. Otherwise use the role and label, such as `role=button[name="Save"]`. Avoid CSS classes.

### After a desk release

1. Update the local help desk to the release. See `docs/SCREENSHOTS.md` in the desk repo.
2. Run `npm run screenshots`.
3. Review the changed images in the diff. Update any steps that no longer match.
4. A shot that fails means its target or a step no longer exists. Fix it in `shots.ts`. `screenshots/.failures/` shows what the page looked like.
5. Delete images no shot produces with `npm run screenshots -- --prune`.

Every run uses the same clock, time zone, window size and demo data, so unchanged screens give unchanged files.

`npm run build` fails if a page uses a screenshot that doesn't exist or has no alt text, and lists images no page uses.

Writing guidelines are in [CLAUDE.md](CLAUDE.md).
