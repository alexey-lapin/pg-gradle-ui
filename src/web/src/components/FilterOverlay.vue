<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'

interface Props {
  modelValue: string
  position?: { top: number; left: number; width: number }
}

interface FilterSuggestion {
  type: 'field' | 'operator' | 'example'
  label: string
  description?: string
  insert: string
}

const props = withDefaults(defineProps<Props>(), {
  position: () => ({ top: 0, left: 0, width: 0 }),
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  select: [value: string]
}>()

const visible = defineModel<boolean>('visible', { default: false })
const selectedIndex = ref(0)
const suggestionRefs = ref<HTMLElement[]>([])

const setSuggestionRef = (el: any, index: number) => {
  if (el) {
    suggestionRefs.value[index] = el
  }
}

// RSQL filter suggestions
const rsqlSuggestions: FilterSuggestion[] = [
  // Field examples
  {
    type: 'field',
    label: 'msgId',
    description: 'Filter by message ID',
    insert: 'msgId==',
  },
  {
    type: 'field',
    label: 'msgCategory',
    description: 'Filter by message category',
    insert: 'msgCategory==',
  },
  {
    type: 'field',
    label: 'status',
    description: 'Filter by message status',
    insert: 'status==',
  },
  {
    type: 'field',
    label: 'msgDate',
    description: 'Filter by message date',
    insert: 'msgDate==',
  },
  {
    type: 'field',
    label: 'correlationId',
    description: 'Filter by correlation ID',
    insert: 'correlationId==',
  },
  // Operators
  {
    type: 'operator',
    label: '== (equals)',
    description: 'Equality comparison',
    insert: '==',
  },
  {
    type: 'operator',
    label: '!= (not equals)',
    description: 'Inequality comparison',
    insert: '!=',
  },
  {
    type: 'operator',
    label: '=like= (like)',
    description: 'Pattern matching with wildcards (*)',
    insert: '=like=',
  },
  {
    type: 'operator',
    label: '=in= (in)',
    description: 'Check if value is in a list',
    insert: '=in=',
  },
  {
    type: 'operator',
    label: '=out= (not in)',
    description: 'Check if value is not in a list',
    insert: '=out=',
  },
  {
    type: 'operator',
    label: '; (and)',
    description: 'Logical AND operator',
    insert: ';',
  },
  {
    type: 'operator',
    label: ', (or)',
    description: 'Logical OR operator',
    insert: ',',
  },
  // Examples
  {
    type: 'example',
    label: 'Status is PENDING',
    description: 'status==PENDING',
    insert: 'status==PENDING',
  },
  {
    type: 'example',
    label: 'Category with wildcard',
    description: 'msgCategory=like=*user*',
    insert: 'msgCategory=like=*user*',
  },
  {
    type: 'example',
    label: 'Status in list',
    description: 'status=in=(PENDING,PROCESSED)',
    insert: 'status=in=(PENDING,PROCESSED)',
  },
  {
    type: 'example',
    label: 'Multiple conditions',
    description: 'status==PENDING;msgCategory=like=*user*',
    insert: 'status==PENDING;msgCategory=like=*user*',
  },
]

const filteredSuggestions = computed(() => {
  const query = props.modelValue.toLowerCase().trim()
  if (!query) {
    return rsqlSuggestions
  }

  return rsqlSuggestions.filter(
    (suggestion) =>
      suggestion.label.toLowerCase().includes(query) ||
      suggestion.description?.toLowerCase().includes(query) ||
      suggestion.insert.toLowerCase().includes(query),
  )
})

const selectSuggestion = (suggestion: FilterSuggestion) => {
  emit('update:modelValue', suggestion.insert)
  emit('select', suggestion.insert)
  visible.value = false
}

const scrollToSelected = () => {
  nextTick(() => {
    const selectedElement = suggestionRefs.value[selectedIndex.value]
    if (selectedElement) {
      selectedElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  })
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    selectedIndex.value = Math.min(selectedIndex.value + 1, filteredSuggestions.value.length - 1)
    scrollToSelected()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
    scrollToSelected()
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const filterSuggestion = filteredSuggestions.value[selectedIndex.value]
    if (filterSuggestion) {
      selectSuggestion(filterSuggestion)
    }
  } else if (event.key === 'Escape') {
    event.preventDefault()
    visible.value = false
  }
}

watch(visible, (newValue) => {
  if (newValue) {
    selectedIndex.value = 0
    suggestionRefs.value = []
    window.addEventListener('keydown', handleKeydown)
  } else {
    window.removeEventListener('keydown', handleKeydown)
  }
})

const getSuggestionTypeIcon = (type: string) => {
  switch (type) {
    case 'field':
      return 'pi pi-tag'
    case 'operator':
      return 'pi pi-code'
    case 'example':
      return 'pi pi-lightbulb'
    default:
      return 'pi pi-search'
  }
}

const getSuggestionTypeLabel = (type: string) => {
  switch (type) {
    case 'field':
      return 'Field'
    case 'operator':
      return 'Operator'
    case 'example':
      return 'Example'
    default:
      return ''
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible && filteredSuggestions.length > 0"
      class="filter-overlay-container"
      :style="{
        position: 'absolute',
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        zIndex: 1000,
      }"
    >
      <div class="filter-overlay-dropdown">
        <div class="max-h-96 overflow-y-auto">
          <div
            v-for="(suggestion, index) in filteredSuggestions"
            :key="index"
            :ref="(el) => setSuggestionRef(el, index)"
            :class="[
              'flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors',
              index === selectedIndex
                ? 'bg-primary-50 dark:bg-primary-900/20'
                : 'hover:bg-surface-50 dark:hover:bg-surface-800',
            ]"
            @click="selectSuggestion(suggestion)"
            @mouseenter="selectedIndex = index"
          >
            <i
              :class="getSuggestionTypeIcon(suggestion.type)"
              class="text-lg text-surface-600 dark:text-surface-400"
            ></i>
            <div class="flex-1">
              <div class="font-medium text-surface-900 dark:text-surface-0">
                {{ suggestion.label }}
              </div>
              <div
                v-if="suggestion.description"
                class="text-sm text-surface-600 dark:text-surface-400"
              >
                {{ suggestion.description }}
              </div>
            </div>
            <div class="text-xs text-surface-500 dark:text-surface-500">
              {{ getSuggestionTypeLabel(suggestion.type) }}
            </div>
          </div>
        </div>
        <div
          class="flex items-center justify-between text-xs text-surface-500 dark:text-surface-500 px-4 py-2 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900"
        >
          <div class="flex gap-4">
            <span><kbd class="kbd">↑↓</kbd> Navigate</span>
            <span><kbd class="kbd">Enter</kbd> Select</span>
            <span><kbd class="kbd">Esc</kbd> Close</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.filter-overlay-dropdown {
  background: var(--p-surface-0);
  border: 1px solid var(--p-surface-200);
  border-radius: 8px;
  box-shadow:
    0 10px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
  margin-top: 4px;
}

.dark .filter-overlay-dropdown {
  background: var(--p-surface-900);
  border-color: var(--p-surface-700);
}

.kbd {
  padding: 2px 6px;
  border: 1px solid var(--p-surface-300);
  border-radius: 4px;
  background: var(--p-surface-100);
  font-family: monospace;
  font-size: 11px;
}

.dark .kbd {
  border-color: var(--p-surface-600);
  background: var(--p-surface-800);
}
</style>
