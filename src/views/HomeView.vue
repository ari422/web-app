<template>
  <main class="max-w-7xl mx-auto px-4 py-6">
    <!-- Main Bot Status -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Main Bot Status</h2>
        <div class="flex items-center space-x-2">
          <div class="flex items-center space-x-1">
            <div 
              class="w-3 h-3 rounded-full"
              :class="store.mainBot.wsConnected ? 'bg-green-500' : 'bg-red-500'"
            ></div>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              {{ store.mainBot.wsConnected ? 'WebSocket Connected' : 'WebSocket Disconnected' }}
            </span>
          </div>
        </div>
      </div>
      
      <div class="flex items-center space-x-4">
        <div class="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
          <CpuChipIcon class="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
        <div class="flex-1">
          <p class="font-medium text-gray-900 dark:text-white text-lg">
            {{ store.mainBot.username || 'Not Logged In' }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            ID: {{ store.mainBot.id || 'N/A' }}
          </p>
          <div class="flex items-center space-x-4 mt-2">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              <CheckCircleIcon class="w-3 h-3 mr-1" />
              API Ready
            </span>
            <span 
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
              :class="store.mainBot.wsConnected 
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'"
            >
              <SignalIcon class="w-3 h-3 mr-1" />
              {{ store.mainBot.wsConnected ? 'WS Connected' : 'WS Disconnected' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Connection Info -->
      <div class="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-500 dark:text-gray-400">Server:</span>
            <span class="ml-2 text-gray-900 dark:text-white">{{ store.serverUrl }}</span>
          </div>
          <div>
            <span class="text-gray-500 dark:text-gray-400">Session:</span>
            <span class="ml-2 text-gray-900 dark:text-white">
              {{ store.mainBot.session ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <p class="text-2xl font-semibold text-blue-600 dark:text-blue-400">
          {{ store.bots?.length || 0 }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Regular Bots</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <p class="text-2xl font-semibold text-green-600 dark:text-green-400">
          {{ activeBotsCount }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Active Bots</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <p class="text-2xl font-semibold text-purple-600 dark:text-purple-400">
          {{ store.totalRooms }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Available Rooms</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <p class="text-2xl font-semibold text-yellow-600 dark:text-yellow-400">
          {{ store.joinedRooms?.length || 0 }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Joined Rooms</p>
      </div>
    </div>
  </main>
</template>

<script>
import { 
  CpuChipIcon, 
  CheckCircleIcon, 
  SignalIcon,
  DocumentTextIcon
} from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import { computed } from 'vue'

export default {
  name: 'HomeView',
  components: {
    CpuChipIcon,
    CheckCircleIcon,
    SignalIcon,
    DocumentTextIcon
  },
  setup() {
    const store = useAppStore()

    const activeBotsCount = computed(() => {
      return store.bots?.filter(bot => bot.autoPost === true).length || 0
    })

    const recentLogs = computed(() => {
      return store.logs?.slice(0, 5) || []
    })

    const getLogBadgeClass = (type) => {
      switch (type) {
        case 'success': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
        case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        case 'warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
        default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      }
    }

    const formatTime = (timestamp) => {
      return new Date(timestamp).toLocaleTimeString()
    }

    return {
      store,
      activeBotsCount,
      recentLogs,
      getLogBadgeClass,
      formatTime
    }
  }
}
</script>