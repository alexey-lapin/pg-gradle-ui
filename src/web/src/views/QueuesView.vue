<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useSchemaStore } from '@/stores/schema'
import { getMessagePayload, getMessages, getQueues, updateMessageStatus } from '@/services/dbq-api'
import type { Message as MessageType, MessageStatus } from '@/types/dbq'
import Select from 'primevue/select'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import Message from 'primevue/message'

const schemaStore = useSchemaStore()

const queues = ref<string[]>([])
const selectedQueue = ref<string | null>(null)
const messages = ref<MessageType[]>([])
const loading = ref(false)
const queuesLoading = ref(false)

const payloadDialog = ref(false)
const selectedPayload = ref<unknown>(null)
const payloadLoading = ref(false)

const currentPage = ref(0)
const pageSize = ref(10)
const totalRecords = ref(0)

const onPage = (event: { page: number; rows: number }) => {
  currentPage.value = event.page
  pageSize.value = event.rows
  loadMessages()
}

const loadQueues = async () => {
  if (!schemaStore.selectedSchema) return

  queuesLoading.value = true
  try {
    queues.value = await getQueues(schemaStore.selectedSchema)
  } catch (error) {
    console.error('Failed to load queues:', error)
  } finally {
    queuesLoading.value = false
  }
}

const loadMessages = async () => {
  if (!schemaStore.selectedSchema || !selectedQueue.value) return

  loading.value = true
  try {
    const response = await getMessages(
      schemaStore.selectedSchema,
      selectedQueue.value,
      currentPage.value,
      pageSize.value,
    )
    messages.value = response.content
    totalRecords.value = response.totalElements
  } catch (error) {
    console.error('Failed to load messages:', error)
  } finally {
    loading.value = false
  }
}

const viewPayload = async (message: MessageType) => {
  if (!schemaStore.selectedSchema || !selectedQueue.value) return

  payloadLoading.value = true
  payloadDialog.value = true
  try {
    selectedPayload.value = await getMessagePayload(
      schemaStore.selectedSchema,
      selectedQueue.value,
      message.msgDate,
      message.msgId,
    )
  } catch (error) {
    console.error('Failed to load payload:', error)
    selectedPayload.value = { error: 'Failed to load payload' }
  } finally {
    payloadLoading.value = false
  }
}

const changeStatus = async (message: MessageType, newStatus: MessageStatus) => {
  if (!schemaStore.selectedSchema || !selectedQueue.value) return

  try {
    await updateMessageStatus(
      schemaStore.selectedSchema,
      selectedQueue.value,
      message.msgDate,
      message.msgId,
      newStatus,
    )
    message.status = newStatus
  } catch (error) {
    console.error('Failed to update status:', error)
  }
}

const getStatusSeverity = (status: MessageStatus) => {
  return status === 'PENDING' ? 'primary' : 'secondary'
}

const getHeaderPrefix = (key: string): string => {
  const parts = key.split('.')
  return parts.length > 1 ? parts[0]! : ''
}

const getSortedHeaders = (headers: Record<string, string>) => {
  return Object.entries(headers).sort(([a], [b]) => a.localeCompare(b))
}

const getHeaderGroups = (headers: Record<string, string>) => {
  const sorted = getSortedHeaders(headers)
  const groups: { prefix: string; headers: [string, string][] }[] = []

  sorted.forEach(([key, value]) => {
    const prefix = getHeaderPrefix(key)
    const lastGroup = groups[groups.length - 1]

    if (lastGroup && lastGroup.prefix === prefix) {
      lastGroup.headers.push([key, value])
    } else {
      groups.push({ prefix, headers: [[key, value]] })
    }
  })

  return groups
}

const getGroupClass = (index: number): string => {
  return index % 2 === 0 ? 'bg-primary-50 dark:bg-primary-950' : 'bg-surface-50 dark:bg-surface-800'
}

watch(
  () => schemaStore.selectedSchema,
  () => {
    selectedQueue.value = null
    messages.value = []
    loadQueues()
  },
)

watch(selectedQueue, () => {
  currentPage.value = 0
  loadMessages()
})

onMounted(() => {
  if (schemaStore.selectedSchema) {
    loadQueues()
  }
})
</script>

<template>
  <div class="space-y-4">
    <Message v-if="!schemaStore.selectedSchema" severity="info">
      Please select a schema from the navbar to continue
    </Message>

    <div v-else class="space-y-4">
      <div class="flex items-center gap-4">
        <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Queue Explorer</h1>
        <Select
          v-model="selectedQueue"
          :options="queues"
          placeholder="Select a queue"
          :loading="queuesLoading"
          class="w-64"
        />
      </div>

      <DataTable
        v-if="selectedQueue"
        :value="messages"
        :loading="loading"
        striped-rows
        paginator
        lazy
        :rows="pageSize"
        :total-records="totalRecords"
        :rows-per-page-options="[10, 25, 50]"
        @page="onPage"
        class1="border border-surface-200 rounded-lg"
      >
        <Column field="msgId" header="Message ID" />
        <Column field="msgDate" header="Date" />
        <Column field="msgCategory" header="Category" />
        <Column field="correlationId" header="Correlation ID" />
        <Column header="Headers" style="max-width: 300px">
          <template #body="{ data }">
            <div class="flex flex-col gap-1">
              <div
                v-for="(group, index) in getHeaderGroups(data.msgHeaders)"
                :key="group.prefix + index"
                :class="['px-2 py-1 rounded', getGroupClass(index)]"
              >
                <div
                  v-for="[key, value] in group.headers"
                  :key="key"
                  class="text-xs font-mono text-surface-900 dark:text-surface-0 overflow-hidden text-ellipsis whitespace-nowrap hover:whitespace-normal hover:break-all hover:overflow-visible hover:z-10 hover:relative hover:bg-inherit cursor-default"
                >
                  {{ key }}: {{ value }}
                </div>
              </div>
            </div>
          </template>
        </Column>
        <Column field="status" header="Status">
          <template #body="{ data }">
            <Tag :value="data.status" :severity="getStatusSeverity(data.status)" />
          </template>
        </Column>
        <Column header="Actions">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button
                icon="pi pi-eye"
                severity="secondary"
                size="small"
                text
                @click="viewPayload(data)"
              />
              <Button
                v-if="data.status === 'PROCESSED'"
                icon="pi pi-refresh"
                severity="primary"
                size="small"
                text
                @click="changeStatus(data, 'PENDING')"
              />
              <Button
                v-else
                icon="pi pi-check"
                severity="secondary"
                size="small"
                text
                @click="changeStatus(data, 'PROCESSED')"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog
      v-model:visible="payloadDialog"
      header="Message Payload"
      :style="{ width: '50vw' }"
      modal
    >
      <div v-if="payloadLoading" class="text-center p-4 text-surface-900 dark:text-surface-0">
        Loading...
      </div>
      <pre
        v-else
        class="bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-surface-0 p-4 rounded overflow-auto max-h-96"
        >{{ JSON.stringify(selectedPayload, null, 2) }}</pre
      >
    </Dialog>
  </div>
</template>
