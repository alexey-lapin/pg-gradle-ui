<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSchemaStore } from '@/stores/schema'
import { useQueuesStore } from '@/stores/queues'
import { getMessagePayload, getMessages, updateMessageStatus } from '@/services/dbq-api'
import type { Message as MessageType, MessageStatus, Queue } from '@/types/dbq'
import Button from 'primevue/button'
import Message from 'primevue/message'
import QueueSelector from '@/components/QueueSelector.vue'
import RsqlFilterInput from '@/components/RsqlFilterInput.vue'
import MessagesTable from '@/components/MessagesTable.vue'
import PayloadPanel from '@/components/PayloadPanel.vue'

const router = useRouter()
const schemaStore = useSchemaStore()
const queuesStore = useQueuesStore()

const queues = ref<Queue[]>([])
const messages = ref<MessageType[]>([])
const loading = ref(false)
const queuesLoading = ref(false)

const selectedPayload = ref<unknown>(null)
const selectedMessage = ref<MessageType | null>(null)
const payloadLoading = ref(false)

const currentPage = ref(0)
const totalRecords = ref(0)
const rsqlFilter = ref('')

const onPage = (event: { page: number; rows: number }) => {
  currentPage.value = event.page
  queuesStore.pageSize = event.rows
  loadMessages()
}

const loadQueues = async () => {
  if (!schemaStore.selectedSchema) return

  queuesLoading.value = true
  try {
    queues.value = await queuesStore.loadQueues(schemaStore.selectedSchema)
  } finally {
    queuesLoading.value = false
  }
}

const loadMessages = async () => {
  if (!schemaStore.selectedSchema || !queuesStore.selectedQueue) return

  loading.value = true
  try {
    const response = await getMessages(
      schemaStore.selectedSchema,
      queuesStore.selectedQueue.queueName,
      currentPage.value,
      queuesStore.pageSize,
      rsqlFilter.value,
    )
    messages.value = response.content
    totalRecords.value = response.totalElements
  } catch (error) {
    console.error('Failed to load messages:', error)
  } finally {
    loading.value = false
  }
}

const onRowClick = async (message: MessageType) => {
  if (!schemaStore.selectedSchema) return

  selectedMessage.value = message
  payloadLoading.value = true
  selectedPayload.value = null
  try {
    selectedPayload.value = await getMessagePayload(
      schemaStore.selectedSchema,
      message.payloadDate,
      message.payloadId,
    )
  } catch (error) {
    console.error('Failed to load payload:', error)
    selectedPayload.value = { error: 'Failed to load payload' }
  } finally {
    payloadLoading.value = false
  }
}

const changeStatus = async (message: MessageType, newStatus: MessageStatus) => {
  if (!schemaStore.selectedSchema || !queuesStore.selectedQueue) return

  try {
    await updateMessageStatus(
      schemaStore.selectedSchema,
      queuesStore.selectedQueue.queueName,
      message.msgDate,
      message.msgId,
      newStatus,
    )
    message.status = newStatus
  } catch (error) {
    console.error('Failed to update status:', error)
  }
}

const openPublish = () => {
  if (!queuesStore.selectedQueue) return
  queuesStore.setPublishData({ queue: queuesStore.selectedQueue })
  router.push({ name: 'publish' })
}

const openPublishWithData = async (message: MessageType) => {
  if (!schemaStore.selectedSchema || !queuesStore.selectedQueue) return

  try {
    const payload = await getMessagePayload(
      schemaStore.selectedSchema,
      message.payloadDate,
      message.payloadId,
    )
    queuesStore.setPublishData({
      queue: queuesStore.selectedQueue,
      category: message.msgCategory,
      correlationId: message.correlationId,
      headers: JSON.stringify(message.msgHeaders, null, 2),
      payload: JSON.stringify(payload, null, 2),
    })
    router.push({ name: 'publish' })
  } catch (error) {
    console.error('Failed to load payload:', error)
  }
}

const closePayloadPanel = () => {
  selectedMessage.value = null
  selectedPayload.value = null
}

watch(
  () => schemaStore.selectedSchema,
  () => {
    queuesStore.selectedQueue = null
    messages.value = []
    loadQueues()
  },
)

watch(
  () => queuesStore.selectedQueue,
  () => {
    currentPage.value = 0
    rsqlFilter.value = ''
    selectedMessage.value = null
    selectedPayload.value = null
    loadMessages()
  },
)

onMounted(() => {
  if (schemaStore.selectedSchema) {
    loadQueues()
    if (queuesStore.selectedQueue) {
      loadMessages()
    }
  }
})
</script>

<template>
  <div class="space-y-4">
    <Message v-if="!schemaStore.selectedSchema" severity="info">
      Please select a schema from the navbar to continue
    </Message>

    <div v-else class="space-y-4">
      <div class="space-y-4">
        <div class="flex items-center gap-3">
          <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Queue Explorer</h1>
          <QueueSelector
            v-model="queuesStore.selectedQueue"
            :queues="queues"
            :loading="queuesLoading"
          />
          <RsqlFilterInput
            v-if="queuesStore.selectedQueue"
            v-model="rsqlFilter"
            @search="loadMessages"
            @clear="loadMessages"
          />
          <Button
            v-if="queuesStore.selectedQueue"
            label="Publish"
            icon="pi pi-envelope"
            severity="primary"
            outlined
            @click="openPublish"
          />
          <Button
            v-if="queuesStore.selectedQueue"
            label="Refresh"
            icon="pi pi-refresh"
            severity="secondary"
            :loading="loading"
            outlined
            @click="loadMessages"
          />
        </div>
      </div>

      <div v-if="queuesStore.selectedQueue" class="flex gap-4">
        <div class="flex-1">
          <MessagesTable
            v-model:selected-message="selectedMessage"
            :messages="messages"
            :loading="loading"
            :total-records="totalRecords"
            :page-size="queuesStore.pageSize"
            @page="onPage"
            @row-click="onRowClick"
            @change-status="changeStatus"
            @republish="openPublishWithData"
            @update:page-size="queuesStore.pageSize = $event"
          />
        </div>

        <div class="w-1/4">
          <PayloadPanel
            :message="selectedMessage"
            :payload="selectedPayload"
            :loading="payloadLoading"
            @close="closePayloadPanel"
          />
        </div>
      </div>
    </div>
  </div>
</template>
