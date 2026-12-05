import type { Manifest } from './types.ts'

const env = process.env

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
  viewport: { width: 1280, height: 800 },
  themes: ['light', 'dark'],
  mask: [],

  shots: [
    // Example. Each shot becomes docs/public/screenshots/<id>.png.
    // {
    //   id: 'settings-outbound-email',
    //   path: '/settings/notifications',
    //   target: '[data-doc="outbound-email"]',
    //   padding: 16,
    // },
    // {
    //   id: 'ticket-assign-dialog',
    //   as: 'staff',
    //   path: '/tickets/1042',
    //   before: [{ click: 'role=button[name="Assign"]' }],
    //   target: 'role=dialog',
    //   mask: ['[data-doc="avatar"]'],
    // },
  ],
} satisfies Manifest
