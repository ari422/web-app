<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg z-40">
    <div class="flex justify-around items-center py-2">
      <button 
        v-for="item in navItems" 
        :key="item.name"
        @click="$emit('navigate', item.view)"
        class="flex flex-col items-center p-2 rounded-lg transition-colors flex-1 min-w-0"
        :class="isActive(item.view) ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'"
      >
        <component :is="item.icon" class="w-6 h-6" />
        <span class="text-xs mt-1 truncate w-full text-center">{{ item.name }}</span>
      </button>
    </div>
  </nav>
</template>

<script>
import { 
  HomeIcon, 
  UsersIcon, 
  ChatBubbleLeftRightIcon, 
  CpuChipIcon, 
  DocumentTextIcon, 
  WrenchIcon, 
  Cog6ToothIcon 
} from '@heroicons/vue/24/outline'
import { useAppStore } from '../stores/app'
import { computed } from 'vue'

export default {
  name: 'Navigation',
  components: {
    HomeIcon, UsersIcon, ChatBubbleLeftRightIcon, CpuChipIcon, DocumentTextIcon, WrenchIcon, Cog6ToothIcon
  },
  emits: ['navigate'],
  setup() {
    const store = useAppStore()
    
    const navItems = [
      { name: 'Home', view: 'home', icon: 'HomeIcon' },
      { name: 'Room', view: 'room', icon: 'UsersIcon' },
      { name: 'Chat', view: 'chat', icon: 'ChatBubbleLeftRightIcon' },
      { name: 'Bot', view: 'bot', icon: 'CpuChipIcon' },
      { name: 'Logs', view: 'logs', icon: 'DocumentTextIcon' },
      { name: 'Tools', view: 'tools', icon: 'WrenchIcon' },
      { name: 'Settings', view: 'settings', icon: 'Cog6ToothIcon' }
    ]

    const isActive = (view) => {
      return store.currentView === view
    }

    return {
      navItems,
      isActive
    }
  }
}
</script>