import http from '@/lib/http'
import type { Order } from '@/modules/orders/types/order.types'
import type { CreateOrderDto, UpdateOrderDto } from '@/modules/orders/dtos/order.dto'
import type { PaginatedResponse } from '@/types/api.types'

const BASE = '/orders'

interface ListParams {
  page?: number
  per_page?: number
  status?: string
  customer_email?: string
  date_from?: string
  date_to?: string
}

export const orderService = {
  async list(params: ListParams = {}): Promise<PaginatedResponse<Order>> {
    const { data } = await http.get<PaginatedResponse<Order>>(BASE, { params })
    return data
  },

  async show(id: number): Promise<Order> {
    const { data } = await http.get<{ data: Order }>(`${BASE}/${id}`)
    return data.data
  },

  async create(payload: CreateOrderDto): Promise<Order> {
    const { data } = await http.post<{ data: Order }>(BASE, payload)
    return data.data
  },

  async update(id: number, payload: UpdateOrderDto): Promise<Order> {
    const { data } = await http.put<{ data: Order }>(`${BASE}/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await http.delete(`${BASE}/${id}`)
  },
}
