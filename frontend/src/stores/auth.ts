import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/modules/auth'
import type { LoginRequest, RegisterRequest } from '@/api/types/auth'

function loadUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function saveUser(user: { id: number; username: string; avatar: string | null; status: string } | null) {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user))
  } else {
    localStorage.removeItem('user')
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<{ id: number; username: string; avatar: string | null; status: string } | null>(loadUser())

  const isLoggedIn = computed(() => !!token.value)
  const userId = computed(() => user.value?.id ?? null)

  async function login(data: LoginRequest) {
    const res = await authApi.login(data)
    token.value = res.token
    user.value = res.user
    localStorage.setItem('token', res.token)
    saveUser(res.user)
  }

  async function register(data: RegisterRequest) {
    await authApi.register(data)
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    saveUser(null)
  }

  return { token, user, isLoggedIn, userId, login, register, logout }
})
