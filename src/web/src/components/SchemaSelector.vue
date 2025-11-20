<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Select from 'primevue/select'
import { useSchemaStore } from '@/stores/schema'
import { getSchemas } from '@/services/dbq-api'

const schemaStore = useSchemaStore()
const schemas = ref<string[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    schemas.value = await getSchemas()
    if (!schemaStore.selectedSchema) {
      if (schemaStore.preferredSchema) {
        if (schemas.value.includes(schemaStore.preferredSchema)) {
          schemaStore.selectedSchema = schemaStore.preferredSchema
        } else {
          schemaStore.preferredSchema = null
        }
      } else if (schemas.value.length == 1) {
        schemaStore.selectedSchema = schemas.value[0]
      }
    }
  } catch (error) {
    console.error('Failed to load schemas:', error)
  } finally {
    loading.value = false
  }
})

const needsSchemaSelection = computed(() => !schemaStore.selectedSchema)

const togglePreferredSchema = (schema: string) => {
  if (schemaStore.preferredSchema === schema) {
    schemaStore.preferredSchema = null
  } else {
    schemaStore.preferredSchema = schema
  }
}
</script>

<template>
  <div
    :class="[
      'schema-select-wrapper w-48',
      { 'schema-select-wrapper--attention': needsSchemaSelection },
    ]"
  >
    <Select
      v-model="schemaStore.selectedSchema"
      :options="schemas"
      placeholder="Select schema"
      :loading="loading"
      class="w-full"
    >
      <template #option="{ option }">
        <div class="flex items-center w-full">
          <span class="flex-1">{{ option }}</span>
          <i
            class="pi"
            :class="{
              'pi-star-fill': schemaStore.preferredSchema === option,
              'pi-star text-surface-400': schemaStore.preferredSchema !== option,
            }"
            @click="togglePreferredSchema(option)"
          />
        </div>
      </template>
    </Select>
  </div>
</template>

<style scoped>
.schema-select-wrapper {
  display: inline-block;
  border-radius: 0.75rem;
  box-sizing: border-box;
  transition: box-shadow 0.3s ease;
}

.schema-select-wrapper :deep(.p-select) {
  width: 100%;
  border-radius: 0.65rem;
}

.schema-select-wrapper--attention {
  padding: 2px;
  background: linear-gradient(
    120deg,
    rgba(248, 113, 113, 0.9),
    rgba(244, 114, 182, 0.9),
    rgba(129, 140, 248, 0.9),
    rgba(59, 130, 246, 0.9),
    rgba(248, 113, 113, 0.9)
  );
  background-size: 300% 300%;
  animation: schema-select-border 4s linear infinite;
  box-shadow: 0 0 18px rgba(59, 130, 246, 0.35);
}

.schema-select-wrapper--attention :deep(.p-select) {
  border-color: transparent;
  box-shadow: none;
}

@keyframes schema-select-border {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
