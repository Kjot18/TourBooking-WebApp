import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { useAuthStore } from '../../src/stores/auth'

// Mock views
const HomeView = { template: '<div>Home</div>' }
const LoginView = { template: '<div>Login</div>' }
const ToursView = { template: '<div>Tours</div>' }
const BookingsView = { template: '<div>Bookings</div>' }

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresGuest: true }
  },
  {
    path: '/tours',
    name: 'Tours',
    component: ToursView,
    meta: { requiresAuth: true }
  },
  {
    path: '/bookings',
    name: 'Bookings',
    component: BookingsView,
    meta: { requiresAuth: true }
  }
]

describe('Router', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes
    })
  })

  describe('Route Guards', () => {
    it('should redirect to login when accessing protected route without auth', async () => {
      const authStore = useAuthStore()
      authStore.token = null
      authStore.user = null

      router.push('/tours')
      await router.isReady()

      expect(router.currentRoute.value.name).toBe('Login')
    })

    it('should allow access to protected route when authenticated', async () => {
      const authStore = useAuthStore()
      authStore.token = 'test-token'
      authStore.user = { id: 1, email: 'test@example.com' }

      router.push('/tours')
      await router.isReady()

      expect(router.currentRoute.value.name).toBe('Tours')
    })

    it('should redirect to home when accessing login while authenticated', async () => {
      const authStore = useAuthStore()
      authStore.token = 'test-token'
      authStore.user = { id: 1, email: 'test@example.com' }

      router.push('/login')
      await router.isReady()

      expect(router.currentRoute.value.name).toBe('Home')
    })

    it('should allow access to login when not authenticated', async () => {
      const authStore = useAuthStore()
      authStore.token = null
      authStore.user = null

      router.push('/login')
      await router.isReady()

      expect(router.currentRoute.value.name).toBe('Login')
    })

    it('should preserve redirect query parameter', async () => {
      const authStore = useAuthStore()
      authStore.token = null
      authStore.user = null

      router.push('/tours')
      await router.isReady()

      expect(router.currentRoute.value.query.redirect).toBe('/tours')
    })
  })

  describe('Route Navigation', () => {
    it('should navigate to home route', async () => {
      router.push('/')
      await router.isReady()
      expect(router.currentRoute.value.name).toBe('Home')
    })

    it('should navigate to tours route when authenticated', async () => {
      const authStore = useAuthStore()
      authStore.token = 'test-token'
      authStore.user = { id: 1 }

      router.push('/tours')
      await router.isReady()
      expect(router.currentRoute.value.name).toBe('Tours')
    })
  })
})

