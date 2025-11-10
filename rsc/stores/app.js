import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // State
  const currentView = ref('login')
  const mainBot = ref({
    username: '',
    password: '',
    id: '',
    session: null,
    isLoggedIn: false
  })
  
  const bots = ref(JSON.parse(localStorage.getItem('bots') || '[]'))
  const roomTarget = ref(localStorage.getItem('roomTarget') || '')
  const rooms = ref([])
  const joinedRooms = ref([])
  const activeRoom = ref(null)
  const serverUrl = ref(localStorage.getItem('serverUrl') || '44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev')
  const theme = ref(localStorage.getItem('theme') || 'light')
  const logs = ref([])

  // Getters
  const isLoggedIn = computed(() => mainBot.value.isLoggedIn)
  const allAutoPostOn = computed(() => bots.value.length > 0 && bots.value.every(bot => bot.autoPost))

  // Actions
  const setCurrentView = (view) => {
    currentView.value = view
  }

  const setMainBot = (data) => {
    mainBot.value = { ...mainBot.value, ...data }
  }

  const addBot = (bot) => {
    bots.value.push(bot)
    saveBots()
  }

  const removeBot = (username) => {
    bots.value = bots.value.filter(bot => bot.username !== username)
    saveBots()
  }

  const updateBot = (username, updates) => {
    const index = bots.value.findIndex(bot => bot.username === username)
    if (index !== -1) {
      bots.value[index] = { ...bots.value[index], ...updates }
      saveBots()
    }
  }

  const saveBots = () => {
    localStorage.setItem('bots', JSON.stringify(bots.value))
  }

  const setServerUrl = (url) => {
    serverUrl.value = url
    localStorage.setItem('serverUrl', url)
  }

  const setTheme = (newTheme) => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
    document.documentElement.className = newTheme
  }

  const addLog = (log) => {
    logs.value.unshift({
      timestamp: new Date().toISOString(),
      ...log
    })
    if (logs.value.length > 1000) {
      logs.value = logs.value.slice(0, 1000)
    }
  }

  return {
    // State
    currentView,
    mainBot,
    bots,
    roomTarget,
    rooms,
    joinedRooms,
    activeRoom,
    serverUrl,
    theme,
    logs,
    
    // Getters
    isLoggedIn,
    allAutoPostOn,
    
    // Actions
    setCurrentView,
    setMainBot,
    addBot,
    removeBot,
    updateBot,
    setServerUrl,
    setTheme,
    addLog
  }
})