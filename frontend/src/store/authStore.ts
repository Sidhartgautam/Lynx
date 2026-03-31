// frontend/src/store/authStore.ts

import { create } from 'zustand'
import client from '../api/client'

interface User {
  id: number
  username: string
  email: string
}

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => void
  loadFromStorage: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  loadFromStorage: () => {
    const token = localStorage.getItem('access_token')
    const user  = localStorage.getItem('user')
    if (token && user) {
      set({ accessToken: token, user: JSON.parse(user), isAuthenticated: true })
    }
  },

  login: async (username, password) => {
    const res = await client.post('/auth/login/', { username, password })
    const { access, refresh } = res.data
    localStorage.setItem('access_token',  access)
    localStorage.setItem('refresh_token', refresh)
    const me = await client.get('/auth/me/', {
      headers: { Authorization: `Bearer ${access}` }
    })
    localStorage.setItem('user', JSON.stringify(me.data))
    set({ accessToken: access, user: me.data, isAuthenticated: true })
  },

  register: async (username, email, password) => {
    const res = await client.post('/auth/register/', { username, email, password })
    const { access, refresh, user } = res.data
    localStorage.setItem('access_token',  access)
    localStorage.setItem('refresh_token', refresh)
    localStorage.setItem('user', JSON.stringify(user))
    set({ accessToken: access, user, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    set({ user: null, accessToken: null, isAuthenticated: false })
  },
}))