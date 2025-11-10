<template>
  <div class="pb-16">
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Settings</h1>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Server Settings -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Server Configuration</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Server URL
            </label>
            <input
              v-model="serverUrl"
              type="text"
              placeholder="Enter server URL"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Current: {{ store.serverUrl }}
            </p>
          </div>
          
          <button
            @click="updateServerUrl"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Update Server URL
          </button>
        </div>
      </div>

      <!-- Theme Settings -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Theme</h2>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            v-for="theme in themes"
            :key="theme.id"
            @click="store.setTheme(theme.id)"
            class="p-4 rounded-lg border-2 transition-all"
            :class="store.theme === theme.id 
              ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800' 
              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
            "
          >
            <div class="flex flex-col items-center space-y-2">
              <div class="w-12 h-12 rounded-lg" :class="theme.preview"></div>
              <span class="text-sm font-medium text-gray-900 dark:text-white">{{ theme.name }}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Data Management -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Data Management</h2>
        
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              @click="exportData"
              class="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <ArrowDownTrayIcon class="w-5 h-5" />
              <span>Export Data</span>
            </button>
            
            <button
              @click="importData"
              class="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <ArrowUpTrayIcon class="w-5 h-5" />
              <span>Import Data</span>
            </button>
          </div>
          
          <button
            @click="clearAllData"
            class="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
          >
            <TrashIcon class="w-5 h-5" />
            <span>Clear All Data</span>
          </button>
        </div>
      </div>

      <!-- App Information -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">App Information</h2>
        
        <div class="space-y-3 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Version</span>
            <span class="text-gray-900 dark:text-white">1.0.0</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Bots Count</span>
            <span class="text-gray-900 dark:text-white">{{ store.bots.length }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Joined Rooms</span>
            <span class="text-gray-900 dark:text-white">{{ store.joinedRooms.length }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Logs Count</span>
            <span class="text-gray-900 dark:text-white">{{ store.logs.length }}</span>
          </div>
        </div>
      </div>

      <!-- Hidden file input for import -->
      <input
        ref="fileInput"
        type="file"
        accept=".json"
        class="hidden"
        @change="handleFileImport"
      >
    </main>
  </div>
</template>

<script>
import { 
  ArrowDownTrayIcon, 
  ArrowUpTrayIcon, 
  TrashIcon 
} from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useAppStore } from '../stores/app'

export default {
  name: 'SettingsView',
  components: {
    ArrowDownTrayIcon,
    ArrowUpTrayIcon,
    TrashIcon
  },
  setup() {
    const store = useAppStore()
    const fileInput = ref(null)
    const serverUrl = ref(store.serverUrl)

    const themes = [
      { id: 'light', name: 'Light', preview: 'bg-white border border-gray-300' },
      { id: 'dark', name: 'Dark', preview: 'bg-gray-900 border border-gray-700' },
      { id: 'blue', name: 'Blue', preview: 'bg-blue-50 border border-blue-200' },
      { id: 'green', name: 'Green', preview: 'bg-green-50 border border-green-200' }
    ]

    const updateServerUrl = () => {
      if (serverUrl.value.trim()) {
        store.setServerUrl(serverUrl.value.trim())
        store.addLog({ type: 'success', message: `Server URL updated to: ${serverUrl.value}` })
        alert('Server URL updated successfully!')
      }
    }

    const exportData = () => {
      const data = {
        bots: store.bots,
        roomTarget: store.roomTarget,
        joinedRooms: store.joinedRooms,
        serverUrl: store.serverUrl,
        theme: store.theme,
        logs: store.logs,
        exportDate: new Date().toISOString()
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bot-manager-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      store.addLog({ type: 'success', message: 'Data exported successfully' })
    }

    const importData = () => {
      fileInput.value.click()
    }

    const handleFileImport = (event) => {
      const file = event.target.files[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          
          if (confirm('This will replace all current data. Continue?')) {
            // Import data to store
            if (data.bots) store.bots = data.bots
            if (data.roomTarget) store.roomTarget = data.roomTarget
            if (data.joinedRooms) store.joinedRooms = data.joinedRooms
            if (data.serverUrl) store.setServerUrl(data.serverUrl)
            if (data.theme) store.setTheme(data.theme)
            if (data.logs) store.logs = data.logs

            store.addLog({ type: 'success', message: 'Data imported successfully' })
            alert('Data imported successfully!')
          }
        } catch (error) {
          store.addLog({ type: 'error', message: `Failed to import data: ${error.message}` })
          alert('Failed to import data: Invalid file format')
        }
      }
      reader.readAsText(file)
      event.target.value = '' // Reset input
    }

    const clearAllData = () => {
      if (confirm('This will clear ALL data including bots, rooms, and logs. This action cannot be undone. Continue?')) {
        localStorage.clear()
        location.reload() // Reload to reset all state
      }
    }

    return {
      store,
      fileInput,
      serverUrl,
      themes,
      updateServerUrl,
      exportData,
      importData,
      handleFileImport,
      clearAllData
    }
  }
}
</script>