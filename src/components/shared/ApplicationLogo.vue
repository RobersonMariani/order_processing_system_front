<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg'
  theme?: 'light' | 'dark'
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  theme: 'dark',
})

const sizeClasses: Record<string, { box: string; text: string }> = {
  sm: { box: 'h-8 w-8 rounded-lg text-xs', text: 'text-sm' },
  md: { box: 'h-10 w-10 rounded-xl text-sm', text: 'text-lg' },
  lg: { box: 'h-12 w-12 rounded-2xl text-base', text: 'text-xl' },
}
</script>

<template>
  <div class="flex items-center gap-2.5">
    <div
      :class="[
        'flex items-center justify-center bg-gradient-to-br from-primary-400 to-accent-500 font-extrabold text-white shadow-lg shadow-primary-500/25',
        sizeClasses[size].box,
      ]"
    >
      OP
    </div>
    <div v-if="size !== 'sm'" :class="sizeClasses[size].text">
      <span :class="['font-bold', theme === 'dark' ? 'text-white' : 'text-surface-900']">Order</span>
      <span :class="['ml-1 font-light', theme === 'dark' ? 'text-primary-300' : 'text-primary-600']">Processing</span>
    </div>
  </div>
</template>
