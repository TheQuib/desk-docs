/**
 * Selectors are Playwright selectors. Prefer, in order:
 *   [data-doc="ticket-assign"]        a hook added in desk for the docs
 *   role=button[name="Save"]          role and accessible name (matches the app's label)
 *   text=Outbound email               visible text
 * Avoid CSS classes: they change with restyles.
 */
export type Selector = string

/** One thing to do on the page before the screenshot. Values may use {email} and {password}. */
export type Step =
  | { goto: string }
  | { click: Selector }
  /** Clicks only if it shows up within 2 seconds, such as a banner that isn't always there. */
  | { clickIfVisible: Selector }
  | { hover: Selector }
  | { fill: Selector; value: string }
  | { select: Selector; value: string }
  | { press: string }
  | { waitFor: Selector }

export type Theme = 'light' | 'dark'

export interface Shot {
  /** File name and the id pages use: <Screenshot id="..." />. Kebab case, never reused for a different view. */
  id: string
  /** Page to open, relative to the help desk's address. */
  path: string
  /** Account to sign in as. Defaults to the first account in `accounts`. Use null to stay signed out. */
  as?: string | null
  /** Steps to run after the page loads, such as opening a dialog. */
  before?: Step[]
  /** Element to capture. Leave out to capture the whole viewport. */
  target?: Selector
  /** Extra space around `target`, in CSS pixels. */
  padding?: number
  /** Elements to cover with a flat block, such as avatars or anything that changes between runs. */
  mask?: Selector[]
  /** Viewport size for this shot. */
  viewport?: { width: number; height: number }
  /** Themes to capture. Defaults to `themes` in the manifest. */
  themes?: Theme[]
}

export interface Account {
  email: string | undefined
  password: string | undefined
}

export interface Manifest {
  /** Signs in from a signed-out page. Runs once per account; the session is reused for every shot. */
  login: Step[]
  /** Shown once a signed-in page has loaded. Signed-in shots wait for it, so a loading screen is never captured. */
  ready: Selector
  /** Demo accounts, keyed by name. Fill in the values in screenshots/.env. */
  accounts: Record<string, Account>
  /** Every shot's clock reads this time, so dates and "2 hours ago" never change. */
  now: string
  timezone: string
  viewport: { width: number; height: number }
  themes: Theme[]
  /** Covered in every shot. */
  mask: Selector[]
  shots: Shot[]
}
