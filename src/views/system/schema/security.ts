import type { CategoryDef } from './types'

export const securityCat: CategoryDef = {
  key: 'security',
  label: 'Security',
  hint: 'Anti-abuse and bot-challenge controls.',
  fields: [],
  children: [
    {
      key: 'captcha',
      label: 'Captcha',
      hint: 'Cloudflare Turnstile settings. When disabled (default), no challenge is required anywhere.',
      fields: [
        {
          key: 'captcha.turnstile_enabled',
          label: 'Enable Turnstile',
          desc: 'When enabled, the login, register, email-verify and admin-login endpoints require a solved Turnstile challenge.',
          type: 'switch',
        },
        {
          key: 'captcha.turnstile_site_key',
          label: 'Site Key',
          desc: 'Public Turnstile widget key (rendered in the user SPA).',
          type: 'text',
        },
        {
          key: 'captcha.turnstile_secret_key',
          label: 'Secret Key',
          desc: 'Server-side secret used to verify challenge tokens with Cloudflare. Keep this confidential.',
          type: 'text',
        },
      ],
    },
  ],
}
