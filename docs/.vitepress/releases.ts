// Parses docs/release-notes.md (the single source of truth, written by each desk
// release) into entries for the audience feeds and their sidebars.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { DefaultTheme } from 'vitepress'

export const releaseNotesFile = fileURLToPath(new URL('../release-notes.md', import.meta.url))

export type Audience = 'users' | 'admins'

export interface Release {
  label: string
  id: string
  date: string
  month: string
  tags: string[]
  body: string
}

export const feeds: Record<Audience, { link: string; title: string }> = {
  users: { link: '/using/whats-new', title: "What's new" },
  admins: { link: '/admin/whats-changed', title: "What's changed" },
}

/** Same slug as the <Update> component, so links work on every page. */
export const releaseId = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function parseReleases(src = readFileSync(releaseNotesFile, 'utf8')): Release[] {
  return [...src.matchAll(/<Update\s([^>]*)>([\s\S]*?)<\/Update>/g)].map(([, attrs, body]) => {
    const attr = (name: string) => attrs.match(new RegExp(`(?:^|\\s):?${name}=(["'])(.*?)\\1`))?.[2]
    const label = attr('label') ?? ''
    const date = attr('description') ?? ''
    return {
      label,
      id: releaseId(label),
      date,
      month: date.replace(/\s+\d{1,2},/, ''), // "November 26, 2026" -> "November 2026"
      tags: attr('tags') ? JSON.parse(attr('tags')!) : [],
      body: body.trim(),
    }
  })
}

/**
 * Tags apply to a whole release. Untagged releases are for everyone.
 * Users see everything except "Administrators only"; admins see anything that mentions them.
 */
export function inFeed(r: Release, audience: Audience) {
  if (audience === 'users') return !r.tags.includes('Administrators only')
  return r.tags.some((t) => /admin/i.test(t))
}

/** Sidebar group for a feed: releases grouped by month, all but the latest month collapsed. */
export function feedSidebar(audience: Audience | 'all'): DefaultTheme.SidebarItem[] {
  const link = audience === 'all' ? '/release-notes' : feeds[audience].link
  const months = new Map<string, DefaultTheme.SidebarItem[]>()
  for (const r of parseReleases()) {
    if (audience !== 'all' && !inFeed(r, audience)) continue
    if (!months.has(r.month)) months.set(r.month, [])
    months.get(r.month)!.push({ text: r.label, link: `${link}#${r.id}` })
  }
  return [...months].map(([text, items], i) => ({ text, items, collapsed: i > 0 }))
}
