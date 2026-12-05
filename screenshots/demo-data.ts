/**
 * Fills an empty demo help desk with made-up clients, people and tickets, through desk's own screens.
 *
 *   npm run demo-data
 *
 * Needs the three accounts in screenshots/.env to exist already, with their roles set.
 * Refuses to run on a help desk that already has tickets.
 */
import { chromium, type Browser, type Page } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import manifest from './shots.ts'

// ---- The data ---------------------------------------------------------------------------
// Every name, address and domain is made up. Domains use .example, which is reserved and never real.

const clients = [
  { name: 'Harbor Dental', domain: 'harbordental.example', notes: 'Two practices. Patient imaging is critical during clinic hours.' },
  { name: 'Pinecrest Accounting', domain: 'pinecrestcpa.example', notes: 'Busiest from January to April.' },
  { name: 'Northgate Logistics', domain: 'northgate.example', notes: 'Warehouse runs two shifts, 6am to 10pm.' },
]

const locations = [
  { name: 'Downtown clinic', client: 'Harbor Dental', line1: '410 Alder Street', city: 'Portland', region: 'OR', postal: '97204', country: 'United States', tz: 'America/Los_Angeles', phone: '(503) 555-0148' },
  { name: 'Eastside clinic', client: 'Harbor Dental', line1: '2280 Division Street', city: 'Portland', region: 'OR', postal: '97202', country: 'United States', tz: 'America/Los_Angeles', phone: '(503) 555-0193' },
  { name: 'Head office', client: 'Pinecrest Accounting', line1: '1600 Larimer Street, Suite 300', city: 'Denver', region: 'CO', postal: '80202', country: 'United States', tz: 'America/Denver', phone: '(303) 555-0122' },
  { name: 'Warehouse', client: 'Northgate Logistics', line1: '9 Commerce Drive', city: 'Columbus', region: 'OH', postal: '43219', country: 'United States', tz: 'America/New_York', phone: '(614) 555-0177' },
]

/** Requesters at each client. They're added without an email, so they never sign in. */
const people = [
  { name: 'Marcus Lee', email: 'marcus.lee@harbordental.example' },
  { name: 'Elena Torres', email: 'elena.torres@pinecrestcpa.example' },
  { name: 'Ben Carter', email: 'ben.carter@northgate.example' },
  { name: 'Aisha Khan', email: 'aisha.khan@northgate.example' },
]

/** The client account (Priya Shah in screenshots/.env) joins this client. */
const clientAccountJoins = 'Harbor Dental'

type Status = 'Open' | 'In progress' | 'Awaiting reply' | 'On hold' | 'Resolved' | 'Closed'
type Priority = 'Low' | 'Normal' | 'High' | 'Urgent'
interface Ticket {
  title: string
  description: string
  category: string
  priority: Priority
  /** Who raises it: the client account, or staff on behalf of this email. */
  from: 'client' | string
  internal?: boolean
  /** Staff replies and notes, in order. */
  messages?: { text: string; note?: boolean; time?: string }[]
  assignTo?: 'admin' | 'staff'
  status?: Status
}

const tickets: Ticket[] = [
  {
    title: 'Printer in exam room 2 shows offline',
    description: 'The printer in exam room 2 says **offline** on every computer. We restarted it this morning. The front desk printer works fine.',
    category: 'Hardware', priority: 'Normal', from: 'client',
    messages: [{ text: "Thanks, Priya. I can see the printer dropped off the network overnight. I'm reassigning its address now and will confirm once it prints.", time: '20m' }],
    assignTo: 'staff', status: 'In progress',
  },
  {
    title: "Imaging software won't open after update",
    description: 'Since the update last night, the imaging software closes as soon as it opens. This is on both computers in the Eastside clinic.',
    category: 'Software', priority: 'High', from: 'client',
    messages: [{ text: 'Sorry about that. Does it show an error before it closes? A photo of the screen would help.' }],
    assignTo: 'staff', status: 'Awaiting reply',
  },
  {
    title: 'Email account for new hire',
    description: 'We have a new hygienist starting Monday, Dana Wells. She needs an email account and access to the schedule.',
    category: 'Account & Access', priority: 'Normal', from: 'marcus.lee@harbordental.example',
    messages: [{ text: "Dana's account is set up. She'll get a sign-in link at her personal address on Monday morning.", time: '15m' }],
    assignTo: 'staff', status: 'Resolved',
  },
  {
    title: 'VPN disconnects every few minutes',
    description: 'Working from home, the VPN drops every 5 to 10 minutes. I have to reconnect each time. Started this week.',
    category: 'Network', priority: 'High', from: 'elena.torres@pinecrestcpa.example',
    messages: [
      { text: 'Same symptoms as the router firmware issue at another client last month. Checking their firewall logs first.', note: true, time: '30m' },
      { text: "We've found a likely cause on the office firewall. I'll update you this afternoon." },
    ],
    assignTo: 'admin', status: 'In progress',
  },
  {
    title: 'Second monitor for reception',
    description: 'Could we get a second monitor for the reception desk? Our receptionist switches between the calendar and email all day.',
    category: 'Request', priority: 'Low', from: 'elena.torres@pinecrestcpa.example',
  },
  {
    title: "Warehouse scanner won't connect to Wi-Fi",
    description: 'Handheld scanner 4 will not join the warehouse Wi-Fi. The other scanners are fine. We are short one scanner on the morning shift.',
    category: 'Network', priority: 'Urgent', from: 'ben.carter@northgate.example',
    messages: [{ text: 'Scanner 4 is still on the old Wi-Fi password. Walking Ben through re-entering it by phone at 2pm.', note: true, time: '45m' }],
    assignTo: 'staff', status: 'In progress',
  },
  {
    title: 'Password reset for payroll system',
    description: "I'm locked out of the payroll system after too many attempts.",
    category: 'Account & Access', priority: 'Normal', from: 'aisha.khan@northgate.example',
    messages: [{ text: "I've unlocked your account and sent a reset link. Let us know if it doesn't arrive.", time: '10m' }],
    assignTo: 'staff', status: 'Closed',
  },
  {
    title: 'Laptop running slowly',
    description: 'My laptop takes several minutes to start and freezes when I have more than a few tabs open.',
    category: 'Hardware', priority: 'Low', from: 'aisha.khan@northgate.example',
    messages: [{ text: 'A new drive is on order. We will install it when it arrives, likely next week.' }],
    assignTo: 'admin', status: 'On hold',
  },
  {
    title: 'Shared drive is missing a folder',
    description: 'The "Carrier contracts" folder is gone from the shared drive. It was there on Friday.',
    category: 'General', priority: 'Normal', from: 'ben.carter@northgate.example',
  },
  {
    title: 'Replace UPS battery in Northgate server closet',
    description: 'The UPS self-test failed. Battery is 4 years old. Order a replacement and schedule a visit.',
    category: 'Hardware', priority: 'Normal', from: 'staff', internal: true,
    assignTo: 'admin', status: 'Open',
  },
]

// ---- Run --------------------------------------------------------------------------------

const baseUrl = process.env.DESK_URL
if (!baseUrl) fail('Set DESK_URL in screenshots/.env.')
for (const name of ['admin', 'staff', 'client']) {
  const a = manifest.accounts[name as keyof typeof manifest.accounts]
  if (!a?.email || !a?.password) fail(`Account "${name}" has no email or password in screenshots/.env.`)
}

const browser = await chromium.launch()
const admin = await signIn(browser, 'admin')
const staff = await signIn(browser, 'staff')
const client = await signIn(browser, 'client')

await admin.goto('/tickets')
await settle(admin)
if (!(await admin.getByText('No tickets here yet.').isVisible())) {
  fail('This help desk already has tickets. Demo data goes into an empty one only.')
}

step('Clients')
for (const c of clients) {
  await admin.goto('/settings/clients')
  await admin.locator('#client-name').fill(c.name)
  await admin.locator('#client-domains').fill(c.domain)
  await admin.locator('#client-notes').fill(c.notes)
  await admin.getByRole('button', { name: 'Add client' }).click()
  await admin.getByRole('cell', { name: c.name }).first().waitFor()
}

step('Locations')
for (const l of locations) {
  await admin.goto('/settings/locations')
  await admin.locator('#loc-name').fill(l.name)
  await admin.locator('#loc-client').selectOption({ label: l.client })
  await admin.locator('#loc-phone').fill(l.phone)
  await admin.locator('#loc-line1').fill(l.line1)
  await admin.locator('#loc-city').fill(l.city)
  await admin.locator('#loc-region').fill(l.region)
  await admin.locator('#loc-postal').fill(l.postal)
  await fillOrSelect(admin, '#loc-country', l.country)
  await fillOrSelect(admin, '#loc-tz', l.tz)
  await admin.getByRole('button', { name: 'Add location' }).click()
  await admin.getByRole('cell', { name: l.name }).first().waitFor()
}

step('People')
for (const p of people) {
  await admin.goto('/settings/users')
  await admin.getByRole('button', { name: 'Add someone' }).click()
  await admin.locator('#inv-email').fill(p.email)
  await admin.locator('#inv-name').fill(p.name)
  await admin.locator('#inv-role').selectOption('client')
  await admin.locator('#inv-notify').uncheck()
  await admin.getByRole('button', { name: 'Add without emailing' }).click()
  await admin.getByRole('dialog').waitFor({ state: 'hidden' })
}
await admin.goto('/settings/users')
await admin.getByText(manifest.accounts.client.email!).first().click()
await admin.locator('#edit-client').selectOption({ label: clientAccountJoins })
await settle(admin)

step('Tickets')
for (const t of tickets) {
  const raiser = t.from === 'client' ? client : staff
  await raiser.goto('/tickets/new')
  await raiser.locator('#title').fill(t.title)
  await raiser.locator('#category').selectOption({ label: t.category })
  await raiser.locator('#priority').selectOption({ label: t.priority })
  if (t.internal) await raiser.locator('#internal').check()
  else if (t.from !== 'client') await raiser.locator('#behalf').fill(t.from)
  await raiser.locator('#description').fill(t.description)
  await raiser.getByRole('button', { name: t.internal ? 'Create internal ticket' : 'Create ticket' }).click()
  await raiser.waitForURL(/\/tickets\/\d+$/)
  const path = new URL(raiser.url()).pathname

  const worker = t.assignTo === 'admin' ? admin : staff
  await worker.goto(path)
  await settle(worker)
  for (const m of t.messages ?? []) {
    const form = worker.getByRole('region', { name: 'Conversation' }).locator('form') // Named "Reply" or "Internal note".
    await openReply(worker)
    if (m.note) await form.getByRole('checkbox', { name: 'Internal note' }).check()
    await form.getByRole('combobox').fill(m.text)
    if (m.time) await form.getByRole('textbox', { name: 'Time spent' }).fill(m.time)
    await form.getByRole('button', { name: m.note ? 'Save note' : 'Send reply', exact: true }).click()
    await worker.getByText(m.text.slice(0, 40)).first().waitFor()
    await settle(worker)
  }
  const details = worker.getByRole('complementary', { name: 'Details' })
  if (!(await details.getByRole('combobox').first().isVisible())) await details.getByRole('button', { name: /^Details/ }).click()
  if (t.assignTo) await setDetail(worker, 'Unassigned', t.assignTo === 'admin' ? 'Jordan Avery' : 'Sam Rivera')
  if (t.status) await setDetail(worker, 'In progress', t.status)
  console.log(`  ${path}  ${t.title}`)
}

await browser.close()

// Screenshots freeze the clock a little after the data was made, so ticket ages read naturally.
// Keep it under an hour: a clock further ahead than that makes every sign-in look expired.
const now = new Date(Date.now() + 45 * 60 * 1000).toISOString()
const envFile = fileURLToPath(new URL('./.env', import.meta.url))
const envText = readFileSync(envFile, 'utf8')
writeFileSync(envFile, /^DESK_NOW=.*$/m.test(envText) ? envText.replace(/^DESK_NOW=.*$/m, `DESK_NOW=${now}`) : `${envText.trimEnd()}\nDESK_NOW=${now}\n`)
console.log(`\nDone. Screenshots now show the time as ${now} (DESK_NOW in screenshots/.env).`)

// ---- Helpers ----------------------------------------------------------------------------

async function signIn(browser: Browser, name: string): Promise<Page> {
  const account = manifest.accounts[name as keyof typeof manifest.accounts]
  const page = await (await browser.newContext({ baseURL: baseUrl, viewport: { width: 1280, height: 900 }, timezoneId: manifest.timezone })).newPage()
  page.setDefaultTimeout(15_000)
  await page.goto('/login')
  await page.locator('#email').fill(account.email!)
  await page.locator('#password').fill(account.password!)
  await page.locator('button[type="submit"]').click()
  await page.locator('nav[aria-label="Main"]:visible').waitFor().catch(() => fail(`Couldn't sign in as ${name}. Check screenshots/.env.`))
  return page
}

/** Opens the reply box. A click before the page finishes loading can be lost, so it tries again. */
async function openReply(page: Page) {
  const box = page.getByRole('form', { name: 'Reply' }).getByRole('combobox', { name: 'Reply' })
  for (let attempt = 0; attempt < 5 && !(await box.isVisible()); attempt++) {
    await page.getByRole('form', { name: 'Reply' }).getByRole('button', { name: /^Reply to/ }).click().catch(() => {})
    await box.waitFor({ timeout: 2000 }).catch(() => {})
  }
}

/** Sets one of the ticket's Details dropdowns, found by an option only it has. */
async function setDetail(page: Page, hasOption: string, value: string) {
  const select = page.getByRole('complementary', { name: 'Details' }).locator('select').filter({ has: page.locator('option', { hasText: hasOption }) })
  if ((await select.inputValue()) === value) return
  await select.selectOption({ label: value })
  await settle(page)
}

async function fillOrSelect(page: Page, selector: string, value: string) {
  const el = page.locator(selector)
  if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption({ label: value }).catch(() => el.selectOption(value))
  else await el.fill(value)
}

async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
}

function step(name: string) {
  console.log(name)
}

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}
