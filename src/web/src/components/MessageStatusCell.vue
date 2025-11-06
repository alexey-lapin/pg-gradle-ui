<script setup lang="ts">
import type { MessageStatus } from '@/types/dbq'
import Tag from 'primevue/tag'

interface Props {
  status: MessageStatus
}

defineProps<Props>()

const getStatusSeverity = (status: MessageStatus) => {
  return status === 'PENDING' ? 'primary' : 'secondary'
}
</script>

<template>
  <Tag :value="status" :severity="getStatusSeverity(status)" />
</template>
