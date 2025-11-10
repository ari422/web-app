<template>
  <div>
    <!-- Room Target -->
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-4">
        <label for="roomTarget" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Room Target
        </label>
        <input
          id="roomTarget"
          v-model="store.roomTarget"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          placeholder="Enter room ID"
        >
      </div>

      <!-- Control Buttons -->
      <div class="grid grid-cols-2 gap-4 mb-6">
        <button
          @click="runAllBots"
          class="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
        >
          Run All
        </button>
        <button
          @click="joinAllBots"
          class="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Join All
        </button>
        <button
          @click="testPostAll"
          class="px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium"
        >
          Test Post All
        </button>
        <button
          @click="toggleAllAutoPost"
          class="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {{ store.allAutoPostOn ? 'OFF All' : 'ON All' }}
        </button>
      </div>

      <!-- Bot List -->
      <div class="space-y-4">
        <div
          v-for="bot in store.bots"
          :key="bot.username"
          class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <CpuChipIcon class="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p class="font-medium text-gray-900 dark:text-white">{{ bot.username }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  Auto Post: <span :class="bot.autoPost ? 'text-green-600' : 'text-red-600'">
                    {{ bot.autoPost ? 'ON' : 'OFF' }}
                  </span>
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="editBot(bot)"
                class="p-2 text-blue-600 hover:text-blue-700"
              >
                <Cog6ToothIcon class="w-5 h-5" />
              </button>
              <button
                @click="removeBot(bot.username)"
                class="p-2 text-red-600 hover:text-red-700"
              >
                <TrashIcon class="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Bot Modal -->
    <div v-if="showAddBot" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Add New Bot</h3>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
            <input
              v-model="newBot.username"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <div class="relative">
              <input
                :type="showNewBotPassword ? 'text' : 'password'"
                v-model="newBot.password"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pr-12"
              >
              <button
                type="button"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
                @click="showNewBotPassword = !showNewBotPassword"
              >
                <EyeIcon v-if="!showNewBotPassword" class="h-5 w-5 text-gray-400" />
                <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end space-x-3 mt-6">
          <button
            @click="showAddBot = false"
            class="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
          >
            Cancel
          </button>
          <button
            @click="addBot"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Bot
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { 
  CpuChipIcon, 
  Cog6ToothIcon, 
  TrashIcon, 
  EyeIcon, 
  EyeSlashIcon 
} from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'

export default {
  name: 'BotView',
  components: {
    CpuChipIcon,
    Cog6ToothIcon,
    TrashIcon,
    EyeIcon,
    EyeSlashIcon
  },
  setup() {
    const store = useAppStore()
    const showAddBot = ref(false)
    const showNewBotPassword = ref(false)
    
    const newBot = ref({
      username: '',
      password: '',
      autoPost: false,
      minInterval: 35,
      maxInterval: 42,
      autoMessages: []
    })

    const addBot = async () => {
      if (newBot.value.username && newBot.value.password) {
        const result = await apiService.login(newBot.value.username, newBot.value.password)
        if (result.success) {
          store.addBot({
            ...newBot.value,
            session: result.data.session
          })
          showAddBot.value = false
          newBot.value = { username: '', password: '', autoPost: false, minInterval: 35, maxInterval: 42, autoMessages: [] }
        }
      }
    }

    const removeBot = (username) => {
      if (confirm(`Hapus bot ${username}?`)) {
        store.removeBot(username)
      }
    }

    const editBot = (bot) => {
      // Implement edit bot functionality
      console.log('Edit bot:', bot)
    }

    const runAllBots = () => {
      store.addLog({ type: 'info', message: 'Running all bots...' })
    }

    const joinAllBots = async () => {
      if (!store.roomTarget) {
        alert('Please set room target first')
        return
      }
      store.addLog({ type: 'info', message: 'Joining all bots to room...' })
      for (const bot of store.bots) {
        await apiService.joinRoom(store.roomTarget, bot.session)
      }
    }

    const testPostAll = async () => {
      if (!store.roomTarget) {
        alert('Please set room target first')
        return
      }
      store.addLog({ type: 'info', message: 'Testing post for all bots...' })
      for (const bot of store.bots) {
        await apiService.sendMessage(store.roomTarget, 'Test message', bot.session)
      }
    }

    const toggleAllAutoPost = () => {
      store.bots.forEach(bot => {
        store.updateBot(bot.username, { autoPost: !store.allAutoPostOn })
      })
    }

    return {
      store,
      showAddBot,
      showNewBotPassword,
      newBot,
      addBot,
      removeBot,
      editBot,
      runAllBots,
      joinAllBots,
      testPostAll,
      toggleAllAutoPost
    }
  }
}
</script>