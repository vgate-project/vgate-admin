import type { CategoryDef } from './types'

export const subscriptionCat: CategoryDef = {
  key: 'subscription',
  label: 'Subscription',
  hint: 'Subscription link distribution. Applied immediately after save.',
  fields: [
    {
      key: 'sub.base_urls',
      label: 'Subscription Base URLs',
      desc: 'One base URL (origin, no path) per line, e.g. https://sub.example.com. Each time a user opens their subscription, a random entry is used to build the share/QR link (load distribution / anti-blocking). Leave empty to fall back to the request origin.',
      type: 'lines',
    },
  ],
}
