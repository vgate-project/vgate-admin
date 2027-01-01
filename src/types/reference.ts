import type { Node } from './node'
import type { Page } from './common'
import type { User } from './user'
import type { Plan, TrafficPackage } from './plan'
import type { PaymentMethodInfo } from './order'

// AdminReference is the single payload returned by GET /admin/reference,
// bundling the static lookup lists reused across many admin views and dialogs
// (users, nodes, plans, traffic packages, payment methods).
export interface AdminReference {
  users: Page<User>
  nodes: Page<Node>
  plans: Plan[]
  traffic_packages: TrafficPackage[]
  payment_methods: PaymentMethodInfo[]
}
