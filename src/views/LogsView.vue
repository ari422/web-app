<template>
  <div class="pb-16">
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Logs</h1>
          <div class="flex items-center space-x-2">
            <button 
              @click="clearLogs"
              class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <TrashIcon class="w-5 h-5" />
            </button>
            <button 
              @click="exportLogs"
              class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowDownTrayIcon class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6">
      <!-- Filter Controls -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-4">
        <div class="flex flex-wrap gap-2">
          <button
            v-for="type in logTypes"
            :key="type"
            @click="toggleFilter(type)"
            class="px-3 py-1 text-sm rounded-full border transition-colors"
            :class="filters.includes(type) 
              ? typeClasses[type]
              : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500'
            "
          >
            {{ type.toUpperCase() }}
          </button>
          <button
            @click="filters = [...logTypes]"
            class="px-3 py-1 text-sm text-blue-600 hover:text-blue-700"
          >
            All
          </button>
          <button
            @click="filters = []"
            class="px-3 py-1 text-sm text-gray-600 hover:text-gray-700"
          >
            None
          </button>
        </div>
      </div>

      <!-- Logs List -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div class="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
          <div 
            v-for="log in filteredLogs" 
            :key="log.timestamp"
            class="px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex items-center space-x-2 mb-1">
                  <span 
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                    :class="typeClasses[log.type]"
                  >
                    {{ log.type.toUpperCase() }}
                  </span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    {{ formatTime(log.timestamp) }}
                  </span>
                </div>
                <p class="text-sm text-gray-900 dark:text-white break-words">
                  {{ log.message }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="filteredLogs.length === 0" class="px-6 py-8 text-center">
            <DocumentTextIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-500 dark:text-gray-400">No logs to display</p>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          v-for="type in logTypes" 
          :key="type"
          class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 text-center"
        >
          <p class="text-2xl font-semibold" :class="typeTextClasses[type]">
            {{ logsByType[type] }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400 capitalize">{{ type }}</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { 
  TrashIcon, 
  ArrowDownTrayIcon, 
  DocumentTextIcon 
} from '@heroicons/vue/24/outline'
import { ref, computed } from 'vue'
import { useAppStore } from '../stores/app'

export default {
  name: 'LogsView',
  components: {
    TrashIcon,
    ArrowDownTrayIcon,
    DocumentTextIcon
  },
  setup() {
    const store = useAppStore()
    const filters = ref(['info', 'success', 'warning', 'error'])

    const logTypes = ['info', 'success', 'warning', 'error']

    const typeClasses = {
      info: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800',
      success: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border-green-200 dark:border-green-800',
      warning: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-800',
      error: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
    }

    const typeTextClasses = {
      info: 'text-blue-600 dark:text-blue-400',
      success: 'text-green-600 dark:text-green-400',
      warning: 'text-yellow-600 dark:text-yellow-400',
      error: 'text-red-600 dark:text-red-400'
    }

    const filteredLogs = computed(() => {
      return store.logs.filter(log => filters.value.includes(log.type))
    })

    const logsByType = computed(() => {
      const counts = {}
      logTypes.forEach(type => {
        counts[type] = store.logs.filter(log => log.type === type).length
      })
      return counts
    })

    const toggleFilter = (type) => {
      const index = filters.value.indexOf(type)
      if (index > -1) {
        filters.value.splice(index, 1)
      } else {
        filters.value.push(type)
      }
    }

    const clearLogs = () => {
      if (confirm('Clear all logs?')) {
        store.logs = []
      }
    }

    const exportLogs = () => {
      const data = JSON.stringify(store.logs, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bot-logs-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }

    const formatTime = (timestamp) => {
      return new Date(timestamp).toLocaleTimeString()
    }

    return {
      store,
      filters,
      logTypes,
      typeClasses,
      typeTextClasses,
      filteredLogs,
      logsByType,
      toggleFilter,
      clearLogs,
      exportLogs,
      formatTime
    }
  }
}
</script>