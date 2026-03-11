<script setup lang="ts">
import { computed } from 'vue'
import { useWebSocketStore } from '@/stores/websocket.store'
import { timeAgo } from '@/lib/date'
import {
  BoltIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  SignalIcon,
  SignalSlashIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'

const ws = useWebSocketStore()

interface Props {
  maxItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  maxItems: 10,
})

const visibleEvents = computed(() => ws.events.slice(0, props.maxItems))

function getIcon(event: string) {
  const map: Record<string, typeof BoltIcon> = {
    ws_connected: SignalIcon,
    ws_disconnected: SignalSlashIcon,
    connected: SignalIcon,
    payment_completed: CreditCardIcon,
    order_created: BoltIcon,
    order_approved: CheckCircleIcon,
    order_rejected: XMarkIcon,
    fraud_check: ShieldCheckIcon,
  }
  return map[event] ?? BoltIcon
}

function getColor(event: string): string {
  const map: Record<string, string> = {
    ws_connected: 'text-success-500 bg-success-50',
    ws_disconnected: 'text-danger-500 bg-danger-50',
    connected: 'text-success-500 bg-success-50',
    payment_completed: 'text-primary-500 bg-primary-50',
    order_created: 'text-accent-500 bg-primary-50',
    order_approved: 'text-success-500 bg-success-50',
    order_rejected: 'text-danger-500 bg-danger-50',
    fraud_check: 'text-warning-500 bg-warning-50',
  }
  return map[event] ?? 'text-surface-500 bg-surface-50'
}

function getLabel(event: string): string {
  const map: Record<string, string> = {
    ws_connected: 'Conectado',
    ws_disconnected: 'Desconectado',
    connected: 'WebSocket Conectado',
    payment_completed: 'Pagamento Completo',
    order_created: 'Pedido Criado',
    order_approved: 'Pedido Aprovado',
    order_rejected: 'Pedido Rejeitado',
    fraud_check: 'Verificacao Fraude',
  }
  return map[event] ?? event
}
</script>

<template>
  <div class="rounded-2xl border border-surface-200 bg-white shadow-sm">
    <div class="flex items-center justify-between border-b border-surface-200 px-5 py-3">
      <div class="flex items-center gap-2">
        <h3 class="text-sm font-semibold text-surface-700">Eventos em Tempo Real</h3>
        <span v-if="ws.connected" class="relative flex h-2 w-2">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75" />
          <span class="relative inline-flex h-2 w-2 rounded-full bg-success-500" />
        </span>
        <span v-else class="flex h-2 w-2 rounded-full bg-danger-400" />
      </div>
      <button
        v-if="ws.events.length > 0"
        class="text-xs text-surface-400 transition-colors hover:text-surface-600"
        @click="ws.clearEvents()"
      >
        Limpar
      </button>
    </div>

    <div class="max-h-[360px] overflow-y-auto">
      <TransitionGroup
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-x-4 opacity-0"
        enter-to-class="translate-x-0 opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
        tag="div"
      >
        <div
          v-for="event in visibleEvents"
          :key="event.id"
          class="flex items-start gap-3 border-b border-surface-100 px-5 py-3 last:border-b-0"
        >
          <div :class="['flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', getColor(event.event)]">
            <component :is="getIcon(event.event)" class="h-4 w-4" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium text-surface-900">{{ getLabel(event.event) }}</p>
            <p v-if="event.data.order_id" class="text-xs text-surface-500">
              Pedido #{{ event.data.order_id }}
            </p>
            <p v-else-if="event.data.message" class="text-xs text-surface-500">
              {{ event.data.message }}
            </p>
          </div>
          <span class="shrink-0 text-[10px] text-surface-400">{{ timeAgo(event.timestamp) }}</span>
        </div>
      </TransitionGroup>

      <div v-if="visibleEvents.length === 0" class="p-8 text-center text-sm text-surface-400">
        Aguardando eventos...
      </div>
    </div>
  </div>
</template>
