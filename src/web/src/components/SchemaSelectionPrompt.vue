<template>
  <div
    class="border border-surface-200 dark:border-surface-700 rounded-2xl bg-surface-0 dark:bg-surface-900 px-8 py-16 text-center flex flex-col items-center gap-4 shadow-sm"
  >
    <span
      class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-200"
      aria-hidden="true"
    >
      <i class="pi pi-database text-3xl"></i>
    </span>
    <div class="space-y-2 max-w-xl">
      <h2 class="text-2xl font-semibold text-surface-900 dark:text-surface-0">
        Select a schema to get started
      </h2>
      <p class="text-surface-600 dark:text-surface-400">
        Use the schema dropdown in the header to load your environment. Once a schema is selected,
        the page will automatically refresh with the appropriate data.
      </p>
    </div>
    <div class="text-sm text-surface-500 dark:text-surface-400">
      Tip: the schema selector lives in the navbar on the right.
    </div>
  </div>
</template>
