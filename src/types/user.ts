export interface User {
  id: string
  credential: string // rotatable VLESS UUID in the subscription link / node push
  email: string
  username?: string
  level: number
  expire_at?: string
  quota_bytes: number
  traffic_quota_bytes?: number // active traffic-package / redemption bonus (added on top of base)
  package_used_bytes?: number // traffic already charged to packages / redemption grants (survives base resets)
  traffic_grants?: TrafficGrantView[] // active grants with per-grant remaining
  quota_reset_enabled: boolean
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  up_total: number
  down_total: number
  sub_token: string
  enabled: boolean
  email_verified?: boolean
  max_invites?: number
  last_traffic_at?: string // last node-reported traffic delta timestamp
  created_at: string
  updated_at: string
}

// TrafficGrantView mirrors model.TrafficGrant for the user-detail response.
export interface TrafficGrantView {
  id: string
  source: 'traffic_package' | 'redemption'
  source_id?: string
  name?: string
  quota_bytes: number
  used_bytes: number
}

export interface UserWithSubToken extends User {
  sub_token: string
}

export interface UserRequest {
  email: string
  username?: string | null
  level: number
  expire_at?: string | null
  quota_bytes: number
  quota_reset_enabled: boolean
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  enabled?: boolean
  max_invites?: number | null
}
