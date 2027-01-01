<script setup lang="ts">
import ConfigForm from './components/ConfigForm.vue'
import { categories } from './schema'
import { useSystemConfig } from './composables/useSystemConfig'

const {
  activeTab, subActive, loading, saving, testing,
  fieldValue, setFieldValue, saveAll, testEmail,
} = useSystemConfig()
</script>

<template>
  <div>
    <h2 style="margin: 0 0 16px">System Config</h2>
    <el-card shadow="never">
      <el-tabs v-model="activeTab" v-loading="loading">
        <!-- Parent config tabs (System, Users, Security, Email, Payment): each
             renders nested sub-tabs via `children`. New categories only need an
             entry in the `categories` array. -->
        <el-tab-pane v-for="cat in categories" :key="cat.key" :name="cat.key" :label="cat.label">
          <el-text type="info" size="small">{{ cat.hint }}</el-text>

          <!-- Parent category: nested sub-tabs (one per child category). -->
          <el-tabs v-if="cat.children && cat.children.length" v-model="subActive[cat.key]">
            <el-tab-pane v-for="child in cat.children" :key="child.key" :name="child.key" :label="child.label">
              <el-text type="info" size="small">{{ child.hint }}</el-text>
              <ConfigForm :fields="child.fields" :field-value="fieldValue" :set-field-value="setFieldValue" />
            </el-tab-pane>
          </el-tabs>

          <!-- Leaf category: single-level form. -->
          <ConfigForm v-else :fields="cat.fields" :field-value="fieldValue" :set-field-value="setFieldValue" />
        </el-tab-pane>
      </el-tabs>

      <div style="margin-top: 12px; display: flex; gap: 8px">
        <el-button type="primary" native-type="button" :loading="saving" @click="saveAll">Save All</el-button>
        <el-button v-if="activeTab === 'email' && subActive['email'] === 'general'" :loading="testing" @click="testEmail">Test Email</el-button>
      </div>
    </el-card>
  </div>
</template>
