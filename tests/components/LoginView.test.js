import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../../src/views/LoginView.vue'
import { useAuthStore } from '../../src/stores/auth'

describe('LoginView', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/login', component: LoginView },
        { path: '/tours', component: { template: '<div>Tours</div>' } }
      ]
    })
  })

  it('should render login form', () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('h2').text()).toBe('Login')
    expect(wrapper.find('input[type="email"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('should show error message on login failure', async () => {
    const authStore = useAuthStore()
    vi.spyOn(authStore, 'login').mockResolvedValue({
      success: false,
      message: 'Invalid credentials'
    })

    const wrapper = mount(LoginView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const emailInput = wrapper.find('input[type="email"]')
    const passwordInput = wrapper.find('input[type="password"]')
    const form = wrapper.find('form')

    await emailInput.setValue('wrong@example.com')
    await passwordInput.setValue('wrongpass')
    await form.trigger('submit.prevent')

    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Invalid credentials')
  })

  it('should redirect on successful login', async () => {
    const authStore = useAuthStore()
    vi.spyOn(authStore, 'login').mockResolvedValue({
      success: true
    })
    const pushSpy = vi.spyOn(router, 'push')

    const wrapper = mount(LoginView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const emailInput = wrapper.find('input[type="email"]')
    const passwordInput = wrapper.find('input[type="password"]')
    const form = wrapper.find('form')

    await emailInput.setValue('user@example.com')
    await passwordInput.setValue('password')
    await form.trigger('submit.prevent')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))

    expect(authStore.login).toHaveBeenCalledWith('user@example.com', 'password')
    expect(pushSpy).toHaveBeenCalled()
  })

  it('should disable submit button while loading', async () => {
    const authStore = useAuthStore()
    let resolveLogin
    const loginPromise = new Promise(resolve => {
      resolveLogin = resolve
    })
    vi.spyOn(authStore, 'login').mockReturnValue(loginPromise)

    const wrapper = mount(LoginView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const emailInput = wrapper.find('input[type="email"]')
    const passwordInput = wrapper.find('input[type="password"]')
    const submitButton = wrapper.find('button[type="submit"]')
    const form = wrapper.find('form')

    await emailInput.setValue('user@example.com')
    await passwordInput.setValue('password')
    await form.trigger('submit.prevent')

    await wrapper.vm.$nextTick()

    expect(submitButton.attributes('disabled')).toBeDefined()
    expect(submitButton.text()).toContain('Logging in')

    resolveLogin({ success: true })
    await loginPromise
    await wrapper.vm.$nextTick()
  })

  it('should display demo credentials', () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Demo Credentials')
    expect(wrapper.text()).toContain('user@example.com')
    expect(wrapper.text()).toContain('password')
  })
})

