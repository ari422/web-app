class WebSocketService {
  constructor() {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
  }

  async connect(store) {
    // Pastikan hanya connect untuk bot utama
    if (!store.mainBot || !store.mainBot.isLoggedIn) {
      throw new Error('Main bot not logged in')
    }

    return new Promise((resolve, reject) => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        const wsUrl = `${protocol}//${store.serverUrl}/ws`
        
        this.ws = new WebSocket(wsUrl)
        
        this.ws.onopen = () => {
          store.setMainBotWSStatus(true)
          store.addLog({ type: 'success', message: 'Main bot WebSocket connected' })
          this.reconnectAttempts = 0
          this.identify(store)
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data, store)
        }

        this.ws.onclose = () => {
          store.setMainBotWSStatus(false)
          store.addLog({ type: 'warning', message: 'Main bot WebSocket disconnected' })
          this.handleReconnect(store)
        }

        this.ws.onerror = (error) => {
          store.addLog({ type: 'error', message: `Main bot WebSocket error: ${error}` })
          reject(error)
        }
      } catch (error) {
        reject(error)
      }
    })
  }


  identify(store) {
    if (this.ws && store.mainBot.id) {
      const identifyMsg = {
        type: 'identify',
        userId: store.mainBot.id
      }
      this.ws.send(JSON.stringify(identifyMsg))
    }
  }

  async handleMessage(data, store) {
    try {
      const message = JSON.parse(data)
      store.addLog({ type: 'info', message: `WS Received: ${message.type}` })

      if (message.type === 'new_message' && message.data.messageType === 'voucher') {
        await this.handleVoucher(message.data.id, store)
      }
    } catch (error) {
      store.addLog({ type: 'error', message: `Error parsing WS message: ${error.message}` })
    }
  }

  async handleVoucher(voucherId, store) {
    const parts = voucherId.split('_')
    if (parts.length > 1 && parts[0] === 'voucher') {
      const voucherCode = parts[1]
      store.addLog({ type: 'info', message: `Voucher detected: ${voucherCode}` })
      
      // Mass claim untuk semua bot
      await this.massClaimVoucher(voucherCode, store)
    }
  }

  async massClaimVoucher(voucherCode, store) {
    const apiService = await import('./api').then(module => module.default)
    
    const claims = store.bots.map(async (bot) => {
      if (bot.autoPost) {
        const success = await apiService.sendMessage(
          store.roomTarget, 
          `/get ${voucherCode}`,
          bot.session,
          store
        )
        
        store.addLog({
          type: success ? 'success' : 'error',
          message: `${bot.username} ${success ? 'berhasil' : 'gagal'} claim voucher: ${voucherCode}`
        })
      }
    })
    
    await Promise.all(claims)
  }

  handleReconnect(store) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      setTimeout(() => {
        store.addLog({ type: 'info', message: `Reconnecting... Attempt ${this.reconnectAttempts}` })
        this.connect(store)
      }, 3000)
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }
}

export default new WebSocketService()