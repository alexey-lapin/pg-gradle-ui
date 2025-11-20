<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTitle } from '@vueuse/core'
import { useSchemaStore } from '@/stores/schema'
import { useQueuesStore } from '@/stores/queues'
import { getMessagePayload, getMessages, updateMessageStatus } from '@/services/dbq-api'
import type { Message as MessageType, MessageStatus, Queue } from '@/types/dbq'
import Button from 'primevue/button'
import Popover from 'primevue/popover'
import Checkbox from 'primevue/checkbox'
import QueueSelector from '@/components/QueueSelector.vue'
import RsqlFilterInput from '@/components/RsqlFilterInput.vue'
import MessagesTable from '@/components/MessagesTable.vue'
import PayloadPanel from '@/components/PayloadPanel.vue'
import SchemaSelectionPrompt from '@/components/SchemaSelectionPrompt.vue'

const router = useRouter()
const schemaStore = useSchemaStore()
const queuesStore = useQueuesStore()
const defaultTitle = document?.title || 'dbq Admin'
const pageTitle = useTitle(defaultTitle)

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

const columnSettingsPopover = ref()

const allColumnsVisible = computed(() => {
  return Object.values(queuesStore.visibleColumns).every((v) => v)
})

const toggleColumnSettings = (event: Event) => {
  columnSettingsPopover.value.toggle(event)
}

const toggleAllColumns = () => {
  const newValue = !allColumnsVisible.value
  Object.keys(queuesStore.visibleColumns).forEach((key) => {
    queuesStore.visibleColumns[key as keyof typeof queuesStore.visibleColumns] = newValue
  })
}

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

const updatePageTitle = () => {
  const queueName = queuesStore.selectedQueue?.queueName
  if (schemaStore.selectedSchema && queueName) {
    pageTitle.value = `${queueName} | ${defaultTitle}`
  } else {
    pageTitle.value = defaultTitle
  }
}

watch(
  () => schemaStore.selectedSchema,
  () => {
    queuesStore.selectedQueue = null
    messages.value = []
    loadQueues()
    updatePageTitle()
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
    updatePageTitle()
  },
)

onMounted(() => {
  updatePageTitle()
  if (schemaStore.selectedSchema) {
    loadQueues()
    if (queuesStore.selectedQueue) {
      loadMessages()
    }
  }
})

onBeforeUnmount(() => {
  pageTitle.value = defaultTitle
})
</script>

<template>
  <div class="space-y-4">
    <SchemaSelectionPrompt v-if="!schemaStore.selectedSchema" />

    <div v-else class="space-y-4">
      <div class="space-y-4">
        <div class="flex items-center gap-3">
          <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Massages Explorer</h1>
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
            title="Column Settings"
            icon="pi pi-cog"
            severity="secondary"
            outlined
            @click="toggleColumnSettings"
          />
          <Button
            v-if="queuesStore.selectedQueue"
            label="Publish"
            icon="pi pi-envelope"
            severity="primary"
            outlined
            @click="openPublish"
          />
          <Popover ref="columnSettingsPopover">
            <div class="p-4 space-y-3 min-w-48">
              <h3 class="font-semibold mb-3">Toggle Columns</h3>
              <div
                class="flex items-center gap-2 pb-2 mb-2 border-b border-surface-200 dark:border-surface-700"
              >
                <Checkbox
                  :model-value="allColumnsVisible"
                  input-id="toggle-all"
                  binary
                  @change="toggleAllColumns"
                />
                <label for="toggle-all">Toggle All</label>
              </div>
              <div
                v-for="column in queuesStore.columnOptions"
                :key="column.key"
                class="flex items-center gap-2"
              >
                <Checkbox
                  v-model="queuesStore.visibleColumns[column.key]"
                  :input-id="column.key"
                  binary
                />
                <label :for="column.key">{{ column.label }}</label>
              </div>
              <div class="pt-2 mt-2 border-t border-surface-200 dark:border-surface-700">
                <div class="flex items-center gap-2">
                  <Checkbox v-model="queuesStore.showPayloadPanel" input-id="show-payload" binary />
                  <label for="show-payload">Payload</label>
                </div>
              </div>
            </div>
          </Popover>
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
        <div :class="queuesStore.showPayloadPanel ? 'flex-1' : 'w-full'">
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

        <div v-if="queuesStore.showPayloadPanel" class="w-1/4">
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
