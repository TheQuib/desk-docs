import type { Manifest, Step } from './types.ts'

const env = process.env
const tall = { width: 1024, height: 1200 }
// For tables that scroll sideways at 1024px.
const wide = { width: 1440, height: 1200 }

export default {
  login: [
    { goto: '/login' },
    { fill: '#email', value: '{email}' },
    { fill: '#password', value: '{password}' },
    { click: 'button[type="submit"]' },
    { waitFor: 'nav[aria-label="Main"]:visible' },
    // The "Updated: ..." banner changes every release. Closing it once keeps it out of every shot.
    { clickIfVisible: 'role=button[name="Dismiss"]' },
  ],

  ready: 'nav[aria-label="Main"]:visible',

  // One account per role. Leave each account's Appearance on "Match this device" so dark shots come out dark.
  accounts: {
    admin: { email: env.DESK_ADMIN_EMAIL, password: env.DESK_ADMIN_PASSWORD },
    staff: { email: env.DESK_STAFF_EMAIL, password: env.DESK_STAFF_PASSWORD },
    client: { email: env.DESK_CLIENT_EMAIL, password: env.DESK_CLIENT_PASSWORD },
  },

  // npm run demo-data sets DESK_NOW to just after the data it creates.
  now: env.DESK_NOW || '2026-03-10T10:30:00',
  timezone: 'America/New_York',
  viewport: { width: 1024, height: 800 },
  themes: ['light', 'dark'],
  mask: [],

  shots: [
    // Admin guide. Each shot becomes docs/public/screenshots/<id>.png.
    { id: 'admin-client-form', path: '/settings/clients', before: [{ click: 'role=button[name="Add client"]' }], target: 'role=dialog', viewport: tall },
    { id: 'admin-location-form', path: '/settings/locations', before: [{ click: 'role=button[name="Add location"]' }], target: 'role=dialog', viewport: tall },
    { id: 'admin-add-someone', path: '/settings/users', before: [{ click: 'role=button[name="Add someone"]' }], target: 'role=dialog' },
    { id: 'admin-edit-user', path: '/settings/users', before: [{ click: 'role=button[name=/^Priya Shah/]' }], target: 'role=dialog', viewport: tall },
    { id: 'admin-invitation-expiry', path: '/settings/users', before: [{ click: 'role=button[name="Invitation expiry"]' }], target: 'role=dialog' },
    { id: 'admin-lifecycle', path: '/settings/tickets/closing', target: section('Closing') },
    { id: 'admin-categories', path: '/settings/tickets', target: section('Categories'), viewport: wide },
    { id: 'admin-branding-preview', path: '/settings/branding', target: section('Preview') },
    // The Email tab: Outbound email, Sender and Test email.
    { id: 'admin-outbound-email', path: '/settings/notifications/email', target: '[data-tab="email"]', viewport: { width: 1024, height: 1600 } },
    { id: 'admin-push', path: '/settings/notifications/push', target: section('Push notifications') },
    { id: 'admin-inbound-email', path: '/settings/notifications/inbound', target: section('Inbound email') },
    { id: 'admin-notification-grid', path: '/settings/notifications', target: section('Who gets notified'), viewport: wide },
    // SLA setup keeps each step in the browser until "Turn on SLAs", so Next saves nothing.
    { id: 'admin-sla-setup', path: '/settings/slas', before: slaStep(0), target: 'main', viewport: { width: 1024, height: 640 } },
    { id: 'admin-working-hours', path: '/settings/slas', before: slaStep(0), target: 'role=region[name="Working hours"]', viewport: tall },
    { id: 'admin-holidays', path: '/settings/slas', before: [...slaStep(1), { click: 'role=button[name="Weekday rule"]' }], target: 'role=region[name="Holidays"]', viewport: tall },
    { id: 'admin-sla-targets', path: '/settings/slas', before: slaStep(2), target: 'role=region[name="Targets"]', viewport: tall },
    { id: 'admin-sla-reminders', path: '/settings/slas', before: slaStep(3), target: 'role=region[name="Reminders"]' },

    // Using desk. Whole window, so readers see where things are.
    { id: 'using-ticket-list', path: '/tickets', as: 'staff', viewport: { width: 1024, height: 820 } },
    { id: 'using-ticket-page', path: '/tickets/1003', as: 'staff' },
    { id: 'using-new-ticket', path: '/tickets/new', as: 'client', viewport: { width: 1024, height: 720 } },
    { id: 'using-account', path: '/settings/account', as: 'staff' },
  ],
} satisfies Manifest

/** Opens SLA setup at a step: 0 is Working hours, 3 is Reminders. Uses the browser's time zone, so every run matches. */
function slaStep(n: number): Step[] {
  const steps: Step[] = [{ clickIfVisible: 'role=button[name=/^Use this browser/]' }]
  for (let i = 0; i < n; i++) steps.push({ click: i === 1 ? 'role=button[name="Skip"]' : 'role=button[name="Next"]' })
  return steps
}

/** A group of settings, with its title and card, found by its name. */
function section(title: string) {
  return `role=region[name="${title}"s]`
}
