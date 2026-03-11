<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrdersStore } from '@/stores/orders.store'
import { useUiStore } from '@/stores/ui.store'
import { ORDER_STATUS_OPTIONS } from '@/modules/orders/types/order.types'
import { formatDateTime } from '@/lib/date'
import AppButton from '@/components/ui/AppButton.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppInput from '@/components/ui/AppInput.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {
  PlusIcon,
  EyeIcon,
  TrashIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const store = useOrdersStore()
const ui = useUiStore()

const filterStatus = ref('')
const filterEmail = ref('')
const filterDateFrom = ref('')
const filterDateTo = ref('')
const showFilters = ref(false)
const deletingId = ref<number | null>(null)

const statusOptions = [
  { value: '', label: 'Todos os status' },
  ...ORDER_STATUS_OPTIONS,
]

function loadOrders(page = 1) {
  store.fetchOrders({
    page,
    status: filterStatus.value || undefined,
    customer_email: filterEmail.value || undefined,
    date_from: filterDateFrom.value || undefined,
    date_to: filterDateTo.value || undefined,
  })
}

function clearFilters() {
  filterStatus.value = ''
  filterEmail.value = ''
  filterDateFrom.value = ''
  filterDateTo.value = ''
  loadOrders()
}

async function handleDelete(id: number) {
  if (!confirm('Tem certeza que deseja excluir este pedido?')) return
  deletingId.value = id
  try {
    await store.deleteOrder(id)
    ui.notify('success', 'Pedido excluido com sucesso')
  } catch {
    ui.notify('error', 'Erro ao excluir pedido')
  } finally {
    deletingId.value = null
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

watch([filterStatus], () => loadOrders())

onMounted(() => loadOrders())
</script>

<template>
  <div>
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-surface-900">Pedidos</h1>
        <p class="mt-1 text-sm text-surface-500">
          {{ store.pagination.total }} pedido{{ store.pagination.total !== 1 ? 's' : '' }} encontrado{{ store.pagination.total !== 1 ? 's' : '' }}
        </p>
      </div>
      <div class="flex gap-3">
        <AppButton variant="secondary" size="sm" @click="showFilters = !showFilters">
          <FunnelIcon class="h-4 w-4" />
          Filtros
        </AppButton>
        <AppButton @click="router.push({ name: 'orders.create' })">
          <PlusIcon class="h-4 w-4" />
          Novo Pedido
        </AppButton>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div v-if="showFilters" class="mb-6 rounded-2xl border border-surface-200 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-surface-700">Filtros</h3>
          <button class="text-surface-400 hover:text-surface-600" @click="clearFilters">
            <XMarkIcon class="h-4 w-4" />
          </button>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AppSelect
            v-model="filterStatus"
            label="Status"
            :options="statusOptions"
            placeholder="Todos"
          />
          <AppInput
            v-model="filterEmail"
            label="E-mail do cliente"
            placeholder="cliente@email.com"
            @keyup.enter="loadOrders()"
          />
          <AppInput
            v-model="filterDateFrom"
            label="Data inicio"
            type="date"
          />
          <AppInput
            v-model="filterDateTo"
            label="Data fim"
            type="date"
          />
        </div>
        <div class="mt-4 flex justify-end">
          <AppButton size="sm" @click="loadOrders()">Aplicar Filtros</AppButton>
        </div>
      </div>
    </Transition>

    <div class="overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-sm">
      <div v-if="store.loading" class="space-y-3 p-6">
        <div v-for="i in 5" :key="i" class="h-12 animate-pulse rounded-lg bg-surface-100" />
      </div>

      <div v-else-if="store.orders.length === 0" class="p-12 text-center">
        <p class="text-surface-500">Nenhum pedido encontrado.</p>
        <AppButton class="mt-4" @click="router.push({ name: 'orders.create' })">
          <PlusIcon class="h-4 w-4" />
          Criar primeiro pedido
        </AppButton>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[700px]">
          <thead>
            <tr class="border-b border-surface-200 bg-surface-50">
              <th class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">#</th>
              <th class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Cliente</th>
              <th class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">E-mail</th>
              <th class="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-surface-500">Total</th>
              <th class="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-surface-500">Status</th>
              <th class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Data</th>
              <th class="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-surface-500">Acoes</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="order in store.orders"
              :key="order.id"
              class="border-b border-surface-100 transition-colors last:border-b-0 hover:bg-surface-50"
            >
              <td class="px-6 py-4 font-medium text-surface-900">{{ order.id }}</td>
              <td class="px-6 py-4 text-surface-700">{{ order.customer_name }}</td>
              <td class="px-6 py-4 text-surface-500">{{ order.customer_email }}</td>
              <td class="px-6 py-4 text-right font-medium text-surface-900">{{ formatCurrency(order.total_amount) }}</td>
              <td class="px-6 py-4 text-center">
                <StatusBadge :status="order.status" />
              </td>
              <td class="px-6 py-4 text-sm text-surface-500">{{ formatDateTime(order.created_at) }}</td>
              <td class="px-6 py-4">
                <div class="flex items-center justify-center gap-1">
                  <button
                    class="rounded-lg p-2 text-surface-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
                    title="Ver detalhes"
                    @click="router.push({ name: 'orders.detail', params: { id: order.id } })"
                  >
                    <EyeIcon class="h-4 w-4" />
                  </button>
                  <button
                    class="rounded-lg p-2 text-surface-400 transition-colors hover:bg-danger-50 hover:text-danger-600 disabled:opacity-50"
                    title="Excluir"
                    :disabled="deletingId === order.id"
                    @click="handleDelete(order.id)"
                  >
                    <TrashIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="store.hasPages && !store.loading"
        class="flex items-center justify-between border-t border-surface-200 bg-surface-50 px-6 py-3"
      >
        <p class="text-sm text-surface-500">
          Pagina {{ store.pagination.current_page }} de {{ store.pagination.last_page }}
        </p>
        <div class="flex gap-2">
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="!store.hasPrevious"
            @click="loadOrders(store.pagination.current_page - 1)"
          >
            <ChevronLeftIcon class="h-4 w-4" />
          </AppButton>
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="!store.hasNext"
            @click="loadOrders(store.pagination.current_page + 1)"
          >
            <ChevronRightIcon class="h-4 w-4" />
          </AppButton>
        </div>
      </div>
    </div>
  </div>
</template>
