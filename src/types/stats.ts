export interface HourlyStat {
  hour: string
  up: number
  down: number
}

export interface OverviewStats {
  node_count: number
  node_online: number
  user_count: number
  online_users_24h: number
  up_24h: number
  down_24h: number
  series: HourlyStat[]
  order_count_24h: number
  order_amount_24h: number // cents

  // User health (cheap conditional counts)
  expiring_users_7d: number // expire_at set and within next 7d (incl. expired)
  quota_exhausted_users: number // quota_bytes>0 and used>=quota
  unverified_users: number // email_verified=false
  new_users_today: number // created since local midnight
  new_users_yesterday: number // created in [−48h, −24h) for DoD

  // Pending orders (status=pending)
  order_pending_count: number

  // Previous 24h values, for day-over-day (DoD) trend comparison
  up_24h_prev: number
  down_24h_prev: number
  online_users_24h_prev: number
  order_count_24h_prev: number
  order_amount_24h_prev: number
}
