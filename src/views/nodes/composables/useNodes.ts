import { onMounted, ref } from 'vue'
import { apiNodes } from '@/api/nodes'
import type { Node } from '@/types'

export function useNodes() {
  // Real and virtual node lists are paginated independently so switching tabs
  // preserves each tab's scroll position and pagination state. Both tabs fetch
  // from the same /admin/nodes endpoint with the matching `type` filter.
  const realNodes = ref<Node[]>([])
  const realLoading = ref(false)
  const realPage = ref(1)
  const realPageSize = ref(20)
  const realTotal = ref(0)

  const virtualNodes = ref<Node[]>([])
  const virtualLoading = ref(false)
  const virtualPage = ref(1)
  const virtualPageSize = ref(20)
  const virtualTotal = ref(0)

  const activeTab = ref<'real' | 'virtual'>('real')

  async function load() {
    // Load whichever tab is currently active. The other tab keeps its previous
    // items so we don't pay the network round-trip just to display the heading.
    if (activeTab.value === 'real') {
      await loadReal()
    } else {
      await loadVirtual()
    }
  }
  async function loadReal() {
    realLoading.value = true
    try {
      const { data } = await apiNodes.list(realPage.value, realPageSize.value, 'real')
      realNodes.value = data.items
      realTotal.value = data.total
    } finally {
      realLoading.value = false
    }
  }
  async function loadVirtual() {
    virtualLoading.value = true
    try {
      const { data } = await apiNodes.list(virtualPage.value, virtualPageSize.value, 'virtual')
      virtualNodes.value = data.items
      virtualTotal.value = data.total
    } finally {
      virtualLoading.value = false
    }
  }
  onMounted(load)

  function onRealSizeChange() {
    realPage.value = 1
    loadReal()
  }
  function onVirtualSizeChange() {
    virtualPage.value = 1
    loadVirtual()
  }
  function onTabChange() {
    // Switching to a tab we haven't loaded yet triggers a first fetch. If the
    // tab already has items (the user has visited it before), no-op so we keep
    // their scroll / page state.
    if (activeTab.value === 'real' && realNodes.value.length === 0 && realTotal.value === 0) {
      loadReal()
    } else if (activeTab.value === 'virtual' && virtualNodes.value.length === 0 && virtualTotal.value === 0) {
      loadVirtual()
    }
  }

  return {
    activeTab, onTabChange,
    realNodes, realLoading, realPage, realPageSize, realTotal, loadReal, onRealSizeChange,
    virtualNodes, virtualLoading, virtualPage, virtualPageSize, virtualTotal, loadVirtual, onVirtualSizeChange,
  }
}
