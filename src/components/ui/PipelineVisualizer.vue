<script setup lang="ts">
import {
  ClipboardDocumentListIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  BellAlertIcon,
  ArrowRightIcon,
} from '@heroicons/vue/24/outline'

interface PipelineStep {
  label: string
  sublabel: string
  icon: typeof ClipboardDocumentListIcon
  color: string
  topic: string
}

const steps: PipelineStep[] = [
  {
    label: 'Pedido Criado',
    sublabel: 'POST /orders',
    icon: ClipboardDocumentListIcon,
    color: 'primary',
    topic: 'orders.created',
  },
  {
    label: 'Verificacao Fraude',
    sublabel: 'FraudCheckConsumer',
    icon: ShieldCheckIcon,
    color: 'warning',
    topic: 'orders.approved',
  },
  {
    label: 'Pagamento',
    sublabel: 'PaymentProcessConsumer',
    icon: CreditCardIcon,
    color: 'success',
    topic: 'payments.completed',
  },
  {
    label: 'Notificacao',
    sublabel: 'NotificationConsumer',
    icon: BellAlertIcon,
    color: 'accent',
    topic: 'WebSocket broadcast',
  },
]

const colorClasses: Record<string, { bg: string; icon: string; border: string }> = {
  primary: { bg: 'bg-primary-50', icon: 'text-primary-600', border: 'border-primary-200' },
  warning: { bg: 'bg-warning-50', icon: 'text-warning-600', border: 'border-warning-200' },
  success: { bg: 'bg-success-50', icon: 'text-success-600', border: 'border-success-200' },
  accent: { bg: 'bg-primary-50', icon: 'text-accent-600', border: 'border-primary-200' },
}
</script>

<template>
  <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
    <h3 class="mb-5 text-sm font-semibold uppercase tracking-wider text-surface-400">Pipeline Event-Driven</h3>

    <div class="flex flex-wrap items-center justify-center gap-2">
      <template v-for="(step, idx) in steps" :key="step.label">
        <div
          :class="[
            'flex flex-col items-center rounded-2xl border p-4 transition-all duration-200 hover:shadow-md',
            colorClasses[step.color].bg,
            colorClasses[step.color].border,
          ]"
          style="min-width: 140px"
        >
          <div :class="['flex h-10 w-10 items-center justify-center rounded-xl', colorClasses[step.color].bg]">
            <component :is="step.icon" :class="['h-6 w-6', colorClasses[step.color].icon]" />
          </div>
          <p class="mt-2 text-center text-sm font-semibold text-surface-900">{{ step.label }}</p>
          <p class="mt-0.5 text-center text-[10px] text-surface-500">{{ step.sublabel }}</p>
          <div class="mt-2 rounded-full bg-white/70 px-2 py-0.5">
            <p class="text-[9px] font-mono text-surface-500">{{ step.topic }}</p>
          </div>
        </div>

        <ArrowRightIcon
          v-if="idx < steps.length - 1"
          class="h-5 w-5 shrink-0 text-surface-300"
        />
      </template>
    </div>

    <div class="mt-4 flex items-center justify-center gap-6 text-[10px] text-surface-400">
      <span class="flex items-center gap-1">
        <span class="h-2 w-2 rounded-full bg-primary-400" /> API Laravel
      </span>
      <span class="flex items-center gap-1">
        <span class="h-2 w-2 rounded-full bg-warning-400" /> Kafka Consumer
      </span>
      <span class="flex items-center gap-1">
        <span class="h-2 w-2 rounded-full bg-success-400" /> Kafka Consumer
      </span>
      <span class="flex items-center gap-1">
        <span class="h-2 w-2 rounded-full bg-accent-400" /> WebSocket Swoole
      </span>
    </div>
  </div>
</template>
