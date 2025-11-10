<template>
  <main class="max-w-7xl mx-auto px-4 py-6">
    <!-- Room List -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Room List</h2>
        <button 
          @click="fetchRooms"
          class="p-2 text-blue-600 hover:text-blue-700"
          :disabled="loading"
        >
          <ArrowPathIcon class="w-5 h-5" :class="{ 'animate-spin': loading }" />
        </button>
      </div>
      
      <div class="divide-y divide-gray-200 dark:divide-gray-700">
        <div 
          v-for="room in store.rooms" 
          :key="room.id"
          class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
          @click="joinRoom(room)"
        >
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <UsersIcon class="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">{{ room.name || 'Unnamed Room' }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">ID: {{ room.id }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
              {{ room.userCount || 0 }} users
            </span>
            <ChevronRightIcon class="w-5 h-5 text-gray-400" />
          </div>
        </div>
        
        <div v-if="store.rooms.length === 0" class="px-6 py-8 text-center">
          <UsersIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400">No rooms available</p>
          <button 
            @click="fetchRooms"
            class="mt-2 text-blue-600 hover:text-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Joined Rooms -->
    <div class="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Joined Rooms</h2>
      </div>
      
      <div class="divide-y divide-gray-200 dark:divide-gray-700">
        <div 
          v-for="room in store.joinedRooms" 
          :key="room.id"
          class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <CheckCircleIcon class="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">{{ room.name || 'Unnamed Room' }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">Joined</p>
            </div>
          </div>
          <button 
            @click="leaveRoom(room)"
            class="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-600 hover:border-red-700 rounded-md transition-colors"
          >
            Leave
          </button>
        </div>
        
        <div v-if="store.joinedRooms.length === 0" class="px-6 py-8 text-center">
          <UserPlusIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400">No joined rooms</p>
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
  ArrowPathIcon 
} from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'

export default {
  name: 'RoomView',
  components: {
    UsersIcon,
    ChevronRightIcon,
    CheckCircleIcon,
    UserPlusIcon,
    ArrowPathIcon
  },
  setup() {
    const store = useAppStore()
    const loading = ref(false)

    const fetchRooms = async () => {
      loading.value = true
      try {
        await apiService.getRooms()
        store.addLog({ type: 'success', message: 'Rooms fetched successfully' })
      } catch (error) {
        store.addLog({ type: 'error', message: `Failed to fetch rooms: ${error.message}` })
      }
      loading.value = false
    }

    const joinRoom = async (room) => {
      const success = await apiService.joinRoom(room.id)
      if (success) {
        // Add to joined rooms if not already there
        if (!store.joinedRooms.find(r => r.id === room.id)) {
          store.joinedRooms.push(room)
        }
      }
    }

    const leaveRoom = async (room) => {
      // Implement leave room functionality
      store.joinedRooms = store.joinedRooms.filter(r => r.id !== room.id)
      store.addLog({ type: 'info', message: `Left room: ${room.name || room.id}` })
    }

    // Fetch rooms on component mount
    fetchRooms()

    return {
      store,
      loading,
      fetchRooms,
      joinRoom,
      leaveRoom
    }
  }
}
</script>