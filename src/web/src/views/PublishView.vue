<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSchemaStore } from '@/stores/schema'
import { useQueuesStore } from '@/stores/queues'
import { getQueues } from '@/services/dbq-api'
import AutoComplete from 'primevue/autocomplete'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

const router = useRouter()
const schemaStore = useSchemaStore()
const queuesStore = useQueuesStore()

const queues = ref<string[]>([])
const selectedQueue = ref<string | null>(null)
const queueInput = ref<string>('')
const filteredQueues = ref<string[]>([])
const queuesLoading = ref(false)

const msgCategory = ref('')
const correlationIdValue = ref('')
const msgHeaders = ref('')
const payloadValue = ref('')

const headersError = ref('')
const payloadError = ref('')

const headersRawMode = ref(true)
const headersList = ref<{ key: string; value: string }[]>([])

const validateJson = (value: string): boolean => {
  if (!value.trim()) return true
  try {
    JSON.parse(value)
    return true
  } catch {
    return false
  }
}

const validateHeaders = () => {
  if (!msgHeaders.value.trim()) {
    headersError.value = ''
    return
  }
  headersError.value = validateJson(msgHeaders.value) ? '' : 'Invalid JSON format'
}

const validatePayload = () => {
  if (!payloadValue.value.trim()) {
    payloadError.value = ''
    return
  }
  payloadError.value = validateJson(payloadValue.value) ? '' : 'Invalid JSON format'
}

const toggleHeadersMode = () => {
  if (headersRawMode.value) {
    try {
      if (msgHeaders.value.trim()) {
        const parsed = JSON.parse(msgHeaders.value)
        headersList.value = Object.entries(parsed).map(([key, value]) => ({
          key,
          value: String(value),
        }))
      } else {
        headersList.value = []
      }
    } catch {
      headersList.value = []
    }
  } else {
    const obj: Record<string, string> = {}
    headersList.value.forEach(({ key, value }) => {
      if (key.trim()) {
        obj[key] = value
      }
    })
    msgHeaders.value = Object.keys(obj).length > 0 ? JSON.stringify(obj, null, 2) : ''
  }
  headersRawMode.value = !headersRawMode.value
}

const addHeader = () => {
  headersList.value.push({ key: '', value: '' })
}

const removeHeader = (index: number) => {
  headersList.value.splice(index, 1)
}

const searchQueues = (event: { query: string }) => {
  if (!event.query) {
    filteredQueues.value = queues.value
  } else {
    filteredQueues.value = queues.value.filter((queue) =>
      queue.toLowerCase().includes(event.query.toLowerCase()),
    )
  }
}

const onQueueSelect = (event: { value: string }) => {
  selectedQueue.value = event.value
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

onMounted(() => {
  const data = queuesStore.publishData
  selectedQueue.value = data.queue || null
  queueInput.value = data.queue
  msgCategory.value = data.category
  correlationIdValue.value = data.correlationId
  msgHeaders.value = data.headers
  payloadValue.value = data.payload

  if (schemaStore.selectedSchema) {
    loadQueues()
  }
})

onUnmounted(() => {
  queuesStore.clearPublishData()
})

watch(
  () => schemaStore.selectedSchema,
  () => {
    selectedQueue.value = null
    queueInput.value = ''
    loadQueues()
  },
)

const handlePublish = () => {
  if (headersRawMode.value) {
    validateHeaders()
  } else {
    const obj: Record<string, string> = {}
    headersList.value.forEach(({ key, value }) => {
      if (key.trim()) {
        obj[key] = value
      }
    })
    msgHeaders.value = Object.keys(obj).length > 0 ? JSON.stringify(obj, null, 2) : ''
    headersError.value = ''
  }

  validatePayload()

  if (headersError.value || payloadError.value) {
    return
  }

  console.log('Publishing message...')
}

const handleCancel = () => {
  router.back()
}
</script>

<template>
  <div class="space-y-4">
    <Message v-if="!schemaStore.selectedSchema" severity="info">
      Please select a schema from the navbar to continue
    </Message>

    <div v-else class="space-y-4">
      <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Publish Message</h1>

      <div class="space-y-4 max-w-4xl">
        <div class="flex flex-col gap-2">
          <label class="font-semibold">Queue</label>
          <AutoComplete
            v-model="queueInput"
            :suggestions="filteredQueues"
            placeholder="Select a queue"
            :loading="queuesLoading"
            dropdown
            force-selection
            show-clear
            class="w-80"
            @complete="searchQueues"
            @item-select="onQueueSelect"
            @change="selectedQueue = $event.value ? selectedQueue : null"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-semibold">Category</label>
          <InputText v-model="msgCategory" placeholder="Message category" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-semibold">Correlation ID</label>
          <InputText v-model="correlationIdValue" placeholder="Correlation ID" />
        </div>
        <div class="flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <label class="font-semibold">Headers</label>
            <Button
              :label="headersRawMode ? 'Form' : 'Raw'"
              size="small"
              text
              @click="toggleHeadersMode"
            />
          </div>
          <div v-if="headersRawMode" class="space-y-1">
            <Textarea
              v-model="msgHeaders"
              placeholder='{"key": "value"}'
              rows="5"
              class="font-mono text-sm w-full"
              :invalid="!!headersError"
              @blur="validateHeaders"
            />
            <small v-if="headersError" class="text-red-500">{{ headersError }}</small>
          </div>
          <div v-else class="space-y-2">
            <div v-for="(header, index) in headersList" :key="index" class="flex gap-2">
              <InputText v-model="header.key" placeholder="Key" class="flex-1" />
              <InputText v-model="header.value" placeholder="Value" class="flex-1" />
              <Button
                icon="pi pi-trash"
                severity="secondary"
                size="small"
                text
                @click="removeHeader(index)"
              />
            </div>
            <Button label="Add Header" icon="pi pi-plus" size="small" outlined @click="addHeader" />
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-semibold">Payload</label>
          <Textarea
            v-model="payloadValue"
            placeholder="{}"
            rows="15"
            class="font-mono text-sm"
            :invalid="!!payloadError"
            @blur="validatePayload"
          />
          <small v-if="payloadError" class="text-red-500">{{ payloadError }}</small>
        </div>
      </div>

      <div class="flex gap-2">
        <Button label="Publish" severity="primary" outlined @click="handlePublish" />
        <Button label="Cancel" severity="secondary" outlined @click="handleCancel" />
      </div>
    </div>
  </div>
</template>
