export type OrderStatus =
  | 'pending'
  | 'fraud_check'
  | 'approved'
  | 'rejected'
  | 'processing_payment'
  | 'paid'
  | 'failed'

export interface OrderItem {
  name: string
  quantity: number
  price: number
}

export interface Order {
  id: number
  customer_name: string
  customer_email: string
  items: OrderItem[]
  total_amount: number
  status: OrderStatus
  status_label: string
  fraud_score: number | null
  payment_id: string | null
  created_at: string
  updated_at: string
}

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'fraud_check', label: 'Verificando Fraude' },
  { value: 'approved', label: 'Aprovado' },
  { value: 'rejected', label: 'Rejeitado' },
  { value: 'processing_payment', label: 'Processando Pagamento' },
  { value: 'paid', label: 'Pago' },
  { value: 'failed', label: 'Falhou' },
]
