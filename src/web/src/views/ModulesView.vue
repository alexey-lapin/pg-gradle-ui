<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getListeners } from '@/services/dbq-api'
import type { Listener } from '@/types/dbq'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'

const listeners = ref<Listener[]>([])
const loading = ref(false)

const loadListeners = async () => {
  loading.value = true
  try {
    listeners.value = await getListeners()
  } catch (error) {
    console.error('Failed to load listeners:', error)
  } finally {
    loading.value = false
  }
}

const formatTimestamp = (timestamp: string) => {
  return new Date(timestamp).toLocaleString()
}

onMounted(() => {
  loadListeners()
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Listeners</h1>
      <Button
        label="Refresh"
        icon="pi pi-refresh"
        severity="secondary"
        :loading="loading"
        outlined
        @click="loadListeners"
      />
    </div>
    <DataTable
      :value="listeners"
      :loading="loading"
      striped-rows
      row-hover
      table-style="table-layout: fixed"
    >
      <Column field="listenerName" header="Listener Name" class="w-3/12" />
      <Column field="caller" header="Caller" class="w-4/12" />
      <Column field="count" header="Count" class="w-1/12" />
      <Column field="lastExecutionTimestamp" header="Last Execution" class="w-3/12">
        <template #body="{ data }">
          {{ formatTimestamp(data.lastExecutionTimestamp) }}
        </template>
      </Column>
      <Column field="isDownOrFailing" header="Status" class="w-1/12">
        <template #body="{ data }">
          <span
            :class="[
              'inline-block w-2 h-2 rounded-full',
              data.isDownOrFailing ? 'bg-surface-500' : 'bg-primary-500',
            ]"
          ></span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>
