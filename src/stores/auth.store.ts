import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import http from '@/lib/http'
import router from '@/router'

interface User {
  id: number
  name: string
  email: string
  created_at: string
  updated_at: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const user = ref<User | null>(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(email: string, password: string) {
    const { data } = await http.post('/auth/login', { email, password })

    token.value = data.token
    localStorage.setItem('auth_token', data.token)

    await fetchUser()
  }

  async function fetchUser() {
    const { data } = await http.get('/auth/me')
    user.value = data
  }

  async function logout() {
    try {
      await http.post('/auth/logout')
    } finally {
      token.value = null
      user.value = null
      localStorage.removeItem('auth_token')
      router.push({ name: 'login' })
    }
  }

  return { token, user, isAuthenticated, login, fetchUser, logout }
})
