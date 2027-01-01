// --- Orders (alipay purchases) ---
export type OrderStatus = 'pending' | 'paid' | 'closed'

export interface Order {
  id: string
  user_id: string
  user_email?: string // populated on admin listings only
  kind: string // plan | traffic
  plan_id?: string // omitted (omitempty) for non-plan orders
  plan_price_id?: string
  period?: string
  duration_days: number
  traffic_package_id?: string // omitted (omitempty) for non-traffic orders
  amount: number // cents
  status: OrderStatus
  platform?: string // payment gateway: alipay | manual | (future)
  out_trade_no: string
  trade_no?: string
  paid_at?: string
  expired_at?: string
  created_at: string
  updated_at: string
}

export interface CreateOrderRequest {
  kind: string // "plan" | "traffic"
  plan_id?: string
  plan_price_id?: string
  traffic_package_id?: string
  platform?: string // payment gateway; defaults to alipay
}

export interface AdminCreateOrderRequest {
  user_id: string
  kind: string
  plan_id?: string
  plan_price_id?: string
  traffic_package_id?: string
  platform?: string // payment gateway; defaults to alipay
}

export interface CreateOrderResponse {
  order: Order
  pay_url: string // QR content (alipay trade.precreate / wechat code_url) or redirect URL (stripe / paypal)
  // How to present pay_url to the user: "redirect" (open in browser),
  // "qr" (render pay_url as a QR code to scan, e.g. wechat NATIVE), or
  // "iap" (an in-app purchase completed inside a native app, e.g. Apple).
  pay_mode?: PaymentMethodMode
}

// Payment channel mode returned by the payment-methods endpoints.
export type PaymentMethodMode = 'redirect' | 'qr' | 'iap'

// A payment channel surfaced for the admin order-creation picker.
export interface PaymentMethodInfo {
  platform: string
  label: string
  mode: PaymentMethodMode
  enabled: boolean
  configured: boolean
}
