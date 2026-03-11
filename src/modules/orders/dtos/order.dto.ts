import { z } from 'zod/v4'

const orderItemSchema = z.object({
  name: z.string().min(1, 'Nome do item obrigatorio').max(255),
  quantity: z.number().int().min(1, 'Quantidade minima: 1'),
  price: z.number().min(0.01, 'Preco minimo: R$ 0,01'),
})

export const createOrderSchema = z.object({
  customer_name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres').max(255),
  customer_email: z.email('E-mail invalido'),
  items: z.array(orderItemSchema).min(1, 'Adicione ao menos um item'),
})

export const updateOrderSchema = z.object({
  customer_name: z.string().min(2).max(255).optional(),
  customer_email: z.email().optional(),
  status: z.string().optional(),
  items: z.array(orderItemSchema).min(1).optional(),
})

export type CreateOrderDto = z.infer<typeof createOrderSchema>
export type UpdateOrderDto = z.infer<typeof updateOrderSchema>
