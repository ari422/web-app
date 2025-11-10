import { useAppStore } from '../stores/app'

class ApiService {
  constructor() {
    this.store = useAppStore()
  }

  async login(username, password) {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password })
      })

      if (response.ok) {
        const data = await response.json()
        this.store.setMainBot({
          username,
          password,
          id: data.user.id,
          session: response.headers.get('set-cookie'),
          isLoggedIn: true
        })
        localStorage.setItem('mainBotLoggedIn', 'true')
        this.store.addLog({ type: 'success', message: `Login berhasil: ${username}` })
        return { success: true, data }
      } else {
        this.store.addLog({ type: 'error', message: `Login gagal: ${response.status}` })
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      this.store.addLog({ type: 'error', message: `Error login: ${error.message}` })
      return { success: false, error: error.message }
    }
  }

  async getRooms() {
    try {
      const response = await fetch('/api/chat-rooms')
      if (response.ok) {
        const rooms = await response.json()
        this.store.rooms = rooms
        return rooms
      }
    } catch (error) {
      this.store.addLog({ type: 'error', message: `Error get rooms: ${error.message}` })
    }
  }

  async joinRoom(roomId, session = null) {
    try {
      const headers = {}
      if (session) {
        headers['Cookie'] = session
      }

      const response = await fetch(`/api/chat-rooms/${roomId}/join`, {
        method: 'POST',
        headers
      })

      if (response.ok) {
        this.store.addLog({ type: 'success', message: `Join room berhasil: ${roomId}` })
        return true
      }
      return false
    } catch (error) {
      this.store.addLog({ type: 'error', message: `Error join room: ${error.message}` })
      return false
    }
  }

  async sendMessage(roomId, message, session = null) {
    try {
      const headers = {
        'Content-Type': 'application/json'
      }
      if (session) {
        headers['Cookie'] = session
      }

      const clientMessageId = `clien-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      
      const response = await fetch(`/api/chat-rooms/${roomId}/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          content: message,
          clientMessageId
        })
      })

      return response.ok
    } catch (error) {
      this.store.addLog({ type: 'error', message: `Error send message: ${error.message}` })
      return false
    }
  }
}

export default new ApiService()