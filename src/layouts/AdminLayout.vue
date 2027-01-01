<script setup lang="ts">
import { usePolling } from '@/composables/usePolling'
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { ElAside, ElDrawer } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useTicketStore } from '@/stores/ticket'
import TicketDot from '@/components/TicketDot.vue'
import {
  Clock,
  Connection,
  ChatDotRound,
  ChatLineRound,
  DataLine,
  Expand,
  Fold,
  Goods,
  Odometer,
  Promotion,
  Setting,
  Ticket,
  Tickets,
  User,
  UserFilled
} from "@element-plus/icons-vue";

const auth = useAuthStore()
const app = useAppStore()
const ticket = useTicketStore()
const route = useRoute()
const router = useRouter()

// Poll the unread-ticket count on a fixed interval instead of re-fetching on
// every navigation (router.afterEach), which fired a request per route change.
const unreadPoll = usePolling(60000)
onMounted(() => {
  app.loadSiteName()
  unreadPoll.start(signal => ticket.refresh(signal), { immediate: true })
})

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
const narrowScreen = window.matchMedia('(max-width: 760px)')
const mobile = ref(narrowScreen.matches)
const drawerOpen = ref(false)
const collapsed = computed(() => !mobile.value && app.sidebarCollapsed)

function resizeNavigation() {
  mobile.value = narrowScreen.matches
  drawerOpen.value = false
}

onMounted(() => narrowScreen.addEventListener('change', resizeNavigation))
onBeforeUnmount(() => narrowScreen.removeEventListener('change', resizeNavigation))
</script>

<template>
  <div class="console">
    <header class="topbar">
      <el-button v-if="mobile" text aria-label="Open navigation" @click="drawerOpen = true">
        <el-icon><Expand /></el-icon>
      </el-button>
      <router-link class="brand" to="/">
        <img src="/favicon.svg" alt="" />
        <span>{{ app.siteName }}</span>
      </router-link>
      <span class="username" :title="auth.username">{{ auth.username }}</span>
      <el-button text title="Sign out" aria-label="Sign out" @click="onLogout">
        <el-icon><SwitchButton /></el-icon>
      </el-button>
    </header>
    <el-container class="layout">
      <component
        :is="mobile ? ElDrawer : ElAside"
        v-bind="mobile
          ? { modelValue: drawerOpen, direction: 'ltr', size: 'min(285px, 86vw)', withHeader: false, title: 'Navigation' }
          : { width: collapsed ? '72px' : '236px' }"
        class="aside"
        @update:model-value="drawerOpen = $event"
      >
        <nav class="sidebar" aria-label="Main">
          <div v-if="mobile" class="drawer-title">
            Navigation
            <el-button text aria-label="Close navigation" @click="drawerOpen = false">
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          <el-menu
            mode="vertical"
            :collapse="collapsed"
            :collapse-transition="false"
            router
            @select="drawerOpen = false"
            :default-active="route.path"
            class="nav"
          >
            <el-menu-item index="/dashboard">
              <el-icon><Odometer /></el-icon>
              <template #title>Dashboard</template>
            </el-menu-item>
            <el-menu-item index="/nodes">
              <el-icon><Connection /></el-icon>
              <template #title>Nodes</template>
            </el-menu-item>
            <el-menu-item index="/traffic">
              <el-icon><DataLine /></el-icon>
              <template #title>Traffic</template>
            </el-menu-item>
            <el-menu-item index="/users">
              <el-icon><User /></el-icon>
              <template #title>Users</template>
            </el-menu-item>
            <el-menu-item index="/invites">
              <el-icon><Promotion /></el-icon>
              <template #title>Invite Codes</template>
            </el-menu-item>
            <el-menu-item index="/redemption-codes">
              <el-icon><Ticket /></el-icon>
              <template #title>Redemption Codes</template>
            </el-menu-item>
            <el-menu-item v-if="auth.isSuperAdmin" index="/admins">
              <el-icon><UserFilled /></el-icon>
              <template #title>Admins</template>
            </el-menu-item>
            <el-menu-item index="/messaging">
              <el-icon><ChatDotRound /></el-icon>
              <template #title>Messaging</template>
            </el-menu-item>
            <el-menu-item v-if="auth.isSuperAdmin" index="/plans">
              <el-icon><Goods /></el-icon>
              <template #title>Products</template>
            </el-menu-item>
            <el-menu-item index="/orders">
              <el-icon><Tickets /></el-icon>
              <template #title>Orders</template>
            </el-menu-item>
            <el-menu-item index="/tickets">
              <el-icon><ChatLineRound /></el-icon>
              <template #title>Tickets<TicketDot /></template>
            </el-menu-item>
            <el-menu-item v-if="auth.isSuperAdmin" index="/jobs">
              <el-icon><Clock /></el-icon>
              <template #title>Scheduled Jobs</template>
            </el-menu-item>
            <el-menu-item v-if="auth.isSuperAdmin" index="/system-config">
              <el-icon><Setting /></el-icon>
              <template #title>System Config</template>
            </el-menu-item>
            <el-menu-item index="/settings">
              <el-icon><Setting /></el-icon>
              <template #title>Settings</template>
            </el-menu-item>
          </el-menu>
          <div v-if="!mobile" class="aside-footer">
            <el-button
              text
              :title="collapsed ? 'Expand' : 'Collapse'"
              :aria-label="collapsed ? 'Expand navigation' : 'Collapse navigation'"
              @click="app.toggleSidebar()"
            >
              <el-icon><component :is="collapsed ? 'Expand' : 'Fold'" /></el-icon>
              <span v-if="!collapsed">Collapse</span>
            </el-button>
          </div>
        </nav>
      </component>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<style scoped>
.console {
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color-page);
}
.layout { min-height: 0; }
.topbar, .brand, .drawer-title {
  display: flex;
  align-items: center;
  gap: 10px;
  background: white;
}
.topbar {
  padding: 14px 28px;
  border-bottom: 1px solid var(--el-border-color-light);
}
.brand {
  min-width: 0;
  font-size: 21px;
  font-weight: 700;
  color: inherit;
  text-decoration: none;
}
.brand img { width: 36px; height: 36px; }
.brand span, .username {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.username {
  margin-left: auto;
  max-width: 35%;
  font-size: 14px;
  color: var(--el-text-color-regular);
}
.topbar .el-button, .drawer-title .el-button { padding: 8px; font-size: 19px; }
.drawer-title { padding: 14px 18px; justify-content: space-between; font-weight: 600; }
.aside {
  border-right: 1px solid var(--el-border-color-light);
  background: white;
}
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.nav {
  flex: 1;
  overflow-y: auto;
  border: 0;
  padding: 20px 12px;
  box-sizing: border-box;
  scrollbar-width: thin;
  --el-menu-item-height: 44px;
  --el-menu-base-level-padding: 12px;
  --el-menu-text-color: var(--el-text-color-secondary);
  --el-menu-hover-bg-color: var(--el-fill-color-light);
}
.nav .el-menu-item {
  margin-bottom: 4px;
  border-radius: 9px;
  gap: 4px;
}
.nav .el-menu-item.is-active {
  background: var(--el-color-primary-light-9);
  font-weight: 600;
}
.nav.el-menu--collapse { width: 72px; }
.aside-footer {
  border-top: 1px solid var(--el-border-color-light);
  padding: 12px;
}
.aside-footer .el-button { width: 100%; gap: 8px; }
.main { padding: clamp(18px, 2.4vw, 36px); }
@media (max-width: 760px) {
  .main { padding: 16px 12px; }
  .main :deep(h2) { font-size: 21px; }
  .topbar { padding: 10px; gap: 6px; }
  .brand { font-size: 18px; gap: 6px; }
  .brand img { width: 30px; height: 30px; }
  .nav { padding-top: 0; }
}
</style>
