import { defineConfig, type DefaultTheme } from 'vitepress'
import type MarkdownIt from 'markdown-it'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { feeds, feedSidebar } from './releases'

const docsDir = fileURLToPath(new URL('..', import.meta.url))

/** Sidebar item labelled with the page's frontmatter `sidebarTitle` or `title`. */
function page(link: string): DefaultTheme.SidebarItem {
  const file = docsDir + (link.endsWith('/') ? link + 'index' : link).slice(1) + '.md'
  const fm = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const get = (key: string) => fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1]
  return { text: get('sidebarTitle') ?? get('title') ?? link, link }
}

const adminSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Get started',
    items: [
      page('/admin/'),
      page('/admin/setup-checklist'),
      page('/admin/roles'),
      page('/admin/glossary'),
    ],
  },
  {
    text: 'People',
    link: '/admin/people/',
    items: [
      page('/admin/people/add-people'),
      page('/admin/people/manage-access'),
      page('/admin/people/invitations'),
    ],
  },
  {
    text: 'Clients and locations',
    items: [
      page('/admin/clients'),
      page('/admin/locations'),
    ],
  },
  {
    text: 'Tickets',
    link: '/admin/tickets/',
    items: [
      page('/admin/tickets/categories'),
      page('/admin/tickets/lifecycle'),
    ],
  },
  {
    text: 'SLAs',
    link: '/admin/slas/',
    items: [
      page('/admin/slas/how-slas-work'),
      page('/admin/slas/set-up'),
      page('/admin/slas/hours-and-holidays'),
      page('/admin/slas/targets'),
      page('/admin/slas/reminders'),
      page('/admin/slas/turn-off'),
    ],
  },
  {
    text: 'Email and notifications',
    link: '/admin/notifications/',
    items: [
      page('/admin/notifications/outbound-email'),
      page('/admin/notifications/inbound-email'),
      page('/admin/notifications/who-gets-notified'),
      page('/admin/notifications/push'),
      page('/admin/notifications/email-activity'),
    ],
  },
  { text: 'Branding', items: [page('/admin/branding')] },
  { text: 'Reference', items: [page('/admin/settings-reference')] },
  {
    text: 'Troubleshooting',
    items: [
      page('/admin/troubleshooting/email'),
      page('/admin/troubleshooting/sign-in'),
      page('/admin/troubleshooting/notifications'),
      page('/admin/troubleshooting/get-help'),
    ],
  },
  { text: feeds.admins.title, link: feeds.admins.link, items: feedSidebar('admins') },
]

const usingSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Get started',
    items: [
      page('/'),
      page('/using/sign-in'),
      page('/using/install-app'),
    ],
  },
  {
    text: 'Work tickets',
    items: [
      page('/using/ticket-list'),
      page('/using/ticket-page'),
      page('/using/replies-and-notes'),
      page('/using/status-and-priority'),
      page('/using/time'),
      page('/using/internal-tickets'),
      page('/using/markdown'),
    ],
  },
  {
    text: 'Raise tickets',
    items: [
      page('/using/raise-a-ticket'),
      page('/using/track-tickets'),
      page('/using/email-a-ticket'),
    ],
  },
  { text: 'Your account', items: [page('/using/account')] },
  { text: feeds.users.title, link: feeds.users.link, items: feedSidebar('users') },
]

/** Render frontmatter `title` and `description` as the page heading, as Mintlify did. */
function pageHeader(md: MarkdownIt) {
  md.core.ruler.after('block', 'page-header', (state) => {
    const fm = (state.env as any).frontmatter ?? {}
    if (!fm.title || state.tokens.some((t) => t.type === 'heading_open' && t.tag === 'h1')) return
    const T = state.Token
    const inline = (content: string) => Object.assign(new T('inline', '', 0), { content, children: [] })
    const add: InstanceType<typeof T>[] = [
      Object.assign(new T('heading_open', 'h1', 1), { markup: '#', block: true }),
      inline(fm.title),
      Object.assign(new T('heading_close', 'h1', -1), { markup: '#', block: true }),
    ]
    if (fm.description) {
      const p = Object.assign(new T('paragraph_open', 'p', 1), { block: true })
      p.attrSet('class', 'page-description')
      add.push(p, inline(fm.description), Object.assign(new T('paragraph_close', 'p', -1), { block: true }))
    }
    state.tokens.unshift(...add)
  })
}

/** Callouts without an explicit title render without a title bar, as Mintlify did. */
function untitledCallouts(md: MarkdownIt) {
  for (const kind of ['info', 'tip', 'warning', 'danger']) {
    const rule = `container_${kind}_open`
    const original = md.renderer.rules[rule]!
    md.renderer.rules[rule] = (tokens, idx, ...rest) => {
      const html = original(tokens, idx, ...rest)
      const explicit = tokens[idx].info.trim().slice(kind.length).trim()
      return explicit ? html : html.replace(/<p class="custom-block-title">.*?<\/p>\n?/, '')
    }
  }
}

/**
 * Checks every <Screenshot> on a page: it needs an id with an image in public/screenshots/ and alt text.
 * Problems fail `npm run build`; `npm run dev` shows a placeholder instead.
 */
const screenshotDir = docsDir + 'public/screenshots/'
const screenshotProblems = new Map<string, string[]>()
const screenshotsUsed = new Set<string>()
function checkScreenshots(md: MarkdownIt) {
  md.core.ruler.push('check-screenshots', (state) => {
    const page = (state.env as any).relativePath
    if (!page) return
    const problems: string[] = []
    for (const [tag] of state.src.matchAll(/<Screenshot\b[^>]*>/g)) {
      const id = tag.match(/\sid="([^"]*)"/)?.[1]
      if (!id) problems.push(`${tag} has no id`)
      else {
        screenshotsUsed.add(id)
        if (!existsSync(`${screenshotDir}${id}.png`)) problems.push(`"${id}" has no image. Add it to screenshots/shots.ts and run npm run screenshots.`)
      }
      if (!/\salt="[^"]+"/.test(tag)) problems.push(`"${id}" has no alt text`)
    }
    if (problems.length) screenshotProblems.set(page, problems)
    else screenshotProblems.delete(page)
  })
}

export default defineConfig({
  title: 'Desk Docs',
  description: 'Documentation for the Desk ticketing app.',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['drafts/**', '**/*.draft.md'],
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]],
  markdown: {
    config(md) {
      md.use(pageHeader).use(untitledCallouts).use(checkScreenshots)
    },
  },
  buildEnd() {
    const unused = existsSync(screenshotDir)
      ? readdirSync(screenshotDir).filter((f) => f.endsWith('.png') && !screenshotsUsed.has(f.replace(/(\.dark)?\.png$/, '')))
      : []
    if (unused.length) console.warn(`\nNo page uses these screenshots:\n  ${unused.join('\n  ')}`)
    if (screenshotProblems.size) {
      const list = [...screenshotProblems].map(([page, problems]) => `${page}\n  ${problems.join('\n  ')}`).join('\n')
      throw new Error(`Screenshot problems:\n${list}`)
    }
  },
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: 'Using desk', link: '/', activeMatch: '^/($|using/)' },
      { text: 'Admin guide', link: '/admin/', activeMatch: '^/admin/' },
    ],
    sidebar: {
      '/admin/': adminSidebar,
      '/release-notes': [{ text: 'All releases', link: '/release-notes', items: feedSidebar('all') }],
      '/': usingSidebar,
    },
    search: { provider: 'local' },
    outline: 'deep',
  },
})
