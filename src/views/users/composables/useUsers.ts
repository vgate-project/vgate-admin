import { onMounted, ref } from 'vue'
import {apiUsers} from '@/api/users'
import type {User} from '@/types'

export function useUsers() {
  const users = ref<User[]>([])
  const loading = ref(false)
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // Filter + sort state (applied server-side via /admin/users query params).
  const search = ref('')
  const enabledFilter = ref<'' | 'true' | 'false'>('')
  const sortBy = ref('')
  const sortOrder = ref<'asc' | 'desc'>('desc')

  async function load() {
    loading.value = true
    try {
      const {data} = await apiUsers.list(page.value, pageSize.value, {
        search: search.value.trim(),
        enabled: enabledFilter.value,
        sort_by: sortBy.value,
        order: sortOrder.value,
      })
      users.value = data.items
      total.value = data.total
    } finally {
      loading.value = false
    }
  }

  onMounted(load)

  function onSizeChange() {
    page.value = 1
    load()
  }

  // Any filter change resets to the first page and reloads.
  function onFilterChange() {
    page.value = 1
    load()
  }

  function resetFilters() {
    search.value = ''
    enabledFilter.value = ''
    onFilterChange()
  }

  // Element Plus emits prop/order; map to server sort_by/order and reload.
  function onSortChange({prop, order}: { prop: string | null; order: string | null }) {
    if (!order || !prop) {
      sortBy.value = ''
      sortOrder.value = 'desc'
    } else {
      sortBy.value = prop
      sortOrder.value = order === 'ascending' ? 'asc' : 'desc'
    }
    load()
  }

  return {
    users, loading, page, pageSize, total, search, enabledFilter,
    load, onSizeChange, onFilterChange, resetFilters, onSortChange,
  }
}
