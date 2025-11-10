<template>
  <main class="max-w-7xl mx-auto px-4 py-6">
    <!-- Friend List -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Friend List</h2>
      </div>
      <div class="divide-y divide-gray-200 dark:divide-gray-700">
        <div 
          v-for="friend in friends" 
          :key="friend.id"
          class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
              <UserIcon class="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </div>
            <div>
              <p class="font-medium text-gray-900 dark:text-white">{{ friend.name }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">{{ friend.status }}</p>
            </div>
          </div>
          <div class="flex space-x-2">
            <button class="p-2 text-blue-600 hover:text-blue-700">
              <ChatBubbleLeftRightIcon class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script>
import { UserIcon, ChatBubbleLeftRightIcon } from '@heroicons/vue/24/outline'

export default {
  name: 'HomeView',
  components: {
    UserIcon,
    ChatBubbleLeftRightIcon
  },
  setup() {
    // Sample data - replace with actual API call
    const friends = [
      { id: 1, name: 'Bot 1', status: 'Online' },
      { id: 2, name: 'Bot 2', status: 'Idle' },
      { id: 3, name: 'Bot 3', status: 'Offline' }
    ]

    return {
      friends
    }
  }
}
</script>