import { defineStore } from 'pinia'
import { type Ref, ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export const useSchemaStore = defineStore('schema', () => {
  const selectedSchema = ref<string | null>()

  const preferredSchema: Ref<string | null> = useLocalStorage('dbq-preferred-schema', null)

  return {
    selectedSchema,
    preferredSchema,
  }
})
