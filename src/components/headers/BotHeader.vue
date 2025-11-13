<template>
  <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Bot Management</h1>
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-500 dark:text-gray-400">
            {{ store.bots?.length || 0 }} bots
          </span>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { useAppStore } from '../../stores/app'

export default {
  name: 'BotHeader',
  setup() {
    const store = useAppStore()
    return { store }
  }
}
</script>