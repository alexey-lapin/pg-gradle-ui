<script setup lang="ts">
import { ref } from 'vue'
import type { Message as MessageType } from '@/types/dbq'

interface Props {
  message: MessageType | null
  payload: unknown
  loading?: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const payloadCopied = ref(false)

const copyPayload = async (payload: unknown) => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
    payloadCopied.value = true
    setTimeout(() => {
      payloadCopied.value = false
    }, 2000)
  } catch (error) {
    console.error('Failed to copy payload:', error)
  }
}
</script>

<template>
  <div class="sticky top-6 max-h-[calc(100vh-8rem)] overflow-auto">
    <div class="p-datatable-thead">
      <div class="p-datatable-header-cell">
        <div class="p-datatable-column-header-content">
          <span class="p-datatable-column-title">Payload</span>
          <span v-if="message" class="text-sm"
            >[{{ message.payloadDate }}:{{ message.payloadId }}]</span
          >
          <div v-if="message" class="p-datatable-filter p-datatable-popover-filter">
            <div class="flex gap-3">
              <span
                title="Copy"
                class="cursor-pointer"
                :class="payloadCopied ? 'pi pi-check' : 'pi pi-copy'"
                @click="copyPayload(payload)"
              ></span>
              <span title="Close" class="cursor-pointer pi pi-times" @click="emit('close')"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="message" class="p-4">
      <pre
        class="bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-surface-0 p-4 rounded overflow-auto text-xs max-h-[calc(100vh-16rem)]"
        >{{ JSON.stringify(payload, null, 2) }}</pre
      >
    </div>
    <div v-else class="p-4 rounded">Select a message to view payload</div>
  </div>
</template>
