<template>
  <div class="pb-16">
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <h1 class="text-lg font-semibold text-gray-900 dark:text-white">API Tools</h1>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Request Builder -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">HTTP Request Builder</h2>
        
        <div class="space-y-4">
          <!-- Method and Session Selection -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                HTTP Method
              </label>
              <select 
                v-model="request.method"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Use Session
              </label>
              <select 
                v-model="request.session"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">No Session</option>
                <option value="main">Main Bot</option>
                <option 
                  v-for="bot in store.bots" 
                  :key="bot.username"
                  :value="bot.username"
                >
                  {{ bot.username }}
                </option>
              </select>
            </div>
          </div>

          <!-- Endpoint -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Endpoint
            </label>
            <div class="flex space-x-2">
              <span class="inline-flex items-center px-3 py-2 border border-r-0 border-gray-300 dark:border-gray-600 rounded-l-md bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-400 text-sm">
                /api
              </span>
              <input
                v-model="request.endpoint"
                type="text"
                placeholder="chat-rooms/room-id/messages"
                class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
            </div>
          </div>

          <!-- Request Body -->
          <div v-if="['POST', 'PUT', 'PATCH'].includes(request.method)">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Request Body (JSON)
            </label>
            <textarea
              v-model="request.body"
              rows="4"
              placeholder='{"key": "value"}'
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm"
            ></textarea>
          </div>

          <!-- Send Button -->
          <button
            @click="sendRequest"
            :disabled="!request.endpoint || loading"
            class="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            <span v-if="loading">Sending...</span>
            <span v-else>Send Request</span>
          </button>
        </div>
      </div>

      <!-- Response -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Response</h2>
        
        <div v-if="response">
          <!-- Status -->
          <div class="mb-4">
            <span 
              class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
              :class="response.status >= 200 && response.status < 300 
                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
              "
            >
              Status: {{ response.status }}
            </span>
            <span class="ml-2 text-sm text-gray-500 dark:text-gray-400">
              Time: {{ response.time }}ms
            </span>
          </div>

          <!-- Response Body -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Response Body
            </label>
            <pre class="bg-gray-100 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto text-sm"><code>{{ formattedResponse }}</code></pre>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500 dark:text-gray-400">
          <WrenchIcon class="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No response yet. Send a request to see the response here.</p>
        </div>
      </div>

      <!-- Request History -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Request History</h2>
          <button 
            @click="clearHistory"
            class="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            Clear
          </button>
        </div>
        
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div 
            v-for="(item, index) in requestHistory" 
            :key="index"
            class="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
            @click="loadRequest(item)"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <span 
                  class="px-2 py-1 text-xs rounded-full font-medium"
                  :class="item.status >= 200 && item.status < 300 
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                  "
                >
                  {{ item.method }}
                </span>
                <span class="text-sm text-gray-900 dark:text-white truncate flex-1">
                  {{ item.endpoint }}
                </span>
              </div>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ item.time }}ms
              </span>
            </div>
          </div>

          <div v-if="requestHistory.length === 0" class="text-center py-4 text-gray-500 dark:text-gray-400">
            <p>No request history</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { WrenchIcon } from '@heroicons/vue/24/outline'
import { ref, computed } from 'vue'
import { useAppStore } from '../stores/app'

export default {
  name: 'ToolsView',
  components: {
    WrenchIcon
  },
  setup() {
    const store = useAppStore()
    const loading = ref(false)
    const response = ref(null)
    
    const request = ref({
      method: 'GET',
      endpoint: '',
      body: '{}',
      session: 'main'
    })

    const requestHistory = ref(JSON.parse(localStorage.getItem('requestHistory') || '[]'))

    const formattedResponse = computed(() => {
      if (!response.value) return ''
      try {
        return JSON.stringify(JSON.parse(response.value.body), null, 2)
      } catch {
        return response.value.body
      }
    })

    const getSession = () => {
      if (request.value.session === 'main') {
        return store.mainBot.session
      } else if (request.value.session) {
        const bot = store.bots.find(b => b.username === request.value.session)
        return bot ? bot.session : null
      }
      return null
    }

    const sendRequest = async () => {
      loading.value = true
      const startTime = Date.now()
      
      try {
        const session = getSession()
        const headers = {
          'Content-Type': 'application/json'
        }

        if (session) {
          headers['Cookie'] = session
        }

        const options = {
          method: request.value.method,
          headers
        }

        if (['POST', 'PUT', 'PATCH'].includes(request.value.method)) {
          options.body = request.value.body
        }

        const fullUrl = `/api${request.value.endpoint}`
        const fetchResponse = await fetch(fullUrl, options)
        const responseBody = await fetchResponse.text()

        const endTime = Date.now()
        const responseTime = endTime - startTime

        response.value = {
          status: fetchResponse.status,
          body: responseBody,
          time: responseTime
        }

        // Add to history
        const historyItem = {
          ...request.value,
          status: fetchResponse.status,
          time: responseTime,
          timestamp: new Date().toISOString()
        }
        
        requestHistory.value.unshift(historyItem)
        if (requestHistory.value.length > 50) {
          requestHistory.value = requestHistory.value.slice(0, 50)
        }
        localStorage.setItem('requestHistory', JSON.stringify(requestHistory.value))

        store.addLog({ 
          type: fetchResponse.ok ? 'success' : 'error',
          message: `${request.value.method} ${request.value.endpoint} - ${fetchResponse.status} (${responseTime}ms)`
        })

      } catch (error) {
        store.addLog({ 
          type: 'error',
          message: `Request failed: ${error.message}`
        })
        response.value = {
          status: 0,
          body: error.message,
          time: Date.now() - startTime
        }
      }
      
      loading.value = false
    }

    const loadRequest = (item) => {
      request.value = { ...item }
    }

    const clearHistory = () => {
      if (confirm('Clear request history?')) {
        requestHistory.value = []
        localStorage.setItem('requestHistory', '[]')
      }
    }

    return {
      store,
      loading,
      request,
      response,
      requestHistory,
      formattedResponse,
      sendRequest,
      loadRequest,
      clearHistory
    }
  }
}
</script>