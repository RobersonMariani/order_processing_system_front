import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface WsEvent {
  id: number
  event: string
  data: Record<string, unknown>
  timestamp: string
  receivedAt: Date
}

let eventId = 0
let ws: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

export const useWebSocketStore = defineStore('websocket', () => {
  const connected = ref(false)
  const events = ref<WsEvent[]>([])
  const maxEvents = 100

  function connect() {
    if (ws && ws.readyState === WebSocket.OPEN) return

    const url = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'

    try {
      ws = new WebSocket(url)

      ws.onopen = () => {
        connected.value = true
        pushEvent('ws_connected', { message: 'Conectado ao servidor' })
      }

      ws.onmessage = (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data as string) as {
            event?: string
            data?: Record<string, unknown>
            timestamp?: string
          }
          pushEvent(parsed.event ?? 'message', parsed.data ?? parsed, parsed.timestamp)
        } catch {
          pushEvent('raw', { raw: e.data })
        }
      }

      ws.onclose = () => {
        connected.value = false
        pushEvent('ws_disconnected', { message: 'Desconectado' })
        scheduleReconnect()
      }

      ws.onerror = () => {
        connected.value = false
      }
    } catch {
      connected.value = false
      scheduleReconnect()
    }
  }

  function disconnect() {
    if (reconnectTimer) clearTimeout(reconnectTimer)
    if (ws) {
      ws.onclose = null
      ws.close()
      ws = null
    }
    connected.value = false
  }

  function scheduleReconnect() {
    if (reconnectTimer) clearTimeout(reconnectTimer)
    reconnectTimer = setTimeout(() => connect(), 5000)
  }

  function pushEvent(event: string, data: Record<string, unknown>, timestamp?: string) {
    events.value.unshift({
      id: ++eventId,
      event,
      data,
      timestamp: timestamp ?? new Date().toISOString(),
      receivedAt: new Date(),
    })
    if (events.value.length > maxEvents) {
      events.value = events.value.slice(0, maxEvents)
    }
  }

  function clearEvents() {
    events.value = []
  }

  return { connected, events, connect, disconnect, clearEvents }
})
