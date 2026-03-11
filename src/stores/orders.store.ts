import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { orderService } from '@/modules/orders/services/order.service'
import type { Order } from '@/modules/orders/types/order.types'
import type { PaginationMeta } from '@/types/api.types'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const loading = ref(false)
  const pagination = ref<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  })

  const hasPages = computed(() => pagination.value.last_page > 1)
  const hasPrevious = computed(() => pagination.value.current_page > 1)
  const hasNext = computed(() => pagination.value.current_page < pagination.value.last_page)

  interface FetchParams {
    page?: number
    per_page?: number
    status?: string
    customer_email?: string
    date_from?: string
    date_to?: string
  }

  async function fetchOrders(params: FetchParams = {}) {
    loading.value = true
    try {
      const response = await orderService.list({
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        status: params.status,
        customer_email: params.customer_email,
        date_from: params.date_from,
        date_to: params.date_to,
      })
      orders.value = response.data
      pagination.value = {
        current_page: response.meta.current_page,
        last_page: response.meta.last_page,
        per_page: response.meta.per_page,
        total: response.meta.total,
      }
    } finally {
      loading.value = false
    }
  }

  async function deleteOrder(id: number) {
    await orderService.remove(id)
    orders.value = orders.value.filter((o) => o.id !== id)
    pagination.value.total = Math.max(0, pagination.value.total - 1)
  }

  function updateOrderInList(updated: Order) {
    const idx = orders.value.findIndex((o) => o.id === updated.id)
    if (idx !== -1) {
      orders.value[idx] = updated
    }
  }

  return {
    orders,
    loading,
    pagination,
    hasPages,
    hasPrevious,
    hasNext,
    fetchOrders,
    deleteOrder,
    updateOrderInList,
  }
})
