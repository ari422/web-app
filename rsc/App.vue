<template>
  <div :class="['min-h-screen', themeClasses]">
    <!-- Login View -->
    <LoginView 
      v-if="store.currentView === 'login'" 
      @login-success="handleLoginSuccess"
    />
    
    <!-- Main App -->
    <div v-else class="pb-16">
      <!-- Dynamic Header -->
      <component :is="currentHeader" />
      
      <!-- Dynamic Content -->
      <component :is="currentView" />
      
      <!-- Navigation -->
      <Navigation @navigate="handleNavigation" />
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useAppStore } from './stores/app'

// Import Views
import LoginView from './views/LoginView.vue'
import HomeView from './views/HomeView.vue'
import RoomView from './views/RoomView.vue'
import ChatView from './views/ChatView.vue'
import BotView from './views/BotView.vue'
import LogsView from './views/LogsView.vue'
import ToolsView from './views/ToolsView.vue'
import SettingsView from './views/SettingsView.vue'

// Import Headers
import HomeHeader from './components/headers/HomeHeader.vue'
import RoomHeader from './components/headers/RoomHeader.vue'
import ChatHeader from './components/headers/ChatHeader.vue'
import BotHeader from './components/headers/BotHeader.vue'
import LogsHeader from './components/headers/LogsHeader.vue'
import ToolsHeader from './components/headers/ToolsHeader.vue'
import SettingsHeader from './components/headers/SettingsHeader.vue'

// Import Navigation
import Navigation from './components/Navigation.vue'

export default {
  name: 'App',
  components: {
    LoginView,
    HomeView,
    RoomView,
    ChatView,
    BotView,
    LogsView,
    ToolsView,
    SettingsView,
    HomeHeader,
    RoomHeader,
    ChatHeader,
    BotHeader,
    LogsHeader,
    ToolsHeader,
    SettingsHeader,
    Navigation
  },
  setup() {
    const store = useAppStore()
    
    const currentView = computed(() => {
      const viewMap = {
        'home': 'HomeView',
        'room': 'RoomView',
        'chat': 'ChatView',
        'bot': 'BotView',
        'logs': 'LogsView',
        'tools': 'ToolsView',
        'settings': 'SettingsView'
      }
      return viewMap[store.currentView] || 'HomeView'
    })
    
    const currentHeader = computed(() => {
      const headerMap = {
        'home': 'HomeHeader',
        'room': 'RoomHeader',
        'chat': 'ChatHeader',
        'bot': 'BotHeader',
        'logs': 'LogsHeader',
        'tools': 'ToolsHeader',
        'settings': 'SettingsHeader'
      }
      return headerMap[store.currentView] || 'HomeHeader'
    })
    
    const themeClasses = computed(() => {
      const base = 'transition-colors duration-200'
      switch (store.theme) {
        case 'dark':
          return `${base} bg-gray-900 text-white`
        case 'blue':
          return `${base} bg-blue-50 text-gray-900`
        case 'green':
          return `${base} bg-green-50 text-gray-900`
        default:
          return `${base} bg-white text-gray-900`
      }
    })
    
    const handleLoginSuccess = () => {
      store.setCurrentView('home')
    }
    
    const handleNavigation = (view) => {
      store.setCurrentView(view)
    }
    
    return {
      store,
      currentView,
      currentHeader,
      themeClasses,
      handleLoginSuccess,
      handleNavigation
    }
  }
}
</script>