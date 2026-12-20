import { defineStore } from 'pinia'
import { apiTickets } from '@/api/tickets'

// Tracks how many tickets have an unread user reply, powering the red dot on
// the Tickets sidebar item. The read state is global across all admins.
export const useTicketStore = defineStore('ticket', {
  state: () => ({
    unreadCount: 0 as number,
  }),
  actions: {
    async refresh(signal?: AbortSignal) {
      try {
        const { data } = await apiTickets.unread(signal)
        if (signal?.aborted) return
        this.unreadCount = data.count
      } catch (error) {
        if (signal) throw error
        /* non-fatal: a transient failure must not break the app shell */
      }
    },
  },
})
