import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export const useQueuesStore = defineStore('queues', () => {
  const pageSize = useLocalStorage('queues-page-size', 10)

  return {
    pageSize,
  }
})
