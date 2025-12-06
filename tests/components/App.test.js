import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from '../../src/App.vue'
import { useAuthStore } from '../../src/stores/auth'

describe('App', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/tours', component: { template: '<div>Tours</div>' } },
        { path: '/bookings', component: { template: '<div>Bookings</div>' } },
        { path: '/login', component: { template: '<div>Login</div>' } }
      ]
    })
  })

  it('should render navbar', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('.navbar').exists()).toBe(true)
    expect(wrapper.find('.logo').text()).toContain('Tour Booking')
  })

  it('should show login link when not authenticated', () => {
    const authStore = useAuthStore()
    authStore.token = null
    authStore.user = null

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('a[href="/login"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/tours"]').exists()).toBe(false)
    expect(wrapper.find('a[href="/bookings"]').exists()).toBe(false)
  })

  it('should show tours and bookings links when authenticated', () => {
    const authStore = useAuthStore()
    authStore.token = 'test-token'
    authStore.user = { id: 1, email: 'test@example.com' }

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('a[href="/login"]').exists()).toBe(false)
    expect(wrapper.find('a[href="/tours"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/bookings"]').exists()).toBe(true)
    expect(wrapper.find('.logout-btn').exists()).toBe(true)
  })

  it('should logout when logout button is clicked', async () => {
    const authStore = useAuthStore()
    authStore.token = 'test-token'
    authStore.user = { id: 1, email: 'test@example.com' }
    const logoutSpy = vi.spyOn(authStore, 'logout')
    const pushSpy = vi.spyOn(router, 'push')

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router]
      }
    })

    const logoutButton = wrapper.find('.logout-btn')
    await logoutButton.trigger('click')

    expect(logoutSpy).toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalledWith('/login')
  })

  it('should render router view', () => {
    router.push('/')
    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('main.main-content').exists()).toBe(true)
  })
})

