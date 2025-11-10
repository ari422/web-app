<template>
  <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Bot Management</h1>
        <button
          @click="showAddBot = true"
          class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon class="w-5 h-5 mr-2" />
          Add Bot
        </button>
      </div>
    </div>
  </header>
</template>

<script>
import { PlusIcon } from '@heroicons/vue/24/outline'

export default {
  name: 'BotHeader',
  components: {
    PlusIcon
  },
  setup() {
    const showAddBot = ref(false)
    
    return {
      showAddBot
    }
  }
}
</script>