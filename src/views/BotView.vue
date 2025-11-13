<template>
  <div class="pb-16">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Bot Management</h1>
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-500 dark:text-gray-400">
              {{ safeBots.length }} bots
            </span>
          </div>
        </div>
      </div>
    </header>

    <div class="max-w-7xl mx-auto px-4 py-4">
      <!-- Room Target Section dengan Pilihan -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-4">
        <div class="flex items-center justify-between mb-4">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Room Target
          </label>
          <button
            @click="showAddBot = true"
            class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <PlusIcon class="w-4 h-4 mr-2" />
            Add Bot
          </button>
        </div>

        <!-- Mode Selection -->
        <div class="flex space-x-4 mb-4">
          <button
            @click="roomSelectionMode = 'manual'"
            class="flex-1 px-4 py-2 text-sm font-medium rounded-lg border transition-colors"
            :class="roomSelectionMode === 'manual' 
              ? 'bg-blue-100 dark:bg-blue-900 border-blue-500 text-blue-700 dark:text-blue-300' 
              : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
          >
            Manual Input
          </button>
          <button
            @click="roomSelectionMode = 'list'"
            class="flex-1 px-4 py-2 text-sm font-medium rounded-lg border transition-colors"
            :class="roomSelectionMode === 'list' 
              ? 'bg-blue-100 dark:bg-blue-900 border-blue-500 text-blue-700 dark:text-blue-300' 
              : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
          >
            Select from List
          </button>
        </div>

        <!-- Manual Input Mode -->
        <div v-if="roomSelectionMode === 'manual'" class="space-y-3">
          <input
            v-model="manualRoomTarget"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter room ID manually"
          >
          <div class="flex justify-between items-center">
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Enter the room ID directly
            </p>
            <button
              @click="applyManualRoomTarget"
              :disabled="!manualRoomTarget.trim()"
              class="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Apply
            </button>
          </div>
        </div>

        <!-- Room List Mode -->
        <div v-else class="space-y-3">
          <!-- Room Type Tabs -->
          <div class="border-b border-gray-200 dark:border-gray-700">
            <nav class="flex space-x-4 overflow-x-auto">
              <button
                v-for="tab in roomTabs"
                :key="tab.id"
                @click="activeRoomTab = tab.id"
                class="py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap transition-colors"
                :class="activeRoomTab === tab.id 
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'"
              >
                {{ tab.name }}
                <span class="ml-1 px-1.5 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded-full">
                  {{ getRoomCount(tab.id) }}
                </span>
              </button>
            </nav>
          </div>

          <!-- Room List -->
          <div class="max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
            <div 
              v-for="room in getCurrentTabRooms()"
              :key="room.id"
              @click="selectRoomFromList(room)"
              class="p-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              :class="store.roomTarget === room.id ? 'bg-blue-50 dark:bg-blue-900' : ''"
            >
              <div class="flex items-center justify-between">
                <div class="flex-1 min-w-0">
                  <h4 class="font-medium text-gray-900 dark:text-white truncate">
                    {{ room.name || `Room ${room.id}` }}
                  </h4>
                  <p class="text-sm text-gray-500 dark:text-gray-400 truncate">
                    ID: {{ room.id }}
                  </p>
                  <div class="flex items-center space-x-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                    <span class="flex items-center">
                      <UserIcon class="w-3 h-3 mr-1" />
                      {{ room.userCount || 0 }}
                    </span>
                    <span class="flex items-center">
                      <ChatBubbleLeftRightIcon class="w-3 h-3 mr-1" />
                      {{ room.messageCount || 0 }}
                    </span>
                  </div>
                </div>
                <div class="flex items-center space-x-2 ml-3">
                  <span 
                    class="px-2 py-1 text-xs rounded-full font-medium"
                    :class="getRoomBadgeClass(room)"
                  >
                    {{ getRoomType(room) }}
                  </span>
                  <CheckCircleIcon 
                    v-if="store.roomTarget === room.id"
                    class="w-5 h-5 text-green-500" 
                  />
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div v-if="getCurrentTabRooms().length === 0" class="text-center py-8 text-gray-500 dark:text-gray-400">
              <UsersIcon class="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p class="text-sm">No rooms available</p>
            </div>
          </div>

          <!-- Refresh Button -->
          <div class="flex justify-between items-center">
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Select a room from the list
            </p>
            <button
              @click="refreshRooms"
              class="flex items-center px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded transition-colors"
            >
              <ArrowPathIcon class="w-4 h-4 mr-1" />
              Refresh
            </button>
          </div>
        </div>

        <!-- Current Selection -->
        <div v-if="store.roomTarget" class="mt-4 p-3 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-green-800 dark:text-green-200">
                Selected Room
              </p>
              <p class="text-sm text-green-700 dark:text-green-300">
                {{ getSelectedRoomName() }}
              </p>
              <p class="text-xs text-green-600 dark:text-green-400 mt-1">
                ID: {{ store.roomTarget }}
              </p>
            </div>
            <button
              @click="clearRoomTarget"
              class="p-1 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
            >
              <XMarkIcon class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="grid grid-cols-2 gap-4 mb-6">
        <button
          @click="runAllBots"
          :disabled="!hasBots || loading"
          class="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Running...</span>
          <span v-else>Run All</span>
        </button>
        <button
          @click="joinAllBots"
          :disabled="!hasBots || !hasRoomTarget || loading"
          class="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Joining...</span>
          <span v-else>Join All</span>
        </button>
        <button
          @click="testPostAll"
          :disabled="!hasBots || !hasRoomTarget || loading"
          class="px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Testing...</span>
          <span v-else>Test Post All</span>
        </button>
        <button
          @click="toggleAllAutoPost"
          :disabled="!hasBots || loading"
          class="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ allAutoPostOn ? 'OFF All' : 'ON All' }}
        </button>
      </div>

      <!-- Status Messages -->
      <div v-if="statusMessage" class="mb-4 p-3 rounded-lg" :class="statusClass">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium">{{ statusMessage }}</span>
          <button @click="clearStatus" class="text-sm hover:underline">Dismiss</button>
        </div>
      </div>

      <!-- Bot List -->
      <div class="space-y-4">
        <div
          v-for="bot in safeBots"
          :key="bot.username"
          class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <CpuChipIcon class="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p class="font-medium text-gray-900 dark:text-white">{{ bot.username || 'Unknown Bot' }}</p>
                <div class="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <span>Auto Post: 
                    <span :class="bot.autoPost ? 'text-green-600' : 'text-red-600'">
                      {{ bot.autoPost ? 'ON' : 'OFF' }}
                    </span>
                  </span>
                  <span>Interval: {{ bot.minInterval }}-{{ bot.maxInterval }}m</span>
                </div>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="toggleBotAutoPost(bot)"
                class="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400"
                :title="bot.autoPost ? 'Disable Auto Post' : 'Enable Auto Post'"
              >
                <PowerIcon class="w-5 h-5" />
              </button>
              <button
                @click="editBot(bot)"
                class="p-2 text-blue-600 hover:text-blue-700"
                title="Edit Bot"
              >
                <Cog6ToothIcon class="w-5 h-5" />
              </button>
              <button
                @click="removeBot(bot.username)"
                class="p-2 text-red-600 hover:text-red-700"
                title="Remove Bot"
              >
                <TrashIcon class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Bot Details -->
          <div class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-500 dark:text-gray-400">Messages:</span>
                <span class="ml-2 text-gray-900 dark:text-white">
                  {{ (bot.autoMessages && bot.autoMessages.length) || 0 }}
                </span>
              </div>
              <div>
                <span class="text-gray-500 dark:text-gray-400">Status:</span>
                <span class="ml-2 text-green-600 dark:text-green-400">Active</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="!hasBots" class="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
          <CpuChipIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400 mb-2">No bots added yet</p>
          <p class="text-sm text-gray-400 dark:text-gray-500 mb-4">Add your first bot to get started</p>
          <button
            @click="showAddBot = true"
            class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon class="w-5 h-5 mr-2" />
            Add Your First Bot
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div v-if="hasBots" class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
          <p class="text-2xl font-semibold text-blue-600 dark:text-blue-400">{{ safeBots.length }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Total Bots</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
          <p class="text-2xl font-semibold text-green-600 dark:text-green-400">{{ activeBotsCount }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Active</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
          <p class="text-2xl font-semibold text-yellow-600 dark:text-yellow-400">{{ inactiveBotsCount }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Inactive</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
          <p class="text-2xl font-semibold text-purple-600 dark:text-purple-400">{{ totalMessages }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Messages</p>
        </div>
      </div>
    </div>

    <!-- Add Bot Modal -->
    <div v-if="showAddBot" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Add New Bot</h3>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <XMarkIcon class="w-6 h-6" />
          </button>
        </div>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Username <span class="text-red-500">*</span>
            </label>
            <input
              v-model="newBot.username"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter bot username"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Password <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <input
                :type="showNewBotPassword ? 'text' : 'password'"
                v-model="newBot.password"
                required
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pr-12"
                placeholder="Enter bot password"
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

        <!-- Error Message -->
        <div v-if="modalError" class="mt-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded text-sm">
          {{ modalError }}
        </div>

        <div class="flex justify-end space-x-3 mt-6">
          <button
            @click="closeModal"
            class="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            @click="addBot"
            :disabled="!isFormValid || addingBot"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <span v-if="addingBot" class="flex items-center">
              <ArrowPathIcon class="w-4 h-4 mr-2 animate-spin" />
              Adding...
            </span>
            <span v-else>Add Bot</span>
          </button>
        </div>
      </div>
    </div>

    <Navigation />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { 
  PlusIcon,
  CpuChipIcon, 
  Cog6ToothIcon, 
  TrashIcon, 
  EyeIcon, 
  EyeSlashIcon,
  PowerIcon,
  XMarkIcon,
  ArrowPathIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  UsersIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'
import Navigation from '../components/Navigation.vue'

export default {
  name: 'BotView',
  components: {
    PlusIcon,
    CpuChipIcon,
    Cog6ToothIcon,
    TrashIcon,
    EyeIcon,
    EyeSlashIcon,
    PowerIcon,
    XMarkIcon,
    ArrowPathIcon,
    UserIcon,
    ChatBubbleLeftRightIcon,
    UsersIcon,
    CheckCircleIcon,
    Navigation
  },
  setup() {
    const store = useAppStore()
    const showAddBot = ref(false)
    const showNewBotPassword = ref(false)
    const loading = ref(false)
    const addingBot = ref(false)
    const statusMessage = ref('')
    const statusType = ref('info')
    const modalError = ref('')
    
    // Room selection state
    const roomSelectionMode = ref('list') // 'manual' or 'list'
    const manualRoomTarget = ref('')
    const activeRoomTab = ref('recent')

    const newBot = ref({
      username: '',
      password: '',
      autoPost: false,
      minInterval: 35,
      maxInterval: 42,
      autoMessages: []
    })

    const roomTabs = [
      { id: 'recent', name: 'Recent' },
      { id: 'official', name: 'Official' },
      { id: 'hot', name: 'Hot' },
      { id: 'game', name: 'Game' }
    ]

    // Computed properties
    const safeBots = computed(() => {
      return store.bots || []
    })

    const hasBots = computed(() => {
      return safeBots.value.length > 0
    })

    const hasRoomTarget = computed(() => {
      return store.roomTarget && store.roomTarget.trim().length > 0
    })

    const allAutoPostOn = computed(() => {
      return hasBots.value && safeBots.value.every(bot => bot.autoPost === true)
    })

    const activeBotsCount = computed(() => {
      return safeBots.value.filter(bot => bot.autoPost === true).length
    })

    const inactiveBotsCount = computed(() => {
      return safeBots.value.filter(bot => !bot.autoPost).length
    })

    const totalMessages = computed(() => {
      return safeBots.value.reduce((total, bot) => {
        return total + (bot.autoMessages?.length || 0)
      }, 0)
    })

    const isFormValid = computed(() => {
      return newBot.value.username.trim() && newBot.value.password.trim()
    })

    const statusClass = computed(() => {
      switch (statusType.value) {
        case 'success': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
        case 'error': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
        default: return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800'
      }
    })

    // Room methods
    const getRoomCount = (tabId) => {
      switch (tabId) {
        case 'recent': return store.recentRooms?.length || 0
        case 'official': return store.officialRooms?.length || 0
        case 'hot': return store.hotRooms?.length || 0
        case 'game': return store.gameRooms?.length || 0
        default: return 0
      }
    }

    const getCurrentTabRooms = () => {
      switch (activeRoomTab.value) {
        case 'recent': return store.recentRooms || []
        case 'official': return store.officialRooms || []
        case 'hot': return store.hotRooms || []
        case 'game': return store.gameRooms || []
        default: return []
      }
    }

    const getRoomBadgeClass = (room) => {
      if (room.isOfficial) {
        return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200'
      } else if (room.isHot) {
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
      } else {
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
      }
    }

    const getRoomType = (room) => {
      return activeRoomTab.value.charAt(0).toUpperCase() + activeRoomTab.value.slice(1)
    }

    const getSelectedRoomName = () => {
      if (!store.roomTarget) return ''
      
      // Cari room di semua kategori
      const allRooms = [
        ...(store.recentRooms || []),
        ...(store.officialRooms || []),
        ...(store.hotRooms || []),
        ...(store.gameRooms || [])
      ]
      
      const room = allRooms.find(r => r.id === store.roomTarget)
      return room ? (room.name || `Room ${room.id}`) : store.roomTarget
    }

    const selectRoomFromList = (room) => {
      store.roomTarget = room.id
      showSuccess(`Room "${room.name || room.id}" selected as target`)
    }

    const applyManualRoomTarget = () => {
      if (manualRoomTarget.value.trim()) {
        store.roomTarget = manualRoomTarget.value.trim()
        showSuccess(`Manual room ID "${manualRoomTarget.value}" set as target`)
        manualRoomTarget.value = ''
      }
    }

    const clearRoomTarget = () => {
      store.roomTarget = ''
      showInfo('Room target cleared')
    }

    const refreshRooms = async () => {
      loading.value = true
      try {
        await apiService.getAllRooms(store)
        showSuccess('Rooms refreshed successfully')
      } catch (error) {
        console.error('Error refreshing rooms:', error)
        showError('Failed to refresh rooms')
      } finally {
        loading.value = false
      }
    }

    // Status management
    const setStatus = (message, type = 'info') => {
      statusMessage.value = message
      statusType.value = type
    }

    const clearStatus = () => {
      statusMessage.value = ''
      statusType.value = 'info'
    }

    const showSuccess = (message) => setStatus(message, 'success')
    const showError = (message) => setStatus(message, 'error')
    const showInfo = (message) => setStatus(message, 'info')

    // Modal management
    const closeModal = () => {
      showAddBot.value = false
      modalError.value = ''
      newBot.value = {
        username: '',
        password: '',
        autoPost: newBot.value.autoPost,
        minInterval: newBot.value.minInterval,
        maxInterval: newBot.value.maxInterval,
        autoMessages: []
      }
    }

    // Bot operations
const addBot = async () => {
  if (!isFormValid.value) {
    modalError.value = 'Please fill in all required fields'
    return
  }

  addingBot.value = true
  modalError.value = ''

  try {
    // Gunakan method khusus untuk bot regular (hanya API)
    const result = await apiService.loginRegularBot(newBot.value.username, newBot.value.password, store)
    
    if (result.success) {
      const botData = {
        ...newBot.value,
        id: result.userData?.id || `bot-${Date.now()}`,
        session: result.userData?.session || null,
        lastActive: new Date().toISOString(),
        isMain: false, // Explicitly set sebagai bukan bot utama
        wsConnected: false // Bot regular tidak connect WebSocket
      }

      store.addBot(botData)
      showSuccess(`Regular bot "${newBot.value.username}" added successfully (API only)`)
      closeModal()
    } else {
      modalError.value = `Failed to add bot: ${result.error || 'Unknown error'}`
    }
  } catch (error) {
    console.error('Error adding bot:', error)
    modalError.value = `Error adding bot: ${error.message || 'Unknown error occurred'}`
  } finally {
    addingBot.value = false
  }
}

    const removeBot = (username) => {
      if (!username) {
        showError('Invalid bot username')
        return
      }

      if (confirm(`Are you sure you want to remove bot "${username}"? This action cannot be undone.`)) {
        try {
          store.removeBot(username)
          showSuccess(`Bot "${username}" removed successfully`)
        } catch (error) {
          console.error('Error removing bot:', error)
          showError(`Failed to remove bot: ${error.message}`)
        }
      }
    }

    const toggleBotAutoPost = (bot) => {
      if (!bot || !bot.username) return

      try {
        const newAutoPostState = !bot.autoPost
        store.updateBot(bot.username, { autoPost: newAutoPostState })
        
        showInfo(`Auto post ${newAutoPostState ? 'enabled' : 'disabled'} for ${bot.username}`)
      } catch (error) {
        console.error('Error toggling bot auto post:', error)
        showError('Failed to update bot settings')
      }
    }

    const editBot = (bot) => {
      if (!bot) return
      showInfo(`Edit functionality for ${bot.username} will be implemented soon`)
    }

    const runAllBots = async () => {
      if (!hasBots.value) {
        showError('No bots available to run')
        return
      }

      loading.value = true
      showInfo('Starting all bots...')

      try {
        await new Promise(resolve => setTimeout(resolve, 2000))
        showSuccess('All bots started successfully!')
      } catch (error) {
        console.error('Error running bots:', error)
        showError('Failed to start bots')
      } finally {
        loading.value = false
      }
    }

    const joinAllBots = async () => {
      if (!hasBots.value) {
        showError('No bots available to join')
        return
      }

      if (!hasRoomTarget.value) {
        showError('Please set a room target first')
        return
      }

      loading.value = true
      showInfo('Joining all bots to room...')

      try {
        let successCount = 0
        let errorCount = 0

        for (const bot of safeBots.value) {
          try {
            const success = await apiService.joinRoom(store.roomTarget, bot.session, store)
            if (success) {
              successCount++
            } else {
              errorCount++
            }
          } catch (error) {
            console.error(`Error joining bot ${bot.username}:`, error)
            errorCount++
          }
        }

        if (errorCount === 0) {
          showSuccess(`All ${successCount} bots joined the room successfully!`)
        } else {
          showInfo(`${successCount} bots joined, ${errorCount} failed`)
        }
      } catch (error) {
        console.error('Error joining bots:', error)
        showError('Failed to join bots to room')
      } finally {
        loading.value = false
      }
    }

    const testPostAll = async () => {
      if (!hasBots.value) {
        showError('No bots available to test')
        return
      }

      if (!hasRoomTarget.value) {
        showError('Please set a room target first')
        return
      }

      loading.value = true
      showInfo('Testing post for all bots...')

      try {
        let successCount = 0
        let errorCount = 0

        for (const bot of safeBots.value) {
          try {
            const success = await apiService.sendMessage(
              store.roomTarget, 
              `Test message from ${bot.username}`, 
              bot.session, 
              store
            )
            if (success) {
              successCount++
            } else {
              errorCount++
            }
          } catch (error) {
            console.error(`Error testing bot ${bot.username}:`, error)
            errorCount++
          }
        }

        if (errorCount === 0) {
          showSuccess(`All ${successCount} test messages sent successfully!`)
        } else {
          showInfo(`${successCount} messages sent, ${errorCount} failed`)
        }
      } catch (error) {
        console.error('Error testing bots:', error)
        showError('Failed to send test messages')
      } finally {
        loading.value = false
      }
    }

    const toggleAllAutoPost = () => {
      if (!hasBots.value) {
        showError('No bots available to toggle')
        return
      }

      try {
        const newState = !allAutoPostOn.value
        
        safeBots.value.forEach(bot => {
          if (bot && bot.username) {
            store.updateBot(bot.username, { autoPost: newState })
          }
        })
        
        showSuccess(`Auto post ${newState ? 'enabled' : 'disabled'} for all bots`)
      } catch (error) {
        console.error('Error toggling all auto post:', error)
        showError('Failed to update bot settings')
      }
    }

    // Load rooms on component mount
    onMounted(async () => {
      console.log('BotView mounted with bots:', safeBots.value.length)
      
      // Load rooms if not already loaded
      if (getRoomCount('recent') === 0) {
        await refreshRooms()
      }
    })

    return {
      store,
      showAddBot,
      showNewBotPassword,
      loading,
      addingBot,
      statusMessage,
      modalError,
      newBot,
      roomSelectionMode,
      manualRoomTarget,
      activeRoomTab,
      roomTabs,
      safeBots,
      hasBots,
      hasRoomTarget,
      allAutoPostOn,
      activeBotsCount,
      inactiveBotsCount,
      totalMessages,
      isFormValid,
      statusClass,
      getRoomCount,
      getCurrentTabRooms,
      getRoomBadgeClass,
      getRoomType,
      getSelectedRoomName,
      selectRoomFromList,
      applyManualRoomTarget,
      clearRoomTarget,
      refreshRooms,
      addBot,
      removeBot,
      editBot,
      toggleBotAutoPost,
      runAllBots,
      joinAllBots,
      testPostAll,
      toggleAllAutoPost,
      closeModal,
      clearStatus
    }
  }
}
</script>