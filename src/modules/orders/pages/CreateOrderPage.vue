<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUiStore } from '@/stores/ui.store'
import { useForm } from '@/composables/useForm'
import { orderService } from '@/modules/orders/services/order.service'
import { createOrderSchema } from '@/modules/orders/dtos/order.dto'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const ui = useUiStore()

interface FormItem {
  name: string
  quantity: number
  price: number
}

const form = useForm({
  customer_name: '',
  customer_email: '',
})

const items = ref<FormItem[]>([
  { name: '', quantity: 1, price: 0 },
])

const zodErrors = ref<Record<string, string>>({})

const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + item.quantity * item.price, 0)
})

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function addItem() {
  items.value.push({ name: '', quantity: 1, price: 0 })
}

function removeItem(index: number) {
  if (items.value.length > 1) {
    items.value.splice(index, 1)
  }
}

function getItemError(index: number, field: string): string {
  return zodErrors.value[`items.${index}.${field}`] ?? form.errors.value[`items.${index}.${field}`] ?? ''
}

async function handleSubmit() {
  zodErrors.value = {}

  const payload = {
    customer_name: form.data.value.customer_name,
    customer_email: form.data.value.customer_email,
    items: items.value.map((i) => ({
      name: i.name,
      quantity: Number(i.quantity),
      price: Number(i.price),
    })),
  }

  const result = createOrderSchema.safeParse(payload)

  if (!result.success) {
    const flat: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const path = issue.path.map(String).join('.')
      if (!flat[path]) {
        flat[path] = issue.message
      }
    }
    zodErrors.value = flat
    return
  }

  await form.submit(async () => {
    await orderService.create(result.data)
    ui.notify('success', 'Pedido criado com sucesso!')
    router.push({ name: 'orders' })
  })
}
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
      <h1 class="text-2xl font-bold text-surface-900">Novo Pedido</h1>
      <p class="mt-1 text-sm text-surface-500">Preencha os dados do cliente e adicione os itens.</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">Dados do Cliente</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <AppInput
            v-model="form.data.value.customer_name"
            label="Nome"
            placeholder="Nome do cliente"
            required
            :error="zodErrors['customer_name'] ?? form.errors.value['customer_name']"
          />
          <AppInput
            v-model="form.data.value.customer_email"
            label="E-mail"
            type="email"
            placeholder="cliente@email.com"
            required
            :error="zodErrors['customer_email'] ?? form.errors.value['customer_email']"
          />
        </div>
      </div>

      <div class="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-surface-400">Itens do Pedido</h2>
          <AppButton variant="ghost" size="sm" type="button" @click="addItem">
            <PlusIcon class="h-4 w-4" />
            Adicionar Item
          </AppButton>
        </div>

        <p v-if="zodErrors['items']" class="mb-3 text-xs font-medium text-danger-600">{{ zodErrors['items'] }}</p>

        <div class="space-y-4">
          <div
            v-for="(item, index) in items"
            :key="index"
            class="flex items-start gap-3 rounded-xl border border-surface-100 bg-surface-50/50 p-4"
          >
            <div class="grid flex-1 gap-3 sm:grid-cols-3">
              <AppInput
                v-model="item.name"
                placeholder="Nome do item"
                :error="getItemError(index, 'name')"
              />
              <AppInput
                v-model="item.quantity"
                type="number"
                placeholder="Qtd"
                :error="getItemError(index, 'quantity')"
              />
              <AppInput
                v-model="item.price"
                type="number"
                placeholder="Preco"
                :error="getItemError(index, 'price')"
              />
            </div>
            <button
              v-if="items.length > 1"
              type="button"
              class="mt-1 rounded-lg p-2 text-surface-400 transition-colors hover:bg-danger-50 hover:text-danger-600"
              @click="removeItem(index)"
            >
              <TrashIcon class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between rounded-2xl border border-surface-200 bg-white p-6 shadow-sm">
        <div>
          <p class="text-sm text-surface-500">Total do Pedido</p>
          <p class="text-2xl font-bold text-surface-900">{{ formatCurrency(totalAmount) }}</p>
        </div>
        <div class="flex gap-3">
          <AppButton variant="secondary" type="button" @click="router.push({ name: 'orders' })">
            Cancelar
          </AppButton>
          <AppButton type="submit" :loading="form.processing.value">
            Criar Pedido
          </AppButton>
        </div>
      </div>
    </form>
  </div>
</template>
