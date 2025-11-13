<template>
  <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <UserIcon class="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ store.mainBot.username }}
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">Bot Utama</p>
          </div>
        </div>
        <div class="text-right">
          <p class="text-sm text-gray-500 dark:text-gray-400">Status</p>
          <div class="flex items-center space-x-1">
            <div class="w-2 h-2 bg-green-500 rounded-full"></div>
            <span class="text-sm font-medium text-green-600 dark:text-green-400">Online</span>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { UserIcon } from '@heroicons/vue/24/outline'
import { useAppStore } from '../../stores/app'

export default {
  name: 'HomeHeader',
  components: {
    UserIcon
  },
  setup() {
    const store = useAppStore()
    return { store }
  }
}
</script>