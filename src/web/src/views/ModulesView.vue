<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useSchemaStore } from '@/stores/schema'
import { getListeners } from '@/services/dbq-api'
import type { Listener } from '@/types/dbq'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import SchemaSelectionPrompt from '@/components/SchemaSelectionPrompt.vue'

const schemaStore = useSchemaStore()
const listeners = ref<Listener[]>([])
const loading = ref(false)
const spinnerRotations = ref<Record<string, number>>({})

const assignSpinnerRotations = (items: Listener[]) => {
  spinnerRotations.value = items.reduce<Record<string, number>>((acc, listener) => {
    acc[listener.name] = Math.floor(Math.random() * 360)
    return acc
  }, {})
}

const getSpinnerRotation = (listenerName: string) => spinnerRotations.value[listenerName] ?? 0

const loadListeners = async () => {
  if (!schemaStore.selectedSchema) return

  loading.value = true
  try {
    listeners.value = await getListeners(schemaStore.selectedSchema)
    assignSpinnerRotations(listeners.value)
  } catch (error) {
    console.error('Failed to load listeners:', error)
  } finally {
    loading.value = false
  }
}

const formatTimestamp = (timestamp: string) => {
  return new Date(timestamp).toLocaleString()
}

watch(
  () => schemaStore.selectedSchema,
  () => {
    listeners.value = []
    spinnerRotations.value = {}
    loadListeners()
  },
)

onMounted(() => {
  if (schemaStore.selectedSchema) {
    loadListeners()
  }
})
</script>

<template>
  <div class="space-y-4">
    <SchemaSelectionPrompt v-if="!schemaStore.selectedSchema" />

    <div v-else class="space-y-4">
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
        <Column header="Listener" class="w-3/12">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <div class="w-6 flex justify-center">
                <div
                  v-if="!data.isDown"
                  :style="{ transform: `rotate(${getSpinnerRotation(data.name)}deg)` }"
                >
                  <i
                    class="pi pi-spinner pi-spin text-primary"
                    title="POLLING"
                    aria-hidden="true"
                  />
                </div>
                <span
                  v-else
                  title="DOWN"
                  class="inline-block w-2 h-2 rounded-full bg-surface-300"
                  aria-hidden="true"
                />
              </div>
              <span>{{ data.name }}</span>
            </div>
          </template>
        </Column>
        <Column field="queueName" header="Queue" class="w-2/12">
          <template #body="{ data }">
            <RouterLink
              v-slot="{ navigate, href }"
              :to="`/massages/${schemaStore.selectedSchema}/${data.queueName}`"
              custom
            >
              <Button as="a" :href="href" link size="small" @click="navigate">
                {{ data.queueName }}
              </Button>
            </RouterLink>
          </template>
        </Column>
        <Column header="Caller" class="w-3/12">
          <template #body="{ data }">
            <div
              class="text-sm overflow-hidden text-ellipsis whitespace-nowrap hover:whitespace-normal hover:break-all hover:overflow-visible"
            >
              {{ data.caller }}
            </div>
          </template>
        </Column>
        <Column field="count" header="Count" class="w-1/12" />
        <Column field="lastSuccessfulExecution" header="Last Success" class="w-2/12">
          <template #body="{ data }">
            {{ formatTimestamp(data.lastSuccessfulExecution) }}
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
