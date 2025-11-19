<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useDark, useToggle } from '@vueuse/core'
import { useSchemaStore } from '@/stores/schema'
import { getSchemas, getUserInfo, getVersionInfo } from '@/services/dbq-api'
import Select from 'primevue/select'
import Menubar from 'primevue/menubar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import Popover from 'primevue/popover'
import type { MenuItem } from 'primevue/menuitem'
import type { UserInfo, VersionInfo } from '@/types/dbq'

const schemaStore = useSchemaStore()

const schemas = ref<string[]>([])
const loading = ref(false)
const userInfo = ref<UserInfo | null>(null)
const versionInfo = ref<VersionInfo | null>(null)
const avatarPopover = ref()

const isDark = useDark({ selector: 'html', attribute: 'class', valueDark: 'dark' })
const toggleDark = useToggle(isDark)

const avatarLabel = computed(() => {
  if (!userInfo.value?.email) return '👻'
  const { givenName, lastName } = userInfo.value
  const first = givenName?.charAt(0)?.toUpperCase() || ''
  const last = lastName?.charAt(0)?.toUpperCase() || ''
  return `${first}${last}`
})

const showSeparateName = computed(() => {
  if (!userInfo.value) return false
  const { givenName, lastName, fullName } = userInfo.value
  if (!givenName && !lastName) return false
  if (!fullName) return true
  const combinedName = `${givenName || ''} ${lastName || ''}`.trim()
  return combinedName !== fullName
})

const toggleUserInfo = (event: Event) => {
  if (!userInfo.value) return
  avatarPopover.value.toggle(event)
}

const menuItems = ref<MenuItem[]>([
  {
    label: 'Massages',
    icon: 'pi pi-envelope',
    route: '/massages',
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
    const [schemasResult, userResult, versionResult] = await Promise.allSettled([
      getSchemas(),
      getUserInfo(),
      getVersionInfo(),
    ])

    if (schemasResult.status === 'fulfilled') {
      schemas.value = schemasResult.value
      if (!schemaStore.selectedSchema && schemas.value.length > 0) {
        schemaStore.setSchema(schemas.value[0] ?? null)
      }
    } else {
      console.error('Failed to load schemas:', schemasResult.reason)
    }

    if (userResult.status === 'fulfilled') {
      userInfo.value = userResult.value
    } else {
      console.error('Failed to load user info:', userResult.reason)
    }

    if (versionResult.status === 'fulfilled') {
      versionInfo.value = versionResult.value
    } else {
      console.error('Failed to load version info:', versionResult.reason)
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Menubar :model="menuItems">
      <template #start>
        <div class="flex items-center gap-2 px-3">
          <i class="pi pi-database text-2xl text-primary-800 dark:text-primary-200"></i>
          <Tag value="dbq" class="text-white text-xl bg-primary-800" />
          <span class="text-xl font-semibold text-surface-900 dark:text-surface-0">Admin</span>
        </div>
      </template>
      <template #item="{ item, label }">
        <RouterLink v-if="item.route" v-slot="{ navigate, href, isActive }" :to="item.route" custom>
          <Button
            as="a"
            :href="href"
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
          <Button :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'" text @click="toggleDark()" />
          <Select
            v-model="schemaStore.selectedSchema"
            :options="schemas"
            placeholder="Select schema"
            :loading="loading"
            class="w-48"
          />
          <Avatar
            :label="avatarLabel"
            shape="square"
            size="large"
            class="cursor-pointer"
            @click="toggleUserInfo"
          />
          <Popover v-if="userInfo?.email" ref="avatarPopover">
            <div v-if="userInfo" class="p-4 min-w-64">
              <div class="flex flex-col gap-2">
                <div v-if="userInfo.fullName" class="font-semibold text-lg">
                  {{ userInfo.fullName }}
                </div>
                <div v-if="userInfo.email" class="text-sm text-surface-600 dark:text-surface-400">
                  {{ userInfo.email }}
                </div>
                <div v-if="showSeparateName" class="text-sm text-surface-500 dark:text-surface-500">
                  <span v-if="userInfo.givenName">{{ userInfo.givenName }}</span>
                  {{ ' ' }}
                  <span v-if="userInfo.lastName">{{ userInfo.lastName }}</span>
                </div>
              </div>
            </div>
          </Popover>
        </div>
      </template>
    </Menubar>

    <main class="flex-1 p-6">
      <RouterView />
    </main>

    <footer class="px-6 py-2">
      <div
        v-if="versionInfo?.version"
        class="text-xs text-surface-600 dark:text-surface-400 flex justify-center items-center"
      >
        <span>v{{ versionInfo.version }}</span>
        <span
          class="version-hash ml-1 font-mono inline-block max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300"
          >{{ versionInfo.gitCommit }}</span
        >
      </div>
    </footer>
  </div>
</template>

<style scoped>
footer:hover .version-hash {
  max-width: 20rem;
}
</style>
