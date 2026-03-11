<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useWebSocketStore } from '@/stores/websocket.store'
import { orderService } from '@/modules/orders/services/order.service'
import type { Order, OrderStatus } from '@/modules/orders/types/order.types'
import { formatDateTime } from '@/lib/date'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import EventFeed from '@/components/ui/EventFeed.vue'
import PipelineVisualizer from '@/components/ui/PipelineVisualizer.vue'
import AppButton from '@/components/ui/AppButton.vue'
import {
  ClipboardDocumentListIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline'

const auth = useAuthStore()
const ws = useWebSocketStore()
const router = useRouter()

const loading = ref(true)
const recentOrders = ref<Order[]>([])
const statusCounts = ref<Record<string, number>>({})
const totalOrders = ref(0)

const dataAtual = new Date().toLocaleDateString('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

interface StatCard {
  key: string
  title: string
  icon: typeof ClockIcon
  color: string
  getValue: () => number
}

const statCards = computed<StatCard[]>(() => [
  { key: 'total', title: 'Total de Pedidos', icon: ClipboardDocumentListIcon, color: 'primary', getValue: () => totalOrders.value },
  { key: 'pending', title: 'Pendentes', icon: ClockIcon, color: 'warning', getValue: () => statusCounts.value['pending'] ?? 0 },
  { key: 'approved', title: 'Aprovados', icon: CheckCircleIcon, color: 'success', getValue: () => statusCounts.value['approved'] ?? 0 },
  { key: 'paid', title: 'Pagos', icon: CreditCardIcon, color: 'success', getValue: () => statusCounts.value['paid'] ?? 0 },
  { key: 'rejected', title: 'Rejeitados', icon: XCircleIcon, color: 'danger', getValue: () => statusCounts.value['rejected'] ?? 0 },
  { key: 'failed', title: 'Falhos', icon: ExclamationTriangleIcon, color: 'danger', getValue: () => statusCounts.value['failed'] ?? 0 },
])

const colorClasses: Record<string, { bg: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', icon: 'text-primary-600' },
  success: { bg: 'bg-success-50', icon: 'text-success-600' },
  warning: { bg: 'bg-warning-50', icon: 'text-warning-600' },
  danger: { bg: 'bg-danger-50', icon: 'text-danger-600' },
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

async function loadDashboard() {
  loading.value = true
  try {
    const statuses: OrderStatus[] = ['pending', 'fraud_check', 'approved', 'rejected', 'processing_payment', 'paid', 'failed']
    const counts: Record<string, number> = {}

    const allResponse = await orderService.list({ per_page: 5 })
    recentOrders.value = allResponse.data
    totalOrders.value = allResponse.meta.total

    const countPromises = statuses.map(async (status) => {
      try {
        const r = await orderService.list({ status, per_page: 1 })
        counts[status] = r.meta.total
      } catch {
        counts[status] = 0
      }
    })

    await Promise.all(countPromises)
    statusCounts.value = counts
  } catch {
    // silently fail
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard()
  ws.connect()
})
</script>

<template>
  <div>
    <div class="mb-8 rounded-2xl bg-gradient-to-r from-primary-600 to-accent-500 p-6 text-white shadow-xl shadow-primary-600/20 lg:p-8">
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-2xl font-bold lg:text-3xl">
            Bem-vindo de volta, {{ auth.user?.name ?? 'Usuario' }}
          </h1>
          <p class="mt-2 text-sm opacity-90">{{ dataAtual }}</p>
          <p class="mt-1 text-sm opacity-75">Painel de monitoramento do Order Processing System</p>
        </div>
        <AppButton
          variant="ghost"
          size="sm"
          class="!text-white/80 hover:!text-white hover:!bg-white/10"
          :loading="loading"
          @click="loadDashboard"
        >
          <ArrowPathIcon class="h-4 w-4" />
        </AppButton>
      </div>
    </div>

    <section class="mb-8">
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Resumo dos Pedidos</h2>

      <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div v-for="i in 6" :key="i" class="h-28 animate-pulse rounded-2xl bg-surface-100" />
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div
          v-for="card in statCards"
          :key="card.key"
          class="group relative overflow-hidden rounded-2xl border border-surface-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
        >
          <div
            class="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-[0.07] transition-transform duration-300 group-hover:scale-150"
            :class="{
              'bg-primary-500': card.color === 'primary',
              'bg-success-500': card.color === 'success',
              'bg-warning-500': card.color === 'warning',
              'bg-danger-500': card.color === 'danger',
            }"
          />
          <div class="relative flex items-start gap-3">
            <div :class="['flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', colorClasses[card.color]?.bg]">
              <component :is="card.icon" :class="['h-5 w-5', colorClasses[card.color]?.icon]" />
            </div>
            <div class="min-w-0">
              <p class="text-xs font-medium text-surface-500">{{ card.title }}</p>
              <p class="mt-1 text-2xl font-bold text-surface-900">{{ card.getValue() }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-8">
      <PipelineVisualizer />
    </section>

    <div class="grid gap-6 lg:grid-cols-2">
      <section>
        <EventFeed :max-items="8" />
      </section>

      <section>
        <div class="rounded-2xl border border-surface-200 bg-white shadow-sm">
          <div class="flex items-center justify-between border-b border-surface-200 px-5 py-3">
            <h3 class="text-sm font-semibold text-surface-700">Ultimos Pedidos</h3>
            <button
              class="text-xs text-primary-600 transition-colors hover:text-primary-700"
              @click="router.push({ name: 'orders' })"
            >
              Ver todos
            </button>
          </div>

          <div v-if="loading" class="space-y-3 p-5">
            <div v-for="i in 5" :key="i" class="h-10 animate-pulse rounded-lg bg-surface-100" />
          </div>

          <div v-else-if="recentOrders.length === 0" class="p-8 text-center text-sm text-surface-400">
            Nenhum pedido encontrado.
          </div>

          <div v-else>
            <div
              v-for="order in recentOrders"
              :key="order.id"
              class="flex items-center gap-4 border-b border-surface-100 px-5 py-3 last:border-b-0 transition-colors hover:bg-surface-50 cursor-pointer"
              @click="router.push({ name: 'orders.detail', params: { id: order.id } })"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-surface-900">
                  #{{ order.id }} - {{ order.customer_name }}
                </p>
                <p class="text-xs text-surface-500">{{ formatDateTime(order.created_at) }}</p>
              </div>
              <p class="shrink-0 text-sm font-medium text-surface-700">{{ formatCurrency(order.total_amount) }}</p>
              <StatusBadge :status="order.status" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
