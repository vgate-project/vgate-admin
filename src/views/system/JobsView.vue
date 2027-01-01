<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { apiJobs, type Job, type JobRun } from '@/api/jobs'
import { usePolling } from '@/composables/usePolling'

const labels: Record<string, string> = {
  'order.close_expired': 'Close expired orders',
  'stats.cleanup': 'Clean up old statistics',
  'quota.reset': 'Monthly quota check',
  'telegram.reconcile': 'Sync Telegram settings',
  'node.monitor': 'Monitor node availability',
  'traffic.alert': 'Traffic limit alerts',
  'traffic.reminder': 'Usage reminders',
}
const jobs = ref<Job[]>([])
const history = ref<JobRun[]>([])
const selected = ref('')
const visible = ref(false)
const stale = ref(false)
const pending = ref('')
const poll = usePolling(5000)
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
function date(value?: string) {
  return value ? new Date(value).toLocaleString() : '—'
}
function refresh() {
  poll.start(async signal => {
    try {
      const { data } = await apiJobs.list(signal)
      if (signal.aborted) return
      jobs.value = data
      if (visible.value) {
        const result = await apiJobs.history(selected.value, signal)
        if (!signal.aborted) history.value = result.data
      }
      if (!signal.aborted) stale.value = false
    } catch (err) {
      if (!signal.aborted) stale.value = true
      throw err
    }
  }, { immediate: true })
}
refresh()
function showHistory(job: Job) {
  selected.value = job.name
  history.value = []
  visible.value = true
  refresh()
}
async function run(job: Job) {
  const check = job.name === 'quota.reset'
  const message = check
    ? 'Only overdue quotas will reset. Current periods will stay unchanged.'
    : 'This runs the live job immediately, including any eligible notifications or updates.'
  if (!await ElMessageBox.confirm(message, labels[job.name], {
    confirmButtonText: check ? 'Check now' : 'Run now', cancelButtonText: 'Cancel'
  }).then(() => true, () => false)) return
  pending.value = job.name
  try {
    await apiJobs.run(job.name)
    ElMessage.success('Request accepted')
  } catch {
    // HTTP errors are displayed by the shared interceptor.
  } finally {
    pending.value = ''
    refresh()
  }
}
</script>

<template>
  <section>
    <header>
      <div>
        <h2>Scheduled Jobs</h2>
        <small>Times shown in {{ zone }} · Refreshes every 5 seconds</small>
      </div>
      <el-button :icon="Refresh" @click="refresh">Refresh</el-button>
    </header>
    <el-alert v-if="stale" title="Unable to refresh. Results may be outdated." type="warning" :closable="false" />
    <el-card shadow="never">
      <el-table :data="jobs" row-key="name" empty-text="No jobs available">
        <el-table-column label="Job / schedule" min-width="215">
          <template #default="{ row }">
            <strong>{{ labels[row.name] || row.name }}</strong>
            <small>{{ row.schedule }}</small>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="108">
          <template #default="{ row }">
            <el-tag :type="row.running ? 'primary' : row.last?.error ? 'danger' : row.last ? 'success' : 'info'">
              {{ row.running ? 'Running' : row.last?.error ? 'Failed' : row.last ? 'Success' : 'Waiting' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Last started" min-width="186">
          <template #default="{ row }">
            {{ date(row.last?.started) }}
            <small v-if="row.last">{{ row.last.duration_ms }} ms · {{ row.last.trigger }}</small>
          </template>
        </el-table-column>
        <el-table-column label="Next run" min-width="186">
          <template #default="{ row }">{{ row.running ? '—' : date(row.next) }}</template>
        </el-table-column>
        <el-table-column label="Actions" width="174">
          <template #default="{ row }">
            <el-button link type="primary" @click="showHistory(row as Job)">History</el-button>
            <el-button size="small" :disabled="row.running || !!pending" :loading="pending === row.name" @click="run(row as Job)">
              {{ row.name === 'quota.reset' ? 'Check now' : row.last?.error ? 'Retry' : 'Run now' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="visible" :title="labels[selected]" width="650px">
      <p>Last 20 runs. After a restart, only saved runs are available.</p>
      <el-table :data="history" empty-text="No recorded runs">
        <el-table-column label="Started" min-width="185">
          <template #default="{ row }">{{ date(row.started) }}</template>
        </el-table-column>
        <el-table-column label="Trigger" prop="trigger" width="105" />
        <el-table-column label="Time (ms)" prop="duration_ms" width="95" />
        <el-table-column label="Result" min-width="150">
          <template #default="{ row }"><span :class="{ error: row.error }">{{ row.error || 'Success' }}</span></template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </section>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
h2 { margin: 0 0 6px; }
small { display: block; color: var(--el-text-color-secondary); line-height: 1.5; }
.error { color: var(--el-color-danger); }
.el-alert { margin-bottom: 14px; }
:deep(.el-table__row td) { padding: 15px 0; }
</style>
