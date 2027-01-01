// --- Plans (purchasable products) ---
export interface PlanPrice {
  period: string // month | quarter | half_year | year
  price: number // cents
  duration_days?: number
  sort?: number
  enabled?: boolean
}

export interface Plan {
  id: string
  name: string
  display_name?: string // optional gateway product name; empty ⇒ template/default
  quota_bytes: number
  description: string
  level: number
  enabled: boolean
  // AllowRenewOffShelf lets the plan's current owner renew it after the plan is
  // disabled (off-shelf). New users can never purchase an off-shelf plan.
  allow_renew_off_shelf?: boolean
  // Per-user speed cap delivered by this plan (bytes/sec, 0 = unlimited).
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  prices?: PlanPrice[]
  created_at: string
  updated_at: string
}

export interface PlanRequest {
  name: string
  display_name?: string
  quota_bytes: number
  description?: string
  level?: number
  enabled?: boolean
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  allow_renew_off_shelf?: boolean
  prices: PlanPrice[]
}

// --- Traffic packages (one-time traffic add-ons) ---
export interface TrafficPackage {
  id: string
  name: string
  display_name?: string // optional gateway product name; empty ⇒ template/default
  price: number // cents
  quota_bytes: number
  description: string
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface TrafficPackageRequest {
  name: string
  display_name?: string
  price: number // cents
  quota_bytes: number
  description?: string
  enabled?: boolean
}
