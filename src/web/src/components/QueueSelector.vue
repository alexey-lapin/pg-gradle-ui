<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Queue } from '@/types/dbq'
import AutoComplete, { type AutoCompleteOptionSelectEvent } from 'primevue/autocomplete'

interface Props {
  queues: Queue[]
  loading?: boolean
}

const modelValue = defineModel<Queue | null>({ required: true })
const props = defineProps<Props>()

const queueInput = ref<Queue | null>(modelValue.value)
const filteredQueues = ref<Queue[]>([])
const queueAutocompleteRef = ref<InstanceType<typeof AutoComplete> | null>(null)

const searchQueues = (event: { query: string }) => {
  if (!event.query) {
    filteredQueues.value = props.queues
  } else {
    filteredQueues.value = props.queues.filter((queue) =>
      queue.queueName.toLowerCase().includes(event.query.toLowerCase()),
    )
  }
}

const onQueueSelect = (event: AutoCompleteOptionSelectEvent) => {
  modelValue.value = event.value as Queue

  // Remove focus from the queue dropdown after selection
  setTimeout(() => {
    if (queueAutocompleteRef.value) {
      const el = (queueAutocompleteRef.value as any).$el as HTMLElement
      el?.querySelector('input')?.blur()
    }
  }, 100)
}

watch(
  () => modelValue.value,
  (newVal) => {
    queueInput.value = newVal
  },
)
</script>

<template>
  <AutoComplete
    ref="queueAutocompleteRef"
    v-model="queueInput"
    :suggestions="filteredQueues"
    option-label="queueName"
    placeholder="Select a queue"
    :loading="loading"
    dropdown
    force-selection
    show-clear
    class="min-w-80"
    @complete="searchQueues"
    @item-select="onQueueSelect"
    @change="(e) => (modelValue = e.value ? modelValue : null)"
    @keyup.esc="(e: KeyboardEvent) => ((e.target as HTMLInputElement) || null)?.blur()"
  />
</template>
