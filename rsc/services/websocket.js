import { useAppStore } from '../stores/app'

class WebSocketService {
  constructor() {
    this.store = useAppStore()
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        const wsUrl = `${protocol}//${this.store.serverUrl}/ws`
        
        this.ws = new WebSocket(wsUrl)
        
        this.ws.onopen = () => {
          this.store.addLog({ type: 'success', message: 'WebSocket connected' })
          this.reconnectAttempts = 0
          this.identify()
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data)
        }

        this.ws.onclose = () => {
          this.store.addLog({ type: 'warning', message: 'WebSocket disconnected' })
          this.handleReconnect()
        }

        this.ws.onerror = (error) => {
          this.store.addLog({ type: 'error', message: `WebSocket error: ${error}` })
          reject(error)
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  identify() {
    if (this.ws && this.store.mainBot.id) {
      const identifyMsg = {
        type: 'identify',
        userId: this.store.mainBot.id
      }
      this.ws.send(JSON.stringify(identifyMsg))
    }
  }

  handleMessage(data) {
    try {
      const message = JSON.parse(data)
      this.store.addLog({ type: 'info', message: `WS Received: ${message.type}` })

      if (message.type === 'new_message' && message.data.messageType === 'voucher') {
        this.handleVoucher(message.data.id)
      }
    } catch (error) {
      this.store.addLog({ type: 'error', message: `Error parsing WS message: ${error.message}` })
    }
  }

  async handleVoucher(voucherId) {
    const parts = voucherId.split('_')
    if (parts.length > 1 && parts[0] === 'voucher') {
      const voucherCode = parts[1]
      this.store.addLog({ type: 'info', message: `Voucher detected: ${voucherCode}` })
      
      // Trigger mass claim for all bots
      await this.massClaimVoucher(voucherCode)
    }
  }

  async massClaimVoucher(voucherCode) {
    const claims = this.store.bots.map(async (bot) => {
      if (bot.autoPost) {
        const success = await apiService.sendMessage(
          this.store.roomTarget, 
          `/get ${voucherCode}`,
          bot.session
        )
        
        this.store.addLog({
          type: success ? 'success' : 'error',
          message: `${bot.username} ${success ? 'berhasil' : 'gagal'} claim voucher: ${voucherCode}`
        })
      }
    })
    
    await Promise.all(claims)
  }

  handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      setTimeout(() => {
        this.store.addLog({ type: 'info', message: `Reconnecting... Attempt ${this.reconnectAttempts}` })
        this.connect()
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