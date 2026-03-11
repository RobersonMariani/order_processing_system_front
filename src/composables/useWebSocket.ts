import { ref, onUnmounted } from 'vue'

export interface WebSocketEvent {
  id: number
  event: string
  data: Record<string, unknown>
  timestamp: string
  receivedAt: Date
}

let eventCounter = 0

export function useWebSocket() {
  const socket = ref<WebSocket | null>(null)
  const connected = ref(false)
  const events = ref<WebSocketEvent[]>([])
  const maxEvents = 50

  function connect() {
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'

    try {
      socket.value = new WebSocket(wsUrl)

      socket.value.onopen = () => {
        connected.value = true
        addEvent('ws_connected', { message: 'Conectado ao servidor WebSocket' })
      }

      socket.value.onmessage = (event: MessageEvent) => {
        try {
          const parsed = JSON.parse(event.data as string) as {
            event?: string
            data?: Record<string, unknown>
            message?: string
            timestamp?: string
          }

          const eventName = parsed.event ?? 'message'
          const eventData = parsed.data ?? parsed

          addEvent(eventName, eventData, parsed.timestamp)
        } catch {
          addEvent('raw_message', { raw: event.data })
        }
      }

      socket.value.onclose = () => {
        connected.value = false
        addEvent('ws_disconnected', { message: 'Desconectado do servidor' })
        setTimeout(() => reconnect(), 5000)
      }

      socket.value.onerror = () => {
        connected.value = false
      }
    } catch {
      connected.value = false
    }
  }

  function reconnect() {
    if (!connected.value) {
      connect()
    }
  }

  function disconnect() {
    if (socket.value) {
      socket.value.close()
      socket.value = null
    }
  }

  function addEvent(event: string, data: Record<string, unknown>, timestamp?: string) {
    events.value.unshift({
      id: ++eventCounter,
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

  onUnmounted(() => {
    disconnect()
  })

  return {
    socket,
    connected,
    events,
    connect,
    disconnect,
    clearEvents,
  }
}
