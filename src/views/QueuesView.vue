<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useSchemaStore } from '@/stores/schema'
import { getQueues, getMessages, getMessagePayload, updateMessageStatus } from '@/services/dbq-api'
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
    messages.value = await getMessages(
      schemaStore.selectedSchema,
      selectedQueue.value,
      currentPage.value,
      pageSize.value,
    )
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
  return status === 'PENDING' ? 'warn' : 'success'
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
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-surface-900">Queue Explorer</h1>
    </div>

    <Message v-if="!schemaStore.selectedSchema" severity="info">
      Please select a schema from the navbar to continue
    </Message>

    <div v-else class="space-y-4">
      <div class="flex items-center gap-3">
        <label class="text-sm font-medium">Queue:</label>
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
        class="border border-surface-200 rounded-lg"
      >
        <Column field="msgId" header="Message ID" sortable />
        <Column field="msgDate" header="Date" sortable />
        <Column field="msgCategory" header="Category" sortable />
        <Column field="correlationId" header="Correlation ID" sortable />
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
                severity="info"
                size="small"
                text
                @click="viewPayload(data)"
              />
              <Button
                v-if="data.status === 'PROCESSED'"
                label="Mark Pending"
                severity="warn"
                size="small"
                text
                @click="changeStatus(data, 'PENDING')"
              />
              <Button
                v-else
                label="Mark Processed"
                severity="success"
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
      <div v-if="payloadLoading" class="text-center p-4">Loading...</div>
      <pre v-else class="bg-surface-100 p-4 rounded overflow-auto max-h-96">{{
        JSON.stringify(selectedPayload, null, 2)
      }}</pre>
    </Dialog>
  </div>
</template>
