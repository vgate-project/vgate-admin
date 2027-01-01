import type { CategoryDef } from './types'

export const emailCat: CategoryDef = {
  key: 'email',
  label: 'Email',
  hint: 'Outbound mail provider for registration verification and admin broadcast emails. Leave disabled if unused.',
  fields: [],
  children: [
    {
      key: 'general',
      label: 'General',
      hint: 'Pick the mail backend, the master switch, and the shared From address used by both SMTP and Resend. Applied after save.',
      fields: [
        {
          key: 'email.provider',
          label: 'Mail Provider',
          desc: 'smtp = traditional SMTP server; resend = Resend API. Applied after save.',
          type: 'select',
          options: [
            { label: 'SMTP', value: 'smtp' },
            { label: 'Resend', value: 'resend' },
          ],
        },
        {
          key: 'email.enabled',
          label: 'Enable Email',
          desc: 'Master switch for outbound mail (verification is skipped when disabled).',
          type: 'switch',
        },
        {
          key: 'email.from',
          label: 'From Address',
          desc: 'Sender address shown to recipients (e.g. noreply@vgate.io). Shared by SMTP and Resend; for Resend it must be a verified domain.',
          type: 'text',
        },
        {
          key: 'email.from_name',
          label: 'From Name',
          desc: 'Optional display name shown next to the address, e.g. "VGate" → "VGate" <noreply@vgate.io>.',
          type: 'text',
        },
      ],
    },
    {
      key: 'smtp',
      label: 'SMTP',
      hint: 'Outbound mail server configuration (used when Provider = SMTP).',
      fields: [
        { key: 'email.smtp_host', label: 'SMTP Host', type: 'text' },
        { key: 'email.smtp_port', label: 'SMTP Port', desc: '587 (starttls) / 465 (ssl) / 25 (none)', type: 'number' },
        {
          key: 'email.smtp_security',
          label: 'Security',
          type: 'select',
          options: [
            { label: 'none', value: 'none' },
            { label: 'starttls', value: 'starttls' },
            { label: 'ssl', value: 'ssl' },
          ],
        },
        { key: 'email.smtp_user', label: 'SMTP User', desc: 'Empty = no authentication', type: 'text' },
        { key: 'email.smtp_pass', label: 'SMTP Password', type: 'text' },
      ],
    },
    {
      key: 'resend',
      label: 'Resend',
      hint: 'Resend API configuration (used when Provider = Resend). Requires a verified From domain at resend.com.',
      fields: [
        {
          key: 'email.resend_api_key',
          label: 'Resend API Key',
          desc: 'API key from the Resend dashboard. Treated as a secret.',
          type: 'textarea',
        },
      ],
    },
  ],
}
