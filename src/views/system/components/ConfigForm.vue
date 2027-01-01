<script setup lang="ts">
import TagListInput from '@/components/TagListInput.vue'
import QuotaInput from '@/components/QuotaInput.vue'
import type { FieldDef } from '../schema/types'
import type { useSystemConfig } from '../composables/useSystemConfig'

type Config = ReturnType<typeof useSystemConfig>
defineProps<{
  fields: FieldDef[]
  fieldValue: Config['fieldValue']
  setFieldValue: Config['setFieldValue']
}>()
</script>

<template>
  <el-form label-width="200px" style="margin-top: 12px" @submit.prevent>
    <el-form-item v-for="f in fields" :key="f.key" :label="f.label">
      <el-input-number
        v-if="f.type === 'number'"
        :model-value="fieldValue(f)"
        @update:model-value="(v: number | undefined) => setFieldValue(f, v)"
        :min="0"
        controls-position="right"
      />
      <QuotaInput
        v-else-if="f.type === 'quota'"
        :model-value="fieldValue(f)"
        @update:model-value="(v: number) => setFieldValue(f, v)"
      />
      <el-select
        v-else-if="f.type === 'select'"
        :model-value="fieldValue(f)"
        @update:model-value="(v: string) => setFieldValue(f, v)"
        style="width: 240px"
      >
        <el-option v-for="o in f.options" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-switch
        v-else-if="f.type === 'switch'"
        :model-value="fieldValue(f)"
        @update:model-value="(v: string | number | boolean) => setFieldValue(f, v)"
      />
      <TagListInput
        v-else-if="f.type === 'tags'"
        :model-value="fieldValue(f)"
        @update:model-value="(v: string[]) => setFieldValue(f, v)"
        placeholder="domain, press Enter to add"
      />
      <el-input
        v-else-if="f.type === 'lines'"
        type="textarea"
        :rows="4"
        :model-value="fieldValue(f)"
        @update:model-value="(v: string) => setFieldValue(f, v)"
        :placeholder="'https://sub1.example.com\nhttps://sub2.example.com'"
        style="max-width: 560px"
      />
      <el-input
        v-else-if="f.type === 'textarea'"
        type="textarea"
        :rows="3"
        :model-value="fieldValue(f)"
        @update:model-value="(v: string) => setFieldValue(f, v)"
        style="max-width: 560px"
      />
      <el-input
        v-else
        :model-value="fieldValue(f)"
        @update:model-value="(v: string) => setFieldValue(f, v)"
        style="max-width: 560px"
      />
      <div v-if="f.desc" class="label-desc">
        <el-text type="info" size="small">{{ f.desc }}</el-text>
      </div>
    </el-form-item>
  </el-form>
</template>

<style scoped>
.el-form {
  padding-top: 4px;
}
.el-form-item {
  margin-bottom: 26px;
}
.el-form-item:last-child {
  margin-bottom: 8px;
}
.el-divider {
  margin: 28px 0 22px;
}
.label-desc {
  margin-top: 6px;
  margin-left: 10px;
}
</style>
