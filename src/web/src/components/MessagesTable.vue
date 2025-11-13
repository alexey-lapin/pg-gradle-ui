<script setup lang="ts">
import type { Message as MessageType, MessageStatus } from '@/types/dbq'
import { useQueuesStore } from '@/stores/queues'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Select from 'primevue/select'
import MessageHeadersCell from '@/components/MessageHeadersCell.vue'
import MessageStatusCell from '@/components/MessageStatusCell.vue'
import MessageActionsCell from '@/components/MessageActionsCell.vue'

interface Props {
  messages: MessageType[]
  loading?: boolean
  totalRecords: number
  pageSize: number
}

defineProps<Props>()

const queuesStore = useQueuesStore()

const selectedRow = defineModel<MessageType | null>('selectedMessage', { default: null })

const emit = defineEmits<{
  page: [event: { page: number; rows: number }]
  'row-click': [message: MessageType]
  'change-status': [message: MessageType, status: MessageStatus]
  republish: [message: MessageType]
}>()

const onPage = (event: { page: number; rows: number }) => {
  emit('page', event)
}

const onRowClick = (event: { data: MessageType }) => {
  selectedRow.value = event.data
  emit('row-click', event.data)
}
</script>

<template>
  <DataTable
    v-model:selection="selectedRow"
    :value="messages"
    :loading="loading"
    striped-rows
    row-hover
    paginator
    lazy
    selection-mode="single"
    :rows="pageSize"
    :total-records="totalRecords"
    table-style="table-layout: fixed"
    @page="onPage"
    @row-click="onRowClick"
  >
    <Column v-if="queuesStore.visibleColumns.msgId" field="msgId" header="ID" class="w-1/12" />
    <Column
      v-if="queuesStore.visibleColumns.msgDate"
      field="msgDate"
      header="Date"
      class="w-1/12"
    />
    <Column
      v-if="queuesStore.visibleColumns.msgCategory"
      field="msgCategory"
      header="Category"
      class="w-3/12"
    />
    <Column
      v-if="queuesStore.visibleColumns.correlationId"
      field="correlationId"
      header="Correlation Id"
      class="w-3/12"
    />
    <Column v-if="queuesStore.visibleColumns.headers" header="Headers" class="w-4/12">
      <template #body="{ data }">
        <MessageHeadersCell :headers="data.msgHeaders" />
      </template>
    </Column>
    <Column v-if="queuesStore.visibleColumns.status" field="status" header="Status" class="w-1/12">
      <template #body="{ data }">
        <MessageStatusCell :status="data.status" />
      </template>
    </Column>
    <Column v-if="queuesStore.visibleColumns.actions" header="Actions" class="w-1/12">
      <template #body="{ data }">
        <MessageActionsCell
          :message="data"
          @change-status="(message, status) => emit('change-status', message, status)"
          @republish="emit('republish', $event)"
        />
      </template>
    </Column>
    <template #paginatorstart>
      <span>Total: {{ totalRecords }} </span>
    </template>
    <template #paginatorend>
      <Select
        :model-value="pageSize"
        :options="[10, 20, 50, 100, 250]"
        @change="onPage({ page: 0, rows: $event.value })"
      />
    </template>
  </DataTable>
</template>
