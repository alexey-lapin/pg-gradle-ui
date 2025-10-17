<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useDark, useToggle } from '@vueuse/core'
import { useSchemaStore } from '@/stores/schema'
import { getSchemas } from '@/services/dbq-api'
import Select from 'primevue/select'
import Menubar from 'primevue/menubar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import type { MenuItem } from 'primevue/menuitem'

const schemaStore = useSchemaStore()

const schemas = ref<string[]>([])
const loading = ref(false)

const isDark = useDark({ selector: 'html', attribute: 'class', valueDark: 'dark' })
const toggleDark = useToggle(isDark)

const menuItems = ref<MenuItem[]>([
  {
    label: 'Queues',
    icon: 'pi pi-list',
    route: '/queues',
  },
  {
    label: 'Exceptions',
    icon: 'pi pi-exclamation-triangle',
    route: '/exceptions',
  },
  {
    label: 'Modules',
    icon: 'pi pi-box',
    route: '/modules',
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
  <div class="min-h-screen">
    <Menubar :model="menuItems">
      <template #start>
        <div class="flex items-center gap-2 px-3">
          <i class="pi pi-database text-2xl text-primary-800 dark:text-primary-200"></i>
          <Tag value="DBQ" class="text-white text-xl bg-primary-800" />
          <span class="text-xl font-semibold text-surface-900 dark:text-surface-0">Admin</span>
        </div>
      </template>
      <template #item="{ item, label }">
        <RouterLink v-if="item.route" v-slot="{ navigate, isActive }" :to="item.route" custom>
          <Button
            :label="typeof label === 'function' ? label() : label"
            :icon="item.icon"
            text
            :severity="isActive ? 'primary' : 'secondary'"
            @click="navigate"
          />
        </RouterLink>
      </template>
      <template #end>
        <div class="flex items-center gap-2 px-3">
          <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Schema:</label>
          <Select
            v-model="schemaStore.selectedSchema"
            :options="schemas"
            placeholder="Select schema"
            :loading="loading"
            class="w-48"
          />
          <Button :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'" text @click="toggleDark()" />
        </div>
      </template>
    </Menubar>

    <main class="p-6">
      <RouterView />
    </main>
  </div>
</template>
