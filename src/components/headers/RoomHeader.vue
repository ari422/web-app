<template>
  <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Rooms</h1>
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-500 dark:text-gray-400">
            {{ store.totalRooms }} rooms
          </span>
          <button 
            @click="refreshRooms"
            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            :disabled="loading"
          >
            <ArrowPathIcon class="w-5 h-5" :class="{ 'animate-spin': loading }" />
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { ArrowPathIcon } from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useAppStore } from '../../stores/app'
import apiService from '../../services/api'

export default {
  name: 'RoomHeader',
  components: {
    ArrowPathIcon
  },
  setup() {
    const store = useAppStore()
    const loading = ref(false)

    const refreshRooms = async () => {
      loading.value = true
      await apiService.getAllRooms(store)
      loading.value = false
    }

    return {
      store,
      loading,
      refreshRooms
    }
  }
}
</script>