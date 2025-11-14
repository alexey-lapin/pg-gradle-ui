import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { type Ref, ref } from 'vue'
import { getQueues } from '@/services/dbq-api'
import type { Queue } from '@/types/dbq.ts'

export const useQueuesStore = defineStore('queues', () => {
  const pageSize = useLocalStorage('queues-page-size', 10)
  const selectedQueue = ref<Queue | null>(null)

  const visibleColumns = useLocalStorage('queues-visible-columns', {
    msgId: true,
    msgDate: true,
    msgCategory: true,
    correlationId: true,
    headers: true,
    status: true,
    actions: true,
  })

  const showPayloadPanel = useLocalStorage('queues-show-payload-panel', true)

  const columnOptions = [
    { key: 'msgId', label: 'ID' },
    { key: 'msgDate', label: 'Date' },
    { key: 'msgCategory', label: 'Category' },
    { key: 'correlationId', label: 'Correlation ID' },
    { key: 'headers', label: 'Headers' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
  ] as const

  const publishData: Ref<{
    queue: Queue | null
    category: string
    correlationId: string
    headers: string
    payload: string
  }> = ref({
    queue: null,
    category: '',
    correlationId: '',
    headers: '',
    payload: '',
  })

  const queuesCache = ref<Record<string, Queue[]>>({})
  const queuesLoading = ref<Record<string, boolean>>({})

  const setPublishData = (data: {
    queue: Queue | null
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
      queue: null,
      category: '',
      correlationId: '',
      headers: '',
      payload: '',
    }
  }

  const loadQueues = async (schema: string): Promise<Queue[]> => {
    if (queuesCache.value[schema]) {
      return queuesCache.value[schema]
    }

    if (queuesLoading.value[schema]) {
      await new Promise((resolve) => {
        const interval = setInterval(() => {
          if (!queuesLoading.value[schema]) {
            clearInterval(interval)
            resolve(null)
          }
        }, 50)
      })
      return queuesCache.value[schema] || []
    }

    queuesLoading.value[schema] = true
    try {
      const fetchedQueues = await getQueues(schema)
      queuesCache.value[schema] = fetchedQueues
      return fetchedQueues
    } catch (error) {
      console.error('Failed to load queues:', error)
      return []
    } finally {
      queuesLoading.value[schema] = false
    }
  }

  const isLoadingQueues = (schema: string): boolean => {
    return queuesLoading.value[schema] || false
  }

  return {
    pageSize,
    selectedQueue,
    visibleColumns,
    showPayloadPanel,
    columnOptions,
    publishData,
    setPublishData,
    clearPublishData,
    loadQueues,
    isLoadingQueues,
  }
})
