import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { ref } from 'vue'

export const useQueuesStore = defineStore('queues', () => {
  const pageSize = useLocalStorage('queues-page-size', 10)

  const publishData = ref({
    queue: '',
    category: '',
    correlationId: '',
    headers: '',
    payload: '',
  })

  const setPublishData = (data: {
    queue: string
    category?: string
    correlationId?: string
    headers?: string
    payload?: string
  }) => {
    publishData.value = {
      queue: data.queue,
      category: data.category || '',
      correlationId: data.correlationId || '',
      headers: data.headers || '',
      payload: data.payload || '',
    }
  }

  const clearPublishData = () => {
    publishData.value = {
      queue: '',
      category: '',
      correlationId: '',
      headers: '',
      payload: '',
    }
  }

  return {
    pageSize,
    publishData,
    setPublishData,
    clearPublishData,
  }
})
