// Build-time data for <ReleaseFeed>: every release, with its body rendered to HTML.
import { createMarkdownRenderer, type SiteConfig } from 'vitepress'
import { inFeed, parseReleases, type Audience, type Release } from '../releases'

export interface RenderedRelease extends Omit<Release, 'body'> {
  html: string
  audiences: Audience[]
}

declare const data: RenderedRelease[]
export { data }

// "Settings → X" in a note links to the page that documents X.
const settingsPages: Record<string, string> = {
  'Email activity': '/admin/notifications/email-activity',
  'Client management': '/admin/clients',
  Account: '/using/account',
  Branding: '/admin/branding',
  Locations: '/admin/locations',
  Notifications: '/admin/notifications/',
  SLAs: '/admin/slas/',
  Tickets: '/admin/tickets/',
  Users: '/admin/people/',
}
const settingsRe = new RegExp(`Settings → (${Object.keys(settingsPages).join('|')})\\b`, 'g')

export default {
  watch: ['../../release-notes.md'],
  async load(): Promise<RenderedRelease[]> {
    const config: SiteConfig = (globalThis as any).VITEPRESS_CONFIG
    const md = await createMarkdownRenderer(config.srcDir, config.markdown, config.site.base, config.logger)
    return parseReleases().map(({ body, ...r }) => ({
      ...r,
      audiences: (['users', 'admins'] as const).filter((a) => inFeed({ ...r, body }, a)),
      html: md
        .render(body, { frontmatter: {} })
        .replace(settingsRe, (m, s) => `<a href="${config.site.base.replace(/\/$/, '')}${settingsPages[s]}">${m}</a>`),
    }))
  },
}
