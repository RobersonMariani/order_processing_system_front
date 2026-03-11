<script setup lang="ts">
import { computed } from 'vue'

type OrderStatus =
  | 'pending'
  | 'fraud_check'
  | 'approved'
  | 'rejected'
  | 'processing_payment'
  | 'paid'
  | 'failed'

interface Props {
  status: OrderStatus
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
})

const statusClasses: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  fraud_check: 'bg-blue-100 text-blue-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  processing_payment: 'bg-violet-100 text-violet-800',
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
}

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pendente',
  fraud_check: 'Verificando Fraude',
  approved: 'Aprovado',
  rejected: 'Rejeitado',
  processing_payment: 'Processando Pagamento',
  paid: 'Pago',
  failed: 'Falhou',
}

const displayLabel = computed(() => {
  if (props.label) return props.label
  return statusLabels[props.status] ?? props.status
})

const statusClass = computed(() => {
  return statusClasses[props.status] ?? 'bg-surface-100 text-surface-700'
})
</script>

<template>
  <span
    :class="[
      'inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider',
      statusClass,
    ]"
  >
    {{ displayLabel }}
  </span>
</template>
