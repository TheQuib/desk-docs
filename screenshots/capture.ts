/**
 * Captures every shot in shots.ts from a running help desk into docs/public/screenshots/.
 *
 *   npm run screenshots                       all shots
 *   npm run screenshots -- ticket-assign      only these ids
 *   npm run screenshots -- --prune            also delete images no shot produces
 *
 * Settings come from screenshots/.env (copy .env.example).
 */
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import manifest from './shots.ts'
import type { Account, Shot, Step, Theme } from './types.ts'

const outDir = fileURLToPath(new URL('../docs/public/screenshots/', import.meta.url))
const failDir = fileURLToPath(new URL('./.failures/', import.meta.url))
const SCALE = 2 // Retina-sharp. Screenshot.vue displays images at half their pixel size.

const args = process.argv.slice(2)
const prune = args.includes('--prune')
const only = new Set(args.filter((a) => !a.startsWith('--')))

const baseUrl = process.env.DESK_URL
if (!baseUrl) fail('Set DESK_URL in screenshots/.env to the help desk to capture from.')

// ---- Check the manifest before opening a browser ----------------------------------------

const ids = new Set<string>()
for (const shot of manifest.shots) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(shot.id)) fail(`Shot id "${shot.id}" must be kebab case.`)
  if (ids.has(shot.id)) fail(`Shot id "${shot.id}" is used twice.`)
  ids.add(shot.id)
}
for (const id of only) if (!ids.has(id)) fail(`No shot with id "${id}" in shots.ts.`)

const shots = manifest.shots.filter((s) => only.size === 0 || only.has(s.id))
const defaultAccount = Object.keys(manifest.accounts)[0]
const accountOf = (s: Shot) => (s.as === undefined ? defaultAccount : s.as)

for (const name of new Set(shots.map(accountOf))) {
  if (name === null) continue
  const account = manifest.accounts[name]
  if (!account) fail(`Shot uses account "${name}", which isn't in accounts in shots.ts.`)
  if (!account.email || !account.password) fail(`Account "${name}" has no email or password. Fill them in in screenshots/.env.`)
}

// ---- Capture ----------------------------------------------------------------------------

const browser = await chromium.launch()
const sessions = new Map<string, BrowserContextOptions['storageState']>()
const counts = { new: 0, changed: 0, unchanged: 0 }
const failures: string[] = []
const produced = new Set<string>()
await mkdir(outDir, { recursive: true })
await rm(failDir, { recursive: true, force: true })

for (const shot of shots) {
  for (const theme of shot.themes ?? manifest.themes) {
    const file = theme === 'light' ? `${shot.id}.png` : `${shot.id}.${theme}.png`
    produced.add(file)
    const page = await openPage(browser, shot, theme)
    try {
      const png = await capture(page, shot)
      const old = await readFile(outDir + file).catch(() => null)
      if (old?.equals(png)) {
        counts.unchanged++
      } else {
        await writeFile(outDir + file, png)
        counts[old ? 'changed' : 'new']++
        console.log(`${old ? 'changed' : 'new    '}  ${file}`)
      }
    } catch (e) {
      await mkdir(failDir, { recursive: true })
      await page.screenshot({ path: failDir + file }).catch(() => {})
      failures.push(`${file}: ${brief(e)}`)
      console.log(`FAILED   ${file}`)
    } finally {
      await page.context().close()
    }
  }
}
await browser.close()

// ---- Report -----------------------------------------------------------------------------

if (only.size === 0) {
  const stale = (await readdir(outDir)).filter((f) => f.endsWith('.png') && !produced.has(f))
  for (const f of stale) {
    if (prune) await rm(outDir + f)
    console.log(`${prune ? 'deleted' : 'stale  '}  ${f}`)
  }
  if (stale.length && !prune) console.log('\nNo shot produces the stale images above. Run with --prune to delete them.')
}

console.log(`\n${counts.new} new, ${counts.changed} changed, ${counts.unchanged} unchanged, ${failures.length} failed.`)
if (failures.length) {
  console.log(`\n${failures.join('\n')}\n\nWhat the page looked like when each shot failed: screenshots/.failures/`)
  process.exit(1)
}

// ---- Helpers ----------------------------------------------------------------------------

async function openPage(browser: Browser, shot: Shot, theme: Theme): Promise<Page> {
  const name = accountOf(shot)
  const context = await browser.newContext({
    baseURL: baseUrl,
    viewport: shot.viewport ?? manifest.viewport,
    deviceScaleFactor: SCALE,
    colorScheme: theme,
    locale: 'en-US',
    timezoneId: manifest.timezone,
    reducedMotion: 'reduce',
    storageState: name === null ? undefined : await session(browser, name),
  })
  context.setDefaultTimeout(10_000)
  const page = await context.newPage()
  await page.clock.setFixedTime(new Date(manifest.now))
  return page
}

/** Signs in once per account and reuses the cookies for every later shot. */
async function session(browser: Browser, name: string) {
  if (!sessions.has(name)) {
    const context = await browser.newContext({ baseURL: baseUrl, viewport: manifest.viewport, locale: 'en-US', timezoneId: manifest.timezone })
    const page = await context.newPage()
    try {
      await run(page, manifest.login, manifest.accounts[name])
    } catch (e) {
      fail(`Couldn't sign in as "${name}": ${brief(e)}\nCheck login in shots.ts and the account in screenshots/.env.`)
    }
    sessions.set(name, await context.storageState())
    await context.close()
  }
  return sessions.get(name)
}

async function capture(page: Page, shot: Shot): Promise<Buffer> {
  await page.goto(shot.path)
  if (accountOf(shot) !== null) await page.locator(manifest.ready).waitFor({ state: 'visible' })
  await settle(page)
  await run(page, shot.before ?? [])
  await settle(page)

  const options = {
    animations: 'disabled',
    caret: 'hide',
    mask: [...manifest.mask, ...(shot.mask ?? [])].map((s) => page.locator(s)),
    maskColor: '#c9d1d3',
  } as const
  if (!shot.target) return page.screenshot(options)

  const target = page.locator(shot.target) // Strict: fails if the selector matches more than one element.
  await target.waitFor({ state: 'visible' })
  if (!shot.padding) return target.screenshot(options)

  await target.scrollIntoViewIfNeeded()
  const box = (await target.boundingBox())!
  const vp = page.viewportSize()!
  if (box.height > vp.height || box.width > vp.width) throw new Error(`Target is bigger than the ${vp.width}×${vp.height} viewport. Give this shot a larger viewport.`)
  const x = Math.max(0, box.x - shot.padding)
  const y = Math.max(0, box.y - shot.padding)
  const clip = {
    x,
    y,
    width: Math.min(vp.width, box.x + box.width + shot.padding) - x,
    height: Math.min(vp.height, box.y + box.height + shot.padding) - y,
  }
  return page.screenshot({ ...options, clip })
}

async function run(page: Page, steps: Step[], account?: Account) {
  const fill = (v: string) => v.replace('{email}', account?.email ?? '').replace('{password}', account?.password ?? '')
  for (const step of steps) {
    if ('goto' in step) await page.goto(step.goto)
    else if ('click' in step) await page.locator(step.click).click()
    else if ('clickIfVisible' in step) {
      const target = page.locator(step.clickIfVisible)
      // A toast can slide in and leave on its own, so a click that misses is fine.
      if (await target.waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false)) await target.click({ timeout: 5000 }).catch(() => {})
    }
    else if ('hover' in step) await page.locator(step.hover).hover()
    else if ('fill' in step) await page.locator(step.fill).fill(fill(step.value))
    else if ('select' in step) await page.locator(step.select).selectOption(step.value)
    else if ('press' in step) await page.keyboard.press(step.press)
    else if ('waitFor' in step) await page.locator(step.waitFor).waitFor({ state: 'visible' })
  }
}

/** Waits for requests, fonts and images to finish so nothing is half-loaded. */
async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {}) // Live updates can keep the network busy.
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => (i.onload = i.onerror = r))))
  })
}

/** Playwright's error without the call log, plus the selector it was waiting for. */
function brief(e: unknown) {
  const lines = (e as Error).message.split('\n')
  const waiting = lines.find((l) => l.includes('waiting for'))?.trim()
  return waiting ? `${lines[0]} (${waiting})` : lines[0]
}

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}
