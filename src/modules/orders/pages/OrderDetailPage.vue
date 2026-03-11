<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUiStore } from '@/stores/ui.store'
import { orderService } from '@/modules/orders/services/order.service'
import type { Order } from '@/modules/orders/types/order.types'
import { formatDateTime } from '@/lib/date'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  ClockIcon,
  XCircleIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

const order = ref<Order | null>(null)
const loading = ref(true)

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

const pipelineSteps = computed(() => {
  if (!order.value) return []

  const s = order.value.status
  const steps = [
    {
      label: 'Pedido Criado',
      icon: ClockIcon,
      done: true,
      active: s === 'pending',
      detail: formatDateTime(order.value.created_at),
    },
    {
      label: 'Verificacao de Fraude',
      icon: ShieldCheckIcon,
      done: ['fraud_check', 'approved', 'rejected', 'processing_payment', 'paid'].includes(s),
      active: s === 'fraud_check',
      detail: order.value.fraud_score !== null ? `Score: ${order.value.fraud_score}` : null,
      rejected: s === 'rejected',
    },
    {
      label: 'Aprovado',
      icon: CheckCircleIcon,
      done: ['approved', 'processing_payment', 'paid'].includes(s),
      active: s === 'approved',
      detail: null,
      rejected: s === 'rejected',
    },
    {
      label: 'Pagamento',
      icon: CreditCardIcon,
      done: ['paid'].includes(s),
      active: s === 'processing_payment',
      detail: order.value.payment_id ? `ID: ${order.value.payment_id}` : null,
    },
  ]

  if (s === 'rejected' || s === 'failed') {
    steps.push({
      label: s === 'rejected' ? 'Rejeitado' : 'Falhou',
      icon: XCircleIcon,
      done: true,
      active: true,
      detail: null,
      rejected: true,
    })
  }

  return steps
})

const refreshing = ref(false)

async function refreshOrder() {
  refreshing.value = true
  try {
    const id = Number(route.params.id)
    order.value = await orderService.show(id)
  } catch {
    ui.notify('error', 'Erro ao atualizar pedido')
  } finally {
    refreshing.value = false
  }
}

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    order.value = await orderService.show(id)
  } catch {
    ui.notify('error', 'Pedido nao encontrado')
    router.push({ name: 'orders' })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="mb-6">
      <button
        class="mb-4 flex items-center gap-2 text-sm text-surface-500 transition-colors hover:text-surface-700"
        @click="router.push({ name: 'orders' })"
      >
        <ArrowLeftIcon class="h-4 w-4" />
        Voltar para pedidos
      </button>
    </div>

    <div v-if="loading" class="space-y-4">
      <div class="h-32 animate-pulse rounded-2xl bg-surface-100" />
      <div class="h-48 animate-pulse rounded-2xl bg-surface-100" />
    </div>

    <div v-else-if="order" class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <div>
          <div class="flex items-center gap-3">
            <h1 class="text-2xl font-bold text-surface-900">Pedido #{{ order.id }}</h1>
            <StatusBadge :status="order.status" />
          </div>
          <p class="mt-1 text-sm text-surface-500">Criado em {{ formatDateTime(order.created_at) }}</p>
        </div>
        <AppButton variant="secondary" size="sm" :loading="refreshing" @click="refreshOrder">
          Atualizar
        </AppButton>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Dados do Cliente</h2>
          <div class="space-y-3">
            <div>
              <p class="text-xs text-surface-500">Nome</p>
              <p class="font-medium text-surface-900">{{ order.customer_name }}</p>
            </div>
            <div>
              <p class="text-xs text-surface-500">E-mail</p>
              <p class="font-medium text-surface-900">{{ order.customer_email }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Detalhes</h2>
          <div class="space-y-3">
            <div>
              <p class="text-xs text-surface-500">Total</p>
              <p class="text-xl font-bold text-surface-900">{{ formatCurrency(order.total_amount) }}</p>
            </div>
            <div class="flex gap-6">
              <div>
                <p class="text-xs text-surface-500">Fraud Score</p>
                <p class="font-medium text-surface-900">{{ order.fraud_score ?? '-' }}</p>
              </div>
              <div>
                <p class="text-xs text-surface-500">Payment ID</p>
                <p class="font-medium text-surface-900">{{ order.payment_id ?? '-' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Pipeline de Processamento</h2>
        <div class="flex flex-wrap items-start gap-2">
          <div
            v-for="(step, idx) in pipelineSteps"
            :key="idx"
            class="flex items-center"
          >
            <div class="flex flex-col items-center">
              <div
                :class="[
                  'flex h-10 w-10 items-center justify-center rounded-full transition-all',
                  step.rejected
                    ? 'bg-danger-100 text-danger-600'
                    : step.done
                      ? 'bg-success-100 text-success-600'
                      : step.active
                        ? 'bg-primary-100 text-primary-600 animate-pulse'
                        : 'bg-surface-100 text-surface-400',
                ]"
              >
                <component :is="step.icon" class="h-5 w-5" />
              </div>
              <p
                :class="[
                  'mt-2 text-center text-xs font-medium',
                  step.done || step.active ? 'text-surface-900' : 'text-surface-400',
                ]"
              >
                {{ step.label }}
              </p>
              <p v-if="step.detail" class="text-center text-[10px] text-surface-500">{{ step.detail }}</p>
            </div>
            <div
              v-if="idx < pipelineSteps.length - 1"
              :class="[
                'mx-2 h-0.5 w-8 self-center mt-[-20px]',
                step.done ? 'bg-success-300' : 'bg-surface-200',
              ]"
            />
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Itens do Pedido</h2>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-surface-200">
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Item</th>
                <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-surface-500">Qtd</th>
                <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-surface-500">Preco</th>
                <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-surface-500">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in order.items" :key="idx" class="border-b border-surface-100 last:border-b-0">
                <td class="px-4 py-3 font-medium text-surface-900">{{ item.name }}</td>
                <td class="px-4 py-3 text-right text-surface-700">{{ item.quantity }}</td>
                <td class="px-4 py-3 text-right text-surface-700">{{ formatCurrency(item.price) }}</td>
                <td class="px-4 py-3 text-right font-medium text-surface-900">{{ formatCurrency(item.quantity * item.price) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="border-t border-surface-200">
                <td colspan="3" class="px-4 py-3 text-right font-semibold text-surface-700">Total</td>
                <td class="px-4 py-3 text-right text-lg font-bold text-surface-900">{{ formatCurrency(order.total_amount) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
