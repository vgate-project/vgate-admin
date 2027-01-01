// --- Email ---
export type EmailRecipients = 'all' | 'active' | 'ids'

export interface SendEmailRequest {
  recipients: EmailRecipients
  user_ids?: string[]
  subject: string
  body: string
  create_announcement?: boolean
  pinned?: boolean
}
