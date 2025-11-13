import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // State untuk Bot Utama
  const currentView = ref('login')
  const mainBot = ref({
    username: '',
    password: '',
    id: '',
    session: null,
    isLoggedIn: false,
    isMain: true, // Flag untuk membedakan bot utama
    wsConnected: false
  })
  
  // State untuk Bot Lainnya
  const bots = ref([])
  
  // State lainnya...
  const roomTarget = ref('')
  const recentRooms = ref([])
  const officialRooms = ref([])
  const hotRooms = ref([])
  const gameRooms = ref([])
  const joinedRooms = ref([])
  const activeRoom = ref(null)
  const serverUrl = ref('44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev')
  const theme = ref('light')
  const logs = ref([])

  // Load dari localStorage
  const initializeFromStorage = () => {
    try {
      const defaults = {
        currentView: 'login',
        mainBot: { 
          username: '', 
          password: '', 
          id: '', 
          session: null, 
          isLoggedIn: false, 
          isMain: true, 
          wsConnected: false 
        },
        bots: [],
        roomTarget: '',
        recentRooms: [],
        officialRooms: [],
        hotRooms: [],
        gameRooms: [],
        joinedRooms: [],
        activeRoom: null,
        serverUrl: '44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev',
        theme: 'light',
        logs: []
      }

      const safeParse = (key, defaultValue) => {
        try {
          const item = localStorage.getItem(key)
          return item ? JSON.parse(item) : defaultValue
        } catch (error) {
          console.warn(`Error parsing ${key} from localStorage:`, error)
          return defaultValue
        }
      }

      currentView.value = localStorage.getItem('currentView') || defaults.currentView
      mainBot.value = safeParse('mainBot', defaults.mainBot)
      bots.value = safeParse('bots', defaults.bots)
      roomTarget.value = localStorage.getItem('roomTarget') || defaults.roomTarget
      recentRooms.value = safeParse('recentRooms', defaults.recentRooms)
      officialRooms.value = safeParse('officialRooms', defaults.officialRooms)
      hotRooms.value = safeParse('hotRooms', defaults.hotRooms)
      gameRooms.value = safeParse('gameRooms', defaults.gameRooms)
      joinedRooms.value = safeParse('joinedRooms', defaults.joinedRooms)
      serverUrl.value = localStorage.getItem('serverUrl') || defaults.serverUrl
      theme.value = localStorage.getItem('theme') || defaults.theme
      logs.value = safeParse('logs', defaults.logs)

      if (theme.value) {
        document.documentElement.className = theme.value
      }

    } catch (error) {
      console.error('Critical error loading from localStorage:', error)
      resetToDefaults()
    }
  }

  // Getters
  const isLoggedIn = computed(() => {
    return mainBot.value && mainBot.value.isLoggedIn === true
  })

  const allAutoPostOn = computed(() => {
    return bots.value && 
           bots.value.length > 0 && 
           bots.value.every(bot => bot && bot.autoPost === true)
  })
  
  const allRooms = computed(() => ({
    recent: recentRooms.value || [],
    official: officialRooms.value || [],
    hot: hotRooms.value || [],
    game: gameRooms.value || []
  }))

  const totalRooms = computed(() => {
    return (recentRooms.value?.length || 0) + 
           (officialRooms.value?.length || 0) + 
           (hotRooms.value?.length || 0) + 
           (gameRooms.value?.length || 0)
  })

  // Actions untuk Bot Utama
  const setMainBot = (data) => {
    if (!data) return
    
    mainBot.value = { 
      ...mainBot.value, 
      ...data,
      isMain: true // Selalu set sebagai bot utama
    }
    
    try {
      localStorage.setItem('mainBot', JSON.stringify(mainBot.value))
    } catch (error) {
      console.error('Error saving mainBot to localStorage:', error)
    }
  }

  const setMainBotWSStatus = (connected) => {
    mainBot.value.wsConnected = connected
    try {
      localStorage.setItem('mainBot', JSON.stringify(mainBot.value))
    } catch (error) {
      console.error('Error saving mainBot WS status to localStorage:', error)
    }
  }

  // Actions untuk Bot Lainnya
  const addBot = (bot) => {
    if (!bot || !bot.username) {
      console.error('Invalid bot data:', bot)
      return
    }
    
    if (!bots.value) {
      bots.value = []
    }
    
    // Pastikan bot bukan bot utama dan tidak ada flag isMain
    const botData = {
      ...bot,
      isMain: false, // Explicitly set sebagai bukan bot utama
      wsConnected: false // Bot lainnya tidak connect WS
    }
    
    const existingIndex = bots.value.findIndex(b => b.username === bot.username)
    if (existingIndex !== -1) {
      bots.value[existingIndex] = { ...bots.value[existingIndex], ...botData }
    } else {
      bots.value.push(botData)
    }
    
    saveBots()
    addLog({ 
      type: 'success', 
      message: `Bot ${bot.username} ${existingIndex !== -1 ? 'updated' : 'added'} (API only)` 
    })
  }

  const removeBot = (username) => {
    if (!username || !bots.value) return
    
    // Jangan izinkan menghapus bot utama dari sini
    if (mainBot.value.username === username) {
      addLog({ type: 'error', message: 'Cannot remove main bot from bot list' })
      return
    }
    
    const initialLength = bots.value.length
    bots.value = bots.value.filter(bot => bot && bot.username !== username)
    
    if (bots.value.length < initialLength) {
      saveBots()
      addLog({ type: 'info', message: `Removed bot: ${username}` })
    }
  }

  const updateBot = (username, updates) => {
    if (!username || !updates || !bots.value) return
    
    // Pastikan tidak mengupdate bot utama dari sini
    if (mainBot.value.username === username) {
      addLog({ type: 'error', message: 'Cannot update main bot from bot list' })
      return
    }
    
    const index = bots.value.findIndex(bot => bot && bot.username === username)
    if (index !== -1) {
      bots.value[index] = { ...bots.value[index], ...updates }
      saveBots()
      addLog({ type: 'info', message: `Updated bot: ${username}` })
    }
  }

  const saveBots = () => {
    try {
      localStorage.setItem('bots', JSON.stringify(bots.value || []))
    } catch (error) {
      console.error('Error saving bots to localStorage:', error)
    }
  }

  // Actions lainnya tetap sama...
  const setCurrentView = (view) => {
    currentView.value = view || 'login'
    try {
      localStorage.setItem('currentView', currentView.value)
    } catch (error) {
      console.error('Error saving currentView to localStorage:', error)
    }
  }

  const setServerUrl = (url) => {
    serverUrl.value = url || '44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev'
    try {
      localStorage.setItem('serverUrl', serverUrl.value)
    } catch (error) {
      console.error('Error saving serverUrl to localStorage:', error)
    }
  }

  const setTheme = (newTheme) => {
    theme.value = newTheme || 'light'
    try {
      localStorage.setItem('theme', theme.value)
      document.documentElement.className = theme.value
    } catch (error) {
      console.error('Error saving theme to localStorage:', error)
    }
  }

  const addLog = (log) => {
    if (!log || !log.message) return
    
    if (!logs.value) {
      logs.value = []
    }
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: 'info',
      ...log
    }
    
    logs.value.unshift(logEntry)
    
    if (logs.value.length > 1000) {
      logs.value = logs.value.slice(0, 1000)
    }
    
    try {
      localStorage.setItem('logs', JSON.stringify(logs.value))
    } catch (error) {
      console.error('Error saving logs to localStorage:', error)
    }
  }

  // Actions untuk rooms
  const setRecentRooms = (rooms) => {
    recentRooms.value = Array.isArray(rooms) ? rooms : []
    try {
      localStorage.setItem('recentRooms', JSON.stringify(recentRooms.value))
    } catch (error) {
      console.error('Error saving recentRooms to localStorage:', error)
    }
  }

  const setOfficialRooms = (rooms) => {
    officialRooms.value = Array.isArray(rooms) ? rooms : []
    try {
      localStorage.setItem('officialRooms', JSON.stringify(officialRooms.value))
    } catch (error) {
      console.error('Error saving officialRooms to localStorage:', error)
    }
  }

  const setHotRooms = (rooms) => {
    hotRooms.value = Array.isArray(rooms) ? rooms : []
    try {
      localStorage.setItem('hotRooms', JSON.stringify(hotRooms.value))
    } catch (error) {
      console.error('Error saving hotRooms to localStorage:', error)
    }
  }

  const setGameRooms = (rooms) => {
    gameRooms.value = Array.isArray(rooms) ? rooms : []
    try {
      localStorage.setItem('gameRooms', JSON.stringify(gameRooms.value))
    } catch (error) {
      console.error('Error saving gameRooms to localStorage:', error)
    }
  }

  const setAllRooms = (roomsData) => {
    setRecentRooms(roomsData?.recent || [])
    setOfficialRooms(roomsData?.official || [])
    setHotRooms(roomsData?.hot || [])
    setGameRooms(roomsData?.game || [])
  }

  const resetToDefaults = () => {
    currentView.value = 'login'
    mainBot.value = { 
      username: '', 
      password: '', 
      id: '', 
      session: null, 
      isLoggedIn: false, 
      isMain: true, 
      wsConnected: false 
    }
    bots.value = []
    roomTarget.value = ''
    recentRooms.value = []
    officialRooms.value = []
    hotRooms.value = []
    gameRooms.value = []
    joinedRooms.value = []
    activeRoom.value = null
    serverUrl.value = '44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev'
    theme.value = 'light'
    logs.value = []
  }

  // Initialize store
  initializeFromStorage()

  return {
    // State
    currentView,
    mainBot,
    bots,
    roomTarget,
    recentRooms,
    officialRooms,
    hotRooms,
    gameRooms,
    joinedRooms,
    activeRoom,
    serverUrl,
    theme,
    logs,
    
    // Getters
    isLoggedIn,
    allAutoPostOn,
    allRooms,
    totalRooms,
    
    // Actions
    setCurrentView,
    setMainBot,
    setMainBotWSStatus,
    addBot,
    removeBot,
    updateBot,
    setServerUrl,
    setTheme,
    addLog,
    setRecentRooms,
    setOfficialRooms,
    setHotRooms,
    setGameRooms,
    setAllRooms,
    resetToDefaults
  }
})