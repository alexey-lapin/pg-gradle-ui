<script setup lang="ts">
import type { Message as MessageType, MessageStatus } from '@/types/dbq'
import Button from 'primevue/button'

interface Props {
  message: MessageType
}

defineProps<Props>()

const emit = defineEmits<{
  'change-status': [message: MessageType, status: MessageStatus]
  republish: [message: MessageType]
}>()
</script>

<template>
  <div class="flex gap-2">
    <Button
      title="Republish"
      icon="pi pi-envelope"
      severity="secondary"
      size="small"
      text
      @click.stop="emit('republish', message)"
    />
    <Button
      v-if="message.status === 'PROCESSED'"
      title="Mark as Pending"
      icon="pi pi-refresh"
      severity="primary"
      size="small"
      text
      @click.stop="emit('change-status', message, 'PENDING')"
    />
    <Button
      v-else
      title="Mark as Processed"
      icon="pi pi-check"
      severity="secondary"
      size="small"
      text
      @click.stop="emit('change-status', message, 'PROCESSED')"
    />
  </div>
</template>
