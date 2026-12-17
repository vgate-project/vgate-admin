<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { apiAuth } from '@/api/auth'
import type { AdminConfig } from '@/types/auth'

const auth = useAuthStore()
const app = useAppStore()
const router = useRouter()
const route = useRoute()

const form = ref({ username: '', password: '' })
const loading = ref(false)

// Public login-page settings, fetched once so we know whether to render the
// captcha widget. Defaults to disabled when the fetch fails (non-critical).
const config = ref<AdminConfig | null>(null)
const captchaEnabled = ref(false)

async function loadConfig() {
  try {
    const { data } = await apiAuth.getConfig()
    config.value = data
    captchaEnabled.value = !!data.captcha_enabled
    app.siteName = data.site_name || 'VGate'
    document.title = app.siteName
  } catch {
    config.value = null
    captchaEnabled.value = false
  }
}
onMounted(loadConfig)

// ---- Cloudflare Turnstile ----
// Only the login form is shown here, so we keep a single active widget and
// (re)mount it whenever captcha availability changes.
const captchaToken = ref('')
const captchaEl = ref<HTMLElement | null>(null)
let activeWidgetId: number | null = null

function resetCaptcha() {
  captchaToken.value = ''
  if (activeWidgetId !== null && (window as any).turnstile) {
    ;(window as any).turnstile.reset(activeWidgetId)
    activeWidgetId = null
  }
}

function renderCaptcha() {
  const el = captchaEl.value
  const sitekey = config.value?.captcha_site_key
  if (!el || !(window as any).turnstile || !sitekey) return
  activeWidgetId = (window as any).turnstile.render(el, {
    sitekey,
    size: el.clientWidth < 300 ? 'compact' : 'normal',
    callback: (token: string) => {
      captchaToken.value = token
    },
    'expired-callback': () => {
      captchaToken.value = ''
    },
    'error-callback': () => {
      captchaToken.value = ''
    },
  })
}

let turnstileLoading = false
function ensureTurnstile(cb: () => void) {
  if ((window as any).turnstile) {
    cb()
    return
  }
  if (turnstileLoading) return
  turnstileLoading = true
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
  s.async = true
  s.defer = true
  s.onload = () => cb()
  document.head.appendChild(s)
}

// When captcha becomes enabled, mount the widget.
watch(captchaEnabled, async (enabled) => {
  captchaToken.value = ''
  activeWidgetId = null
  if (!enabled) return
  await nextTick()
  ensureTurnstile(renderCaptcha)
})

async function onSubmit() {
  if (loading.value) return
  if (!form.value.username || !form.value.password) {
    ElMessage.warning('Please enter your username and password')
    return
  }
  if (captchaEnabled.value && !captchaToken.value) {
    ElMessage.warning('Please complete the captcha')
    return
  }
  loading.value = true
  try {
    await auth.login(form.value.username, form.value.password, captchaToken.value || undefined)
    const redirect = (route.query.redirect as string) || '/dashboard'
    await router.push(redirect)
  } catch {
    // error already toasted by the http interceptor; force a fresh challenge.
    resetCaptcha()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <header class="wordmark">
      <img src="/favicon.svg" width="36" height="36" alt="" />
      {{ app.siteName }}
    </header>
    <div class="auth-grid">
      <div class="island" aria-hidden="true">{{ app.siteName }}</div>
      <section class="panel">
        <h1>Admin sign in</h1>
        <p>Sign in to manage {{ app.siteName }}.</p>

        <el-form @submit.prevent="onSubmit" label-position="top">
          <el-form-item label="Username">
            <el-input v-model="form.username" prefix-icon="User" autofocus placeholder="Enter your username" autocomplete="username" />
          </el-form-item>
          <el-form-item label="Password">
            <el-input
              v-model="form.password"
              prefix-icon="Lock" type="password"
              show-password
              placeholder="Enter your password"
              autocomplete="current-password"
            />
          </el-form-item>
          <div v-if="captchaEnabled" ref="captchaEl" class="captcha-box"></div>
          <el-button type="primary" :loading="loading" native-type="submit">
            Sign in <el-icon><Right /></el-icon>
          </el-button>
        </el-form>
      </section>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  --island-background:
    repeating-radial-gradient(ellipse at 115% 120%, transparent 0 15px, #ffffff38 16px 17px, transparent 18px 23px),
    var(--sea-gradient);
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
}
.wordmark {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 3.6%;
  font-size: 21px;
  font-weight: 700;
  overflow-wrap: anywhere;
  border-bottom: 1px solid var(--el-border-color-light);
}
.auth-grid {
  flex: 1 0 auto;
  display: grid;
  grid-template-columns: 46% 54%;
}
.island {
  display: flex;
  align-items: center;
  padding: 0 16%;
  background: var(--island-background);
  color: white;
  font-size: clamp(48px, 5.5vw, 90px);
  font-weight: 750;
  letter-spacing: -.04em;
  overflow-wrap: anywhere;
}
.panel {
  width: min(390px, 82%);
  min-width: 0;
  margin: auto;
  padding: 40px 0;
}
h1 {
  font-size: clamp(30px, 3vw, 38px);
  letter-spacing: -.04em;
  margin: 0;
}
p {
  margin: 10px 0 32px;
  color: #607181;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.panel :deep(.el-form-item) { margin-bottom: 20px; }
.panel :deep(.el-form-item__label) { font-weight: 550; color: #263c49; }
.panel :deep(.el-input__wrapper) { min-height: 46px; padding-inline: 14px; background: var(--el-fill-color-light); }
.panel :deep(.el-input__prefix) { font-size: 18px; color: #708593; }
.panel :deep(.el-input__inner) { font-size: 16px; }
.panel .el-button {
  width: 100%;
  height: 48px;
  font-weight: 600;
  font-size: 16px;
  margin-top: 6px;
}
.panel .el-button .el-icon { margin-left: 10px; }
.captcha-box { margin-bottom: 18px; }
@media (max-width: 760px) {
  .wordmark { padding: 12px 18px; }
  .auth-grid {
    display: flex;
    padding: 20px 12px;
    background: var(--island-background);
  }
  .island { display: none; }
  .panel {
    background: white;
    width: min(100%, 420px);
    box-sizing: border-box;
    border-radius: 14px;
    padding: 28px clamp(14px, 5vw, 26px);
  }
  p { margin-bottom: 22px; }
}
</style>
