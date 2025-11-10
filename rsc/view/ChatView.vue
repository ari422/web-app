<template>
  <div>
    <!-- Active Room View -->
    <ChatRoom 
      v-if="store.activeRoom" 
      :room="store.activeRoom"
      @back="store.activeRoom = null"
    />
    
    <!-- Room List View -->
    <div v-else class="pb-16">
      <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div class="max-w-7xl mx-auto px-4 py-4">
          <h1 class="text-lg font-semibold text-gray-900 dark:text-white">Chat Rooms</h1>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 py-6">
        <div class="space-y-4">
          <div 
            v-for="room in store.joinedRooms" 
            :key="room.id"
            class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
            @click="enterRoom(room)"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                  <ChatBubbleLeftRightIcon class="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p class="font-medium text-gray-900 dark:text-white">{{ room.name || 'Unnamed Room' }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Tap to enter chat</p>
                </div>
              </div>
              <ChevronRightIcon class="w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div v-if="store.joinedRooms.length === 0" class="text-center py-12">
            <ChatBubbleLeftRightIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-500 dark:text-gray-400 mb-2">No joined rooms</p>
            <p class="text-sm text-gray-400 dark:text-gray-500">Join rooms from the Rooms section to start chatting</p>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import { ChatBubbleLeftRightIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import ChatRoom from '../components/ChatRoom.vue'

export default {
  name: 'ChatView',
  components: {
    ChatBubbleLeftRightIcon,
    ChevronRightIcon,
    ChatRoom
  },
  setup() {
    const store = useAppStore()

    const enterRoom = (room) => {
      store.activeRoom = room
    }

    return {
      store,
      enterRoom
    }
  }
}
</script>