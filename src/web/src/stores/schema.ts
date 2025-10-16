import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'dbq-selected-schema'

export const useSchemaStore = defineStore('schema', () => {
  const selectedSchema = ref<string | null>(localStorage.getItem(STORAGE_KEY))

  watch(selectedSchema, (newSchema) => {
    if (newSchema) {
      localStorage.setItem(STORAGE_KEY, newSchema)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  })

  function setSchema(schema: string | null) {
    selectedSchema.value = schema
  }

  return {
    selectedSchema,
    setSchema,
  }
})
