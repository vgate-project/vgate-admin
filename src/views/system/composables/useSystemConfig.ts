import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { apiSystem } from '@/api/system'
import { apiEmail } from '@/api/email'
import { categories } from '../schema'
import type { FieldDef } from '../schema/types'

interface ConfigRow {
  key: string
  value: string
}

export function useSystemConfig() {
  // Default the active sub-tab of each parent category to its first child, so
  // clicking a parent tab (e.g. Payment) opens its first sub-tab.
  const subActive = reactive<Record<string, string>>({})
  for (const c of categories) {
    if (c.children?.length) subActive[c.key] = c.children[0].key
  }

  const rows = ref<ConfigRow[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const testing = ref(false)
  const activeTab = ref<string>(categories[0].key)

  function rowFor(key: string): ConfigRow | undefined {
    return rows.value.find((r) => r.key === key)
  }

  // Read a field's value converted to the control's expected type.
  function fieldValue(f: FieldDef): any {
    const row = rowFor(f.key)
    if (!row) return f.type === 'number' || f.type === 'quota' ? 0 : f.type === 'switch' ? false : f.type === 'tags' ? [] : ''
    switch (f.type) {
      case 'number':
      case 'quota':
        return parseInt(row.value, 10) || 0
      case 'switch':
        return row.value === 'true'
      case 'tags':
        try {
          const v = JSON.parse(row.value)
          return Array.isArray(v) ? v : []
        } catch {
          return []
        }
      case 'lines':
        // r.value is either the stored JSON array (after load) or raw text
        // (during editing). Return newline-joined text either way; if it isn't a
        // JSON array, treat it as raw text so trailing newlines aren't lost.
        try {
          const v = JSON.parse(row.value)
          if (Array.isArray(v)) return v.join('\n')
        } catch {
          /* not JSON → raw text being edited */
        }
        return row.value
      default:
        return row.value
    }
  }

  // Write a control value back as the stored string.
  function setFieldValue(f: FieldDef, val: any) {
    let row = rowFor(f.key)
    if (!row) {
      row = { key: f.key, value: '' }
      rows.value.push(row)
    }
    switch (f.type) {
      case 'number':
      case 'quota':
        row.value = String(val ?? 0)
        break
      case 'switch':
        row.value = val ? 'true' : 'false'
        break
      case 'tags':
        row.value = JSON.stringify(val ?? [])
        break
      case 'lines':
        // Store the raw multiline text while editing so the textarea keeps
        // trailing newlines (pressing Enter works naturally). It is normalized
        // into a JSON array only at save time (see saveAll).
        row.value = String(val ?? '')
        break
      default:
        row.value = val
    }
  }

  async function load() {
    loading.value = true
    try {
      const { data } = await apiSystem.get()
      const next: Record<string, string> = { ...data }

      // Ensure all known fields appear in the form so admins can discover and
      // edit them even before they have a value (nested children included).
      for (const cat of categories) {
        const all = cat.children ? [...cat.fields, ...cat.children.flatMap((c) => c.fields)] : cat.fields
        for (const f of all) {
          if (!(f.key in next)) next[f.key] = ''
        }
      }
      rows.value = Object.entries(next).map(([k, v]) => ({ key: k, value: v }))
    } finally {
      loading.value = false
    }
  }
  onMounted(load)

  async function saveAll() {
    // Build a key → field-def map so we can normalize the `lines` fields (which
    // hold raw multiline text during editing) into the JSON array the backend
    // expects, while passing every other field through unchanged.
    const fieldByKey: Record<string, FieldDef> = {}
    for (const cat of categories) {
      const all = cat.children ? [...cat.fields, ...cat.children.flatMap((c) => c.fields)] : cat.fields
      for (const f of all) fieldByKey[f.key] = f
    }

    const map: Record<string, string> = {}
    for (const r of rows.value) {
      if (!r.key.trim()) continue
      const def = fieldByKey[r.key.trim()]
      // Only submit keys this form defines. Rows loaded from the backend that
      // have no field definition are not editable here (e.g. system-managed
      // internal keys), and echoing them back would be rejected by the API.
      if (!def) continue
      if (def.type === 'lines') {
        // Already a JSON array (loaded but not edited) → keep as-is. Otherwise
        // normalize the raw multiline text: split, trim, drop empty lines.
        let normalized = r.value
        try {
          const parsed = JSON.parse(r.value)
          if (!Array.isArray(parsed)) normalized = JSON.stringify([])
        } catch {
          normalized = JSON.stringify(
            r.value.split('\n').map((s) => s.trim()).filter((s) => s.length > 0),
          )
        }
        map[r.key.trim()] = normalized
      } else {
        map[r.key.trim()] = r.value
      }
    }
    saving.value = true
    try {
      await apiSystem.update(map)
      ElMessage.success('Config saved')
      load()
    } finally {
      saving.value = false
    }
  }

  // testEmail sends a single test message to verify SMTP/Resend connectivity.
  // It uses the currently saved configuration, so the admin should Save first
  // after editing the email settings. The recipient defaults to the configured
  // From address but can be overridden in the prompt.
  async function testEmail() {
    const from = rowFor('email.from')?.value || ''
    let to = ''
    try {
      const { value } = await ElMessageBox.prompt(
        'Send a test email to which address? The currently saved email configuration will be used, so save first if you changed settings.',
        'Test Email',
        {
          confirmButtonText: 'Send',
          cancelButtonText: 'Cancel',
          inputValue: from,
          inputPattern: /.+@.+\..+/,
          inputErrorMessage: 'Please enter a valid email address',
        },
      )
      to = value.trim()
    } catch {
      return // user cancelled
    }

    testing.value = true
    try {
      const { data } = await apiEmail.test({ to })
      if (data.ok) {
        ElMessage.success(data.message || 'Test email sent')
      } else {
        ElMessage.error(data.error || 'Failed to send test email')
      }
    } catch (e: any) {
      ElMessage.error(e?.response?.data?.error || 'Failed to send test email')
    } finally {
      testing.value = false
    }
  }

  return { activeTab, subActive, loading, saving, testing, fieldValue, setFieldValue, saveAll, testEmail }
}
