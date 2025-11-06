<script setup lang="ts">
interface Props {
  headers: Record<string, string>
}

defineProps<Props>()

const getHeaderPrefix = (key: string): string => {
  const parts = key.split('.')
  return parts.length > 1 ? parts[0]! : ''
}

const getSortedHeaders = (headers: Record<string, string>) => {
  return Object.entries(headers).sort(([a], [b]) => a.localeCompare(b))
}

const getHeaderGroups = (headers: Record<string, string>) => {
  const sorted = getSortedHeaders(headers)
  const groups: { prefix: string; headers: [string, string][] }[] = []

  sorted.forEach(([key, value]) => {
    const prefix = getHeaderPrefix(key)
    const lastGroup = groups[groups.length - 1]

    if (lastGroup && lastGroup.prefix === prefix) {
      lastGroup.headers.push([key, value])
    } else {
      groups.push({ prefix, headers: [[key, value]] })
    }
  })

  return groups
}

const getGroupClass = (index: number): string => {
  return index % 2 === 0 ? 'bg-primary-50 dark:bg-primary-950' : 'bg-surface-50 dark:bg-surface-800'
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <div
      v-for="(group, index) in getHeaderGroups(headers)"
      :key="group.prefix + index"
      :class="[
        'px-2 py-1 rounded border border-surface-300 dark:border-surface-600',
        getGroupClass(index),
      ]"
    >
      <div
        v-for="[key, value] in group.headers"
        :key="key"
        class="text-xs font-mono text-surface-900 dark:text-surface-0 overflow-hidden text-ellipsis whitespace-nowrap hover:whitespace-normal hover:break-all hover:overflow-visible hover:z-10 hover:relative hover:bg-inherit cursor-default"
      >
        {{ key }}: {{ value }}
      </div>
    </div>
  </div>
</template>
