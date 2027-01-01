import type { TLSConfig, RealityConfig, VLESS } from './wire'

export type Network = 'tcp' | 'ws' | 'xhttp' | ''
export type Security = 'none' | 'tls' | 'reality'
export type Flow = '' | 'xtls-rprx-vision'

export interface Node {
  id: string
  name: string
  parent_id?: string | null
  parent_name?: string | null
  address: string
  port: number
  network: Network
  security: Security
  settings: Record<string, any> | null
  tls_settings?: TLSConfig | null
  reality_settings?: RealityConfig | null
  reality_sid?: string
  vless?: VLESS | null
  flow: Flow
  allow_insecure: boolean
  level: number
  traffic_multiplier?: number
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  idle_conn_timeout_seconds?: number
  token: string
  last_seen_at?: string
  online?: boolean
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface NodeWithToken extends Node {
  token: string
}

export interface NodeRequest {
  name: string
  parent_id?: string | null
  address: string
  port?: number
  network?: Network
  security?: Security
  settings?: Record<string, any> | null
  tls_settings?: TLSConfig | null
  reality_settings?: RealityConfig | null
  reality_sid?: string
  vless?: VLESS | null
  flow?: Flow
  level?: number
  allow_insecure?: boolean
  traffic_multiplier?: number
  speed_limit_up_bps?: number
  speed_limit_down_bps?: number
  idle_conn_timeout_seconds?: number
  enabled?: boolean // *bool on backend: omit = default true on create
}

export interface RealityKeyResponse {
  private_key: string
  public_key: string
}
