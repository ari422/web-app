<template>
  <div class="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="px-4 py-3 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <button 
            @click="$emit('back')"
            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeftIcon class="w-5 h-5" />
          </button>
          <div>
            <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ room.name || 'Chat Room' }}
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ userCount }} users online</p>
          </div>
        </div>
        
        <!-- User List Dropdown -->
        <div class="relative">
          <button 
            @click="showUserList = !showUserList"
            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <UsersIcon class="w-5 h-5" />
          </button>
          
          <div 
            v-if="showUserList"
            class="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-y-auto"
          >
            <div class="p-3 border-b border-gray-200 dark:border-gray-700">
              <h3 class="font-medium text-gray-900 dark:text-white">Users in Room</h3>
            </div>
            <div class="divide-y divide-gray-200 dark:divide-gray-700">
              <div 
                v-for="user in roomUsers" 
                :key="user.id"
                class="p-3 flex items-center space-x-3"
              >
                <div class="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <UserIcon class="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ user.username }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ user.role }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Messages -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
      <div 
        v-for="message in messages" 
        :key="message.id"
        class="flex items-start space-x-3"
        :class="message.isOwn ? 'flex-row-reverse space-x-reverse' : ''"
      >
        <div class="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex-shrink-0 flex items-center justify-center">
          <UserIcon class="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </div>
        <div 
          class="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl"
          :class="message.isOwn 
            ? 'bg-blue-500 text-white rounded-br-none' 
            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-bl-none'
          "
        >
          <p class="text-sm">{{ message.content }}</p>
          <p class="text-xs mt-1 opacity-70">
            {{ formatTime(message.timestamp) }}
          </p>
        </div>
      </div>
    </div>

    <!-- Message Input -->
    <div class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
      <div class="flex space-x-3">
        <input
          v-model="newMessage"
          @keypress.enter="sendMessage"
          type="text"
          placeholder="Type a message..."
          class="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
        >
        <button
          @click="sendMessage"
          :disabled="!newMessage.trim()"
          class="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PaperAirplaneIcon class="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { 
  ArrowLeftIcon, 
  UsersIcon, 
  UserIcon, 
  PaperAirplaneIcon 
} from '@heroicons/vue/24/outline'
import { ref, onMounted, onUpdated } from 'vue'
import { useAppStore } from '../stores/app'
import apiService from '../services/api'

export default {
  name: 'ChatRoom',
  components: {
    ArrowLeftIcon,
    UsersIcon,
    UserIcon,
    PaperAirplaneIcon
  },
  props: {
    room: {
      type: Object,
      required: true
    }
  },
  emits: ['back'],
  setup(props) {
    const store = useAppStore()
    const messagesContainer = ref(null)
    const showUserList = ref(false)
    const newMessage = ref('')
    
    const userCount = ref(15) // Sample data
    const roomUsers = ref([
      { id: 1, username: store.mainBot.username, role: 'Main Bot' },
      { id: 2, username: 'User1', role: 'Member' },
      { id: 3, username: 'User2', role: 'Admin' }
    ])
    
    const messages = ref([
      { 
        id: 1, 
        content: 'Hello everyone!', 
        timestamp: new Date(Date.now() - 300000), 
        isOwn: false,
        username: 'User1'
      },
      { 
        id: 2, 
        content: 'Hi there!', 
        timestamp: new Date(Date.now() - 120000), 
        isOwn: true,
        username: store.mainBot.username
      }
    ])

    const scrollToBottom = () => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
      }
    }

    const sendMessage = async () => {
      if (!newMessage.value.trim()) return
      
      const message = {
        id: Date.now(),
        content: newMessage.value,
        timestamp: new Date(),
        isOwn: true,
        username: store.mainBot.username
      }
      
      messages.value.push(message)
      newMessage.value = ''
      
      // Send via API
      await apiService.sendMessage(props.room.id, message.content)
    }

    const formatTime = (date) => {
      return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    onMounted(() => {
      scrollToBottom()
    })

    onUpdated(() => {
      scrollToBottom()
    })

    // Handle swipe for room navigation
    const handleTouchStart = (e) => {
      // Implement swipe navigation between rooms
    }

    return {
      store,
      messagesContainer,
      showUserList,
      newMessage,
      userCount,
      roomUsers,
      messages,
      sendMessage,
      formatTime
    }
  }
}
</script>