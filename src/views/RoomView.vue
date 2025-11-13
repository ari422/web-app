<template>
  <main class="max-w-7xl mx-auto px-4 py-6 pb-20">
    <!-- Room List dengan Tabs -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <!-- Tabs Navigation -->
      <div class="border-b border-gray-200 dark:border-gray-700">
        <nav class="flex overflow-x-auto -mb-px">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            class="flex-1 min-w-0 px-4 py-3 text-sm font-medium text-center border-b-2 transition-colors whitespace-nowrap"
            :class="activeTab === tab.id 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'"
          >
            <div class="flex items-center justify-center space-x-2">
              <component :is="tab.icon" class="w-4 h-4" />
              <span>{{ tab.name }}</span>
              <span class="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-full">
                {{ getRoomCount(tab.id) }}
              </span>
            </div>
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="p-4">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-8">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p class="mt-2 text-gray-500 dark:text-gray-400">Loading rooms...</p>
        </div>

        <!-- Rooms List -->
        <div v-else>
          <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="room in getCurrentTabRooms()"
              :key="room.id"
              class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer border border-gray-200 dark:border-gray-600"
              @click="joinRoom(room)"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1 min-w-0">
                  <h3 class="font-semibold text-gray-900 dark:text-white truncate">
                    {{ room.name || `Room ${room.id}` }}
                  </h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {{ room.description || 'No description' }}
                  </p>
                  <div class="flex items-center space-x-4 mt-2">
                    <span class="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <UserIcon class="w-3 h-3 mr-1" />
                      {{ room.userCount || 0 }} users
                    </span>
                    <span class="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <ChatBubbleLeftRightIcon class="w-3 h-3 mr-1" />
                      {{ room.messageCount || 0 }} messages
                    </span>
                  </div>
                </div>
                <div class="ml-3 flex-shrink-0">
                  <span 
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                    :class="getRoomBadgeClass(room)"
                  >
                    {{ getRoomType(room) }}
                  </span>
                </div>
              </div>
              
              <!-- Room Tags -->
              <div v-if="room.tags && room.tags.length" class="flex flex-wrap gap-1 mt-3">
                <span
                  v-for="tag in room.tags.slice(0, 3)"
                  :key="tag"
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                >
                  {{ tag }}
                </span>
                <span v-if="room.tags.length > 3" class="text-xs text-gray-500 dark:text-gray-400">
                  +{{ room.tags.length - 3 }} more
                </span>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-if="getCurrentTabRooms().length === 0" class="text-center py-12">
            <UsersIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-500 dark:text-gray-400">No rooms available in this category</p>
            <button 
              @click="fetchAllRooms"
              class="mt-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Joined Rooms -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Joined Rooms</h2>
        <span class="text-sm text-gray-500 dark:text-gray-400">
          {{ store.joinedRooms.length }} rooms
        </span>
      </div>
      
      <div class="divide-y divide-gray-200 dark:divide-gray-700">
        <div 
          v-for="room in store.joinedRooms" 
          :key="room.id"
          class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
          @click="enterRoom(room)"
        >
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircleIcon class="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">{{ room.name || `Room ${room.id}` }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">Click to enter chat</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button 
              @click.stop="leaveRoom(room)"
              class="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-600 hover:border-red-700 rounded-md transition-colors"
            >
              Leave
            </button>
            <ChevronRightIcon class="w-5 h-5 text-gray-400" />
          </div>
        </div>
        
        <div v-if="store.joinedRooms.length === 0" class="px-6 py-8 text-center">
          <UserPlusIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400">No joined rooms</p>
          <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">Join rooms from the list above to start chatting</p>
        </div>
      </div>
    </div>
  </main>
</template>

<script>
import { 
  UsersIcon, 
  ChevronRightIcon, 
  CheckCircleIcon, 
  UserPlusIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  BuildingLibraryIcon,
  FireIcon,
  PuzzlePieceIcon
} from '@heroicons/vue/24/outline'
import { ref, onMounted } from 'vue'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'

export default {
  name: 'RoomView',
  components: {
    UsersIcon,
    ChevronRightIcon,
    CheckCircleIcon,
    UserPlusIcon,
    UserIcon,
    ChatBubbleLeftRightIcon,
    ClockIcon,
    BuildingLibraryIcon,
    FireIcon,
    PuzzlePieceIcon
  },
  setup() {
    const store = useAppStore()
    const loading = ref(false)
    const activeTab = ref('recent')

    const tabs = [
      { id: 'recent', name: 'Recent', icon: 'ClockIcon' },
      { id: 'official', name: 'Official', icon: 'BuildingLibraryIcon' },
      { id: 'hot', name: 'Hot', icon: 'FireIcon' },
      { id: 'game', name: 'Game', icon: 'PuzzlePieceIcon' }
    ]

    const getRoomCount = (tabId) => {
      switch (tabId) {
        case 'recent': return store.recentRooms.length
        case 'official': return store.officialRooms.length
        case 'hot': return store.hotRooms.length
        case 'game': return store.gameRooms.length
        default: return 0
      }
    }

    const getCurrentTabRooms = () => {
      switch (activeTab.value) {
        case 'recent': return store.recentRooms
        case 'official': return store.officialRooms
        case 'hot': return store.hotRooms
        case 'game': return store.gameRooms
        default: return []
      }
    }

    const getRoomBadgeClass = (room) => {
      // Anda bisa menyesuaikan berdasarkan room type atau properti lainnya
      if (room.isOfficial) {
        return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200'
      } else if (room.isHot) {
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
      } else {
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
      }
    }

    const getRoomType = (room) => {
      // Tentukan tipe room berdasarkan tab aktif atau properti room
      switch (activeTab.value) {
        case 'recent': return 'Recent'
        case 'official': return 'Official'
        case 'hot': return 'Hot'
        case 'game': return 'Game'
        default: return 'Room'
      }
    }

    const fetchAllRooms = async () => {
      loading.value = true
      try {
        const result = await apiService.getAllRooms(store)
        if (result.success) {
          store.setAllRooms(result.data)
          store.addLog({ type: 'success', message: 'All rooms loaded successfully' })
        } else {
          store.addLog({ type: 'error', message: `Failed to load rooms: ${result.error}` })
        }
      } catch (error) {
        store.addLog({ type: 'error', message: `Error loading rooms: ${error.message}` })
      }
      loading.value = false
    }

    const joinRoom = async (room) => {
      const success = await apiService.joinRoom(room.id, null, store)
      if (success) {
        // Add to joined rooms if not already there
        if (!store.joinedRooms.find(r => r.id === room.id)) {
          store.joinedRooms.push(room)
          localStorage.setItem('joinedRooms', JSON.stringify(store.joinedRooms))
        }
        store.addLog({ type: 'success', message: `Joined room: ${room.name || room.id}` })
      }
    }

    const enterRoom = (room) => {
      store.activeRoom = room
      store.setCurrentView('chat')
    }

    const leaveRoom = async (room) => {
      if (confirm(`Leave room "${room.name || room.id}"?`)) {
        store.joinedRooms = store.joinedRooms.filter(r => r.id !== room.id)
        localStorage.setItem('joinedRooms', JSON.stringify(store.joinedRooms))
        store.addLog({ type: 'info', message: `Left room: ${room.name || room.id}` })
      }
    }

    // Fetch rooms ketika komponen dimuat
    onMounted(() => {
      fetchAllRooms()
    })

    return {
      store,
      loading,
      activeTab,
      tabs,
      getRoomCount,
      getCurrentTabRooms,
      getRoomBadgeClass,
      getRoomType,
      fetchAllRooms,
      joinRoom,
      enterRoom,
      leaveRoom
    }
  }
}
</script>