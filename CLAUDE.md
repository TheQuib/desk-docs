# desk docs

Public docs for desk, mostly for admins of a client's help desk. The app's code is in the private `desk` repo, at `C:\Repos\desk`. Check facts against it, and never copy its internals here.

`docs/release-notes.md` gets a new entry from each desk release. Don't reorder or regenerate it.

## Writing

- Say what something does, what happened, or what to do next. Use as few words as possible.
- Write for someone doing the task. Keep steps, tables and troubleshooting. Cut history and reasoning.
- Don't name hosting, databases, deployment, migrations or environment variables. When an admin can't fix something, write "Contact whoever set up this help desk."
- Use American spellings.
- Use one word for one thing everywhere: "off", not "disabled". Match the app's labels exactly.
- Use sentence case for headings.

## Site

- VitePress. Pages are Markdown in `docs/`, with `title` and `description` frontmatter. The title and description render as the page heading, so don't add an `# H1`.
- Add new pages to the sidebar in `docs/.vitepress/config.mts`. Sidebar labels come from each page's `sidebarTitle` or `title`.
- Callouts: `::: info`, `::: tip` (success), `::: warning`. Collapsibles: `::: details Title`.
- Components: `<Steps>`/`<Step title>`, `<Tabs>`/`<Tab title>`, `<CardGroup :cols="2">`/`<Card title icon href>`, `<Update label description :tags='[...]'>`. Leave a blank line after each opening tag and before each closing tag so the Markdown inside renders.
- Screenshots: `<Screenshot id alt>`, optional `width` and caption between the tags. Never add images by hand: add the shot to `screenshots/shots.ts` and run `npm run screenshots` (see README). Use them only where they save the reader effort.
- Card icons are Lucide names listed in `docs/.vitepress/theme/components/icons.ts`. Add new ones there.
- Release notes: `docs/release-notes.md` is the only source. The site builds two feeds from it: **What's new** (`/using/whats-new`) shows everything except `Administrators only`, and **What's changed** (`/admin/whats-changed`) shows releases tagged for staff or administrators. Untagged releases are for everyone. `/release-notes` lists every release. The sidebars group releases by month automatically. "Settings → <section>" in a note links to that section's page. The list of sections is in `docs/.vitepress/theme/releases.data.ts`.
- Run `npm run build` before committing. It fails on broken Markdown links.
