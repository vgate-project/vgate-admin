export interface Admin {
  id: number
  username: string
  role: 'super_admin' | 'admin'
  created_at: string
  updated_at: string
}
