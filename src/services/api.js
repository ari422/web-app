// JANGAN import store di level atas
// Gunakan parameter atau get store di dalam method

class ApiService {
  // Method untuk login - menerima store sebagai parameter
  // Method khusus untuk login bot utama
  async loginMainBot(username, password, store) {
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
        
        if (store) {
          store.addLog({ 
            type: 'success', 
            message: `Main bot "${username}" API login successful` 
          })
        }
        
        return { 
          success: true, 
          data,
          userData: {
            username,
            id: data.user.id,
            session: response.headers.get('set-cookie')
          }
        }
      } else {
        if (store) {
          store.addLog({ 
            type: 'error', 
            message: `Main bot API login failed: ${response.status}` 
          })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ 
          type: 'error', 
          message: `Main bot API login error: ${error.message}` 
        })
      }
      return { success: false, error: error.message }
    }
  }

  // Method untuk login bot biasa (hanya API)
  async loginRegularBot(username, password, store) {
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
        
        if (store) {
          store.addLog({ 
            type: 'success', 
            message: `Regular bot "${username}" API login successful` 
          })
        }
        
        return { 
          success: true, 
          data,
          userData: {
            username,
            id: data.user.id,
            session: response.headers.get('set-cookie')
          }
        }
      } else {
        if (store) {
          store.addLog({ 
            type: 'error', 
            message: `Regular bot API login failed: ${response.status}` 
          })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ 
          type: 'error', 
          message: `Regular bot API login error: ${error.message}` 
        })
      }
      return { success: false, error: error.message }
    }
  }


  async getRooms(store) {
    try {
      const response = await fetch('/api/chat-rooms')
      if (response.ok) {
        const rooms = await response.json()
        if (store) {
          store.rooms = rooms
        }
        return rooms
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error get rooms: ${error.message}` })
      }
    }
  }

  async getRecentRooms(store) {
    try {
      const response = await fetch('/api/chat-rooms/recent')
      if (response.ok) {
        const rooms = await response.json()
        if (store) {
          store.setRecentRooms(rooms)
        }
        return { success: true, data: rooms }
      } else {
        if (store) {
          store.addLog({ type: 'error', message: `Failed to get recent rooms: ${response.status}` })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error getting recent rooms: ${error.message}` })
      }
      return { success: false, error: error.message }
    }
  }

  async getOfficialRooms(store) {
    try {
      const response = await fetch('/api/chat-rooms/official')
      if (response.ok) {
        const rooms = await response.json()
        if (store) {
          store.setOfficialRooms(rooms)
        }
        return { success: true, data: rooms }
      } else {
        if (store) {
          store.addLog({ type: 'error', message: `Failed to get official rooms: ${response.status}` })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error getting official rooms: ${error.message}` })
      }
      return { success: false, error: error.message }
    }
  }

  async getHotRooms(store) {
    try {
      const response = await fetch('/api/chat-rooms/hot')
      if (response.ok) {
        const rooms = await response.json()
        if (store) {
          store.setHotRooms(rooms)
        }
        return { success: true, data: rooms }
      } else {
        if (store) {
          store.addLog({ type: 'error', message: `Failed to get hot rooms: ${response.status}` })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error getting hot rooms: ${error.message}` })
      }
      return { success: false, error: error.message }
    }
  }

  async getGameRooms(store) {
    try {
      const response = await fetch('/api/chat-rooms/game')
      if (response.ok) {
        const rooms = await response.json()
        if (store) {
          store.setGameRooms(rooms)
        }
        return { success: true, data: rooms }
      } else {
        if (store) {
          store.addLog({ type: 'error', message: `Failed to get game rooms: ${response.status}` })
        }
        return { success: false, error: `Status: ${response.status}` }
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error getting game rooms: ${error.message}` })
      }
      return { success: false, error: error.message }
    }
  }

  // Method untuk mendapatkan semua rooms sekaligus
  async getAllRooms(store) {
    try {
      const [recent, official, hot, game] = await Promise.all([
        this.getRecentRooms(store),
        this.getOfficialRooms(store),
        this.getHotRooms(store),
        this.getGameRooms(store)
      ])

      return {
        success: recent.success || official.success || hot.success || game.success,
        data: {
          recent: recent.data || [],
          official: official.data || [],
          hot: hot.data || [],
          game: game.data || []
        }
      }
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error getting all rooms: ${error.message}` })
      }
      return { success: false, error: error.message }
    }
  }
  async joinRoom(roomId, session = null, store) {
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
        if (store) {
          store.addLog({ type: 'success', message: `Join room berhasil: ${roomId}` })
        }
        return true
      }
      return false
    } catch (error) {
      if (store) {
        store.addLog({ type: 'error', message: `Error join room: ${error.message}` })
      }
      return false
    }
  }

  async sendMessage(roomId, message, session = null, store) {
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
      if (store) {
        store.addLog({ type: 'error', message: `Error send message: ${error.message}` })
      }
      return false
    }
  }
}

// Export instance
export default new ApiService()