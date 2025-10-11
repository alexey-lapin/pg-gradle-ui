<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSchemaStore } from '@/stores/schema'
import { getSchemas } from '@/services/dbq-api'
import Select from 'primevue/select'
import Menubar from 'primevue/menubar'

const router = useRouter()
const schemaStore = useSchemaStore()

const schemas = ref<string[]>([])
const loading = ref(false)

const menuItems = ref([
  {
    label: 'Queues',
    icon: 'pi pi-list',
    command: () => router.push('/queues'),
  },
  {
    label: 'Exceptions',
    icon: 'pi pi-exclamation-triangle',
    command: () => router.push('/exceptions'),
  },
  {
    label: 'Modules',
    icon: 'pi pi-box',
    command: () => router.push('/modules'),
  },
])

onMounted(async () => {
  loading.value = true
  try {
    schemas.value = await getSchemas()
    if (!schemaStore.selectedSchema && schemas.value.length > 0) {
      schemaStore.setSchema(schemas.value[0] ?? null)
    }
  } catch (error) {
    console.error('Failed to load schemas:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-surface-50">
    <Menubar :model="menuItems" class="border-b border-surface-200">
      <template #start>
        <div class="flex items-center gap-3 px-3">
          <i class="pi pi-database text-2xl text-primary"></i>
          <span class="text-xl font-semibold">DBQ Admin</span>
        </div>
      </template>
      <template #end>
        <div class="flex items-center gap-2 px-3">
          <label class="text-sm font-medium">Schema:</label>
          <Select
            v-model="schemaStore.selectedSchema"
            :options="schemas"
            placeholder="Select schema"
            :loading="loading"
            class="w-48"
          />
        </div>
      </template>
    </Menubar>

    <main class="p-6">
      <RouterView />
    </main>
  </div>
</template>
