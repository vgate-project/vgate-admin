import type { CategoryDef } from './types'

const telegramGeneralCat: CategoryDef = {
  key: 'telegram_general',
  label: 'General',
  hint: 'Bot connection and master switch.',
  fields: [
    {
      key: 'telegram.enabled',
      label: 'Enable Telegram Bot',
      desc: 'Master switch for the bot. Requires a valid bot token to actually start.',
      type: 'switch',
    },
    { key: 'telegram.bot_token', label: 'Bot Token', desc: 'Token from @BotFather. Treated as a secret.', type: 'textarea' },
    { key: 'telegram.bot_username', label: 'Bot Username', desc: 'The bot @username (without the leading @). Used to build the bind deep link shown to users.', type: 'text' },
    { key: 'telegram.user_bot_enabled', label: 'Enable User Bot', desc: 'When enabled, users may link their Telegram and use /status and /sub commands.', type: 'switch' },
  ],
}

const telegramAlertsCat: CategoryDef = {
  key: 'telegram_alerts',
  label: 'Alerts',
  hint: 'Which events trigger admin notifications and user broadcasts.',
  fields: [
    { key: 'telegram.alert_new_registration', label: 'New Registration', desc: 'Notify admins when a new user registers.', type: 'switch' },
    { key: 'telegram.alert_order_paid', label: 'Order Paid', desc: 'Notify admins when an order is paid.', type: 'switch' },
    { key: 'telegram.alert_node_up', label: 'Node Online', desc: 'Notify admins when a node comes back online.', type: 'switch' },
    { key: 'telegram.alert_node_down', label: 'Node Offline', desc: 'Notify admins when a node goes offline.', type: 'switch' },
    { key: 'telegram.alert_traffic_exceeded', label: 'Traffic Exceeded', desc: 'Notify admins once when a user exceeds their traffic quota.', type: 'switch' },
    { key: 'telegram.alert_announcement', label: 'Announcement', desc: 'Broadcast new announcements to opted-in users via Telegram.', type: 'switch' },
    { key: 'telegram.alert_ticket', label: 'Ticket Activity', desc: 'Notify admins when a ticket is opened or a user replies, so they can reply from Telegram by quoting the message.', type: 'switch' },
  ],
}

export const telegramCat: CategoryDef = {
  key: 'telegram',
  label: 'Telegram',
  hint: 'Telegram bot for admin alerts, user self-service, admin remote control and announcement broadcasts. Leave disabled if unused.',
  fields: [], // parent has no direct fields
  children: [telegramGeneralCat, telegramAlertsCat], // become sub-tabs
}
