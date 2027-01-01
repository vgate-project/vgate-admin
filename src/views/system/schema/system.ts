import type { CategoryDef } from './types'

export const systemCat: CategoryDef = {
  key: 'system',
  label: 'System',
  hint: 'Core runtime, networking, logging and authentication-token settings. Applied immediately after save.',
  fields: [],
  children: [
    {
      key: 'general',
      label: 'General',
      hint: 'Site-wide display settings.',
      fields: [
        {
          key: 'site.name',
          label: 'Site Name',
          desc: 'Display name shown on the admin & user portals (login page, sidebar brand, browser tab title).',
          type: 'text',
        },
        {
          key: 'site.base_url',
          label: 'User Base URL',
          desc: 'Public base URL of the user SPA (e.g. https://user.example.com). Used to build the clickable email-verification link; leave empty to send the raw token only.',
          type: 'text',
        },
      ],
    },
    {
      key: 'server',
      label: 'Server',
      hint: 'HTTP server timeouts and request handling.',
      fields: [
        {
          key: 'server.read_timeout_secs',
          label: 'Read Timeout',
          desc: 'Maximum duration for reading the entire request, including the body. Unit: seconds.',
          type: 'number',
        },
        {
          key: 'server.write_timeout_secs',
          label: 'Write Timeout',
          desc: 'Maximum duration before timing out writes of the response; reset whenever a new request header is read. Unit: seconds.',
          type: 'number',
        },
      ],
    },
    {
      key: 'logging',
      label: 'Logging',
      hint: 'Log verbosity and output format.',
      fields: [
        {
          key: 'log.level',
          label: 'Log Level',
          type: 'select',
          options: [
            { label: 'trace', value: 'trace' },
            { label: 'debug', value: 'debug' },
            { label: 'info', value: 'info' },
            { label: 'warn', value: 'warn' },
            { label: 'error', value: 'error' },
          ],
        },
        {
          key: 'log.format',
          label: 'Log Format',
          type: 'select',
          options: [
            { label: 'text', value: 'text' },
            { label: 'json', value: 'json' },
          ],
        },
      ],
    },
    {
      key: 'cors',
      label: 'CORS',
      hint: 'Cross-origin request policy for the API.',
      fields: [
        {
          key: 'cors.allowed_origins',
          label: 'Allowed Origins',
          desc: 'One domain per entry; use * to allow all origins.',
          type: 'tags',
        },
      ],
    },
    {
      key: 'auth_tokens',
      label: 'Auth Tokens',
      hint: 'JWT access/refresh token lifetimes.',
      fields: [
        { key: 'jwt.access_ttl_secs', label: 'Access Token TTL', desc: 'Unit: seconds', type: 'number' },
        { key: 'jwt.refresh_ttl_secs', label: 'Refresh Token TTL', desc: 'Unit: seconds', type: 'number' },
      ],
    },
  ],
}
