<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import InputText from 'primevue/inputtext'
import InputIcon from 'primevue/inputicon'
import IconField from 'primevue/iconfield'
import FilterOverlay from '@/components/FilterOverlay.vue'

interface Props {
  modelValue: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: []
  clear: []
}>()

const filterInputRef = ref<InstanceType<typeof InputText> | null>(null)
const filterOverlayVisible = ref(false)
const filterInputPosition = ref({ top: 0, left: 0, width: 0 })

const updateFilterInputPosition = () => {
  if (filterInputRef.value) {
    const inputElement = (filterInputRef.value as any).$el as HTMLInputElement
    const rect = inputElement.getBoundingClientRect()
    filterInputPosition.value = {
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
    }
  }
}

const onFilterFocus = () => {
  updateFilterInputPosition()
  filterOverlayVisible.value = true
}

const onFilterBlur = () => {
  // Delay closing to allow click on suggestions
  setTimeout(() => {
    filterOverlayVisible.value = false
  }, 200)
}

const onFilterSelect = (value: string) => {
  emit('update:modelValue', value)
  filterOverlayVisible.value = false
  const inputElement = (filterInputRef.value as any)?.$el as HTMLInputElement
  inputElement?.focus()
}

const clearFilter = () => {
  if (props.modelValue) {
    emit('update:modelValue', '')
    emit('clear')
  }
}

const handleSearch = () => {
  emit('search')
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  // Handle '/' key to focus filter input
  if (event.key === '/') {
    const target = event.target as HTMLElement
    // Only trigger if not already in an input field
    if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
      event.preventDefault()
      nextTick(() => {
        if (filterInputRef.value) {
          const inputElement = (filterInputRef.value as any).$el as HTMLInputElement
          inputElement.focus()
          updateFilterInputPosition()
          filterOverlayVisible.value = true
        }
      })
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})

defineExpose({
  focus: () => {
    const inputElement = (filterInputRef.value as any)?.$el as HTMLInputElement
    inputElement?.focus()
  },
})
</script>

<template>
  <div class="flex-1">
    <IconField>
      <InputText
        ref="filterInputRef"
        :model-value="modelValue"
        placeholder="Type / for RSQL filter suggestions"
        class="w-full"
        @update:model-value="emit('update:modelValue', $event || '')"
        @focus="onFilterFocus"
        @blur="onFilterBlur"
        @keyup.enter="handleSearch"
      />
      <InputIcon class="pi pi-times cursor-pointer" @click="clearFilter" />
    </IconField>

    <FilterOverlay
      :model-value="modelValue"
      v-model:visible="filterOverlayVisible"
      :position="filterInputPosition"
      @update:model-value="emit('update:modelValue', $event)"
      @select="onFilterSelect"
    />
  </div>
</template>
