<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useSchemaStore } from '@/stores/schema'
import { useQueuesStore } from '@/stores/queues'
import { getMessagePayload, getMessages, updateMessageStatus } from '@/services/dbq-api'
import type { Message as MessageType, MessageStatus, Queue } from '@/types/dbq'
import AutoComplete, { type AutoCompleteOptionSelectEvent } from 'primevue/autocomplete'
import Select from 'primevue/select'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import InputText from 'primevue/inputtext'
import InputIcon from 'primevue/inputicon'
import IconField from 'primevue/iconfield'
import FilterOverlay from '@/components/FilterOverlay.vue'

const router = useRouter()
const schemaStore = useSchemaStore()
const queuesStore = useQueuesStore()

const queues = ref<Queue[]>([])
const queueInput = ref<Queue | null>(null)
const filteredQueues = ref<Queue[]>([])
const messages = ref<MessageType[]>([])
const loading = ref(false)
const queuesLoading = ref(false)

const selectedPayload = ref<unknown>(null)
const selectedMessage = ref<MessageType | null>(null)
const payloadLoading = ref(false)
const payloadCopied = ref(false)

const currentPage = ref(0)
const totalRecords = ref(0)
const rsqlFilter = ref('')

const filterInputRef = ref<InstanceType<typeof InputText> | null>(null)
const queueAutocompleteRef = ref<InstanceType<typeof AutoComplete> | null>(null)
const filterOverlayVisible = ref(false)
const filterInputPosition = ref({ top: 0, left: 0, width: 0 })

const onPage = (event: { page: number; rows: number }) => {
  currentPage.value = event.page
  queuesStore.pageSize = event.rows
  loadMessages()
}

const searchQueues = (event: { query: string }) => {
  if (!event.query) {
    filteredQueues.value = queues.value
  } else {
    filteredQueues.value = queues.value.filter((queue) =>
      queue.queueName.toLowerCase().includes(event.query.toLowerCase()),
    )
  }
}

const onQueueSelect = (event: AutoCompleteOptionSelectEvent) => {
  queuesStore.selectedQueue = event.value as Queue
  // Remove focus from the queue dropdown after selection
  setTimeout(() => {
    if (queueAutocompleteRef.value) {
      queueAutocompleteRef.value.$el?.querySelector('input')?.blur()
    }
  }, 100)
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

const onRowClick = async (event: { data: MessageType }) => {
  if (!schemaStore.selectedSchema || !queuesStore.selectedQueue) return

  selectedMessage.value = event.data
  payloadLoading.value = true
  selectedPayload.value = null
  try {
    selectedPayload.value = await getMessagePayload(
      schemaStore.selectedSchema,
      event.data.payloadDate,
      event.data.payloadId,
    )
  } catch (error) {
    console.error('Failed to load payload:', error)
    selectedPayload.value = { error: 'Failed to load payload' }
  } finally {
    payloadLoading.value = false
  }
}

const copyPayload = async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(selectedPayload.value, null, 2))
    payloadCopied.value = true
    setTimeout(() => {
      payloadCopied.value = false
    }, 2000)
  } catch (error) {
    console.error('Failed to copy payload:', error)
  }
}

const clearFilter = () => {
  if (rsqlFilter.value) {
    rsqlFilter.value = ''
    loadMessages()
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

const updateFilterInputPosition = () => {
  if (filterInputRef.value) {
    const inputElement = filterInputRef.value.$el as HTMLInputElement
    const rect = inputElement.getBoundingClientRect()
    filterInputPosition.value = {
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
    }
  }
}

const onFilterFocus = () => {
  updateFilterInputPosition()
  filterOverlayVisible.value = true
}

const onFilterBlur = () => {
  // Delay closing to allow click on suggestions
  setTimeout(() => {
    filterOverlayVisible.value = false
  }, 200)
}

const onFilterSelect = (value: string) => {
  rsqlFilter.value = value
  filterOverlayVisible.value = false
  const inputElement = filterInputRef.value?.$el as HTMLInputElement
  inputElement?.focus()
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  // Handle '/' key to focus filter input when it's visible
  if (event.key === '/' && queuesStore.selectedQueue) {
    const target = event.target as HTMLElement
    // Only trigger if not already in an input field
    if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
      event.preventDefault()
      nextTick(() => {
        if (filterInputRef.value) {
          const inputElement = filterInputRef.value.$el as HTMLInputElement
          inputElement.focus()
          updateFilterInputPosition()
          filterOverlayVisible.value = true
        }
      })
    }
  }
}

watch(
  () => schemaStore.selectedSchema,
  () => {
    queuesStore.selectedQueue = null
    queueInput.value = null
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
  // Add global keydown listener for '/' hotkey
  window.addEventListener('keydown', handleGlobalKeydown)

  if (schemaStore.selectedSchema) {
    loadQueues()
    if (queuesStore.selectedQueue) {
      queueInput.value = queuesStore.selectedQueue
      loadMessages()
    }
  }
})

onUnmounted(() => {
  // Clean up event listener
  window.removeEventListener('keydown', handleGlobalKeydown)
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
          <AutoComplete
            ref="queueAutocompleteRef"
            v-model="queueInput"
            :suggestions="filteredQueues"
            option-label="queueName"
            placeholder="Select a queue"
            :loading="queuesLoading"
            dropdown
            force-selection
            show-clear
            class="min-w-80"
            @complete="searchQueues"
            @item-select="onQueueSelect"
            @change="queuesStore.selectedQueue = $event.value ? queuesStore.selectedQueue : null"
          />
          <IconField v-if="queuesStore.selectedQueue" class="flex-1">
            <InputText
              ref="filterInputRef"
              v-model="rsqlFilter"
              placeholder="Type / for RSQL filter suggestions"
              class="w-full"
              @focus="onFilterFocus"
              @blur="onFilterBlur"
              @keyup.enter="loadMessages"
            />
            <InputIcon class="pi pi-times cursor-pointer" @click="clearFilter" />
          </IconField>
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
          <DataTable
            :value="messages"
            :loading="loading"
            striped-rows
            row-hover
            paginator
            lazy
            selection-mode="single"
            :rows="queuesStore.pageSize"
            :total-records="totalRecords"
            table-style="table-layout: fixed"
            @page="onPage"
            @row-click="onRowClick"
          >
            <Column field="msgId" header="ID" class="w-1/12" />
            <Column field="msgDate" header="Date" class="w-1/12" />
            <Column field="msgCategory" header="Category" class="w-3/12" />
            <Column field="correlationId" header="Correlation Id" class="w-3/12" />
            <Column header="Headers" class="w-4/12">
              <template #body="{ data }">
                <div class="flex flex-col gap-1">
                  <div
                    v-for="(group, index) in getHeaderGroups(data.msgHeaders)"
                    :key="group.prefix + index"
                    :class="[
                      'px-2 py-1 rounded border border-surface-300 dark:border-surface-600',
                      getGroupClass(index),
                    ]"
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
            <Column field="status" header="Status" class="w-1/12">
              <template #body="{ data }">
                <Tag :value="data.status" :severity="getStatusSeverity(data.status)" />
              </template>
            </Column>
            <Column header="Actions" class="w-1/12">
              <template #body="{ data }">
                <div class="flex gap-2">
                  <Button
                    title="Republish"
                    icon="pi pi-envelope"
                    severity="secondary"
                    size="small"
                    text
                    @click.stop="openPublishWithData(data)"
                  />
                  <Button
                    v-if="data.status === 'PROCESSED'"
                    title="Mark as Pending"
                    icon="pi pi-refresh"
                    severity="primary"
                    size="small"
                    text
                    @click.stop="changeStatus(data, 'PENDING')"
                  />
                  <Button
                    v-else
                    title="Mark as Processed"
                    icon="pi pi-check"
                    severity="secondary"
                    size="small"
                    text
                    @click.stop="changeStatus(data, 'PROCESSED')"
                  />
                </div>
              </template>
            </Column>
            <template #paginatorstart>
              <span>Total: {{ totalRecords }} </span>
            </template>
            <template #paginatorend>
              <Select
                v-model="queuesStore.pageSize"
                :options="[10, 20, 50, 100, 250]"
                @change="onPage({ page: 0, rows: $event.value })"
              />
            </template>
          </DataTable>
        </div>

        <div class="w-1/4">
          <div>
            <div class="p-datatable-thead">
              <div class="p-datatable-header-cell">
                <div class="p-datatable-column-header-content">
                  <span class="p-datatable-column-title">Payload</span>
                  <span v-if="selectedMessage" class="text-sm"
                    >[{{ selectedMessage.payloadDate }}:{{ selectedMessage.payloadId }}]</span
                  >
                  <div v-if="selectedMessage" class="p-datatable-filter p-datatable-popover-filter">
                    <div class="flex gap-3">
                      <span
                        title="Copy"
                        class="cursor-pointer"
                        :class="payloadCopied ? 'pi pi-check' : 'pi pi-copy'"
                        @click="copyPayload"
                      ></span>
                      <span
                        title="Close"
                        class="cursor-pointer pi pi-times"
                        @click="closePayloadPanel"
                      ></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="selectedMessage" class="p-4">
              <pre
                class="bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-surface-0 p-4 rounded overflow-auto flex1-1 text-xs"
                >{{ JSON.stringify(selectedPayload, null, 2) }}</pre
              >
            </div>
            <div v-else class="p-4 rounded">Select a message to view payload</div>
          </div>
        </div>
      </div>
    </div>

    <FilterOverlay
      v-model="rsqlFilter"
      v-model:visible="filterOverlayVisible"
      :position="filterInputPosition"
      @select="onFilterSelect"
    />
  </div>
</template>
